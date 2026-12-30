/**
 * UPSIConnect+ AI Chatbot Language Model — Offline Supervised Training,
 * Hyperparameter Tuning, Model Comparison & Weight Quantization Pipeline
 *
 * Usage:
 *   node scripts/trainChatbotModel.mjs
 *
 * Implements strict ML engineering best practices:
 * 1. Schema & data quality audit (missing values, target integrity, deduplication)
 * 2. Stratified Train / Validation / Test split (70% / 15% / 15%) BEFORE featurization (zero leakage)
 * 3. Train-only Vocabulary, Sublinear IDF, and Bilingual Language-ID fitting
 * 4. Multi-model training & comparison on identical splits:
 *    - Baseline 1: Majority Class Prior
 *    - Model 2: Multinomial Naive Bayes (Laplace alpha tuned on Val)
 *    - Model 3: Subword TF-IDF Rocchio Cosine Centroid
 *    - Model 4: L2-Regularized Multinomial Logistic Regression (Mini-Batch AdamW)
 *    - Model 5: 2-Layer Neural Network MLP (TF-IDF -> Dense 64 ReLU + Dropout -> Softmax)
 *    - Model 6: Temperature-Calibrated Hybrid Neural-Linear-Bayes Ensemble
 * 5. Rigorous evaluation: Macro-F1, Accuracy, Log-Loss, ECE, 1000x Bootstrap 95% CIs,
 *    Language Slice Analysis (EN vs BM vs Manglish), Typo Stress Test & Confusion Pairs
 * 6. Production refit & Int16 Base64 quantized weight export to js/data/trainedChatbotWeights.js
 */

import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import { WELLNESS_FAQ } from '../js/data/initialData.js';
import { INTENT_METADATA, SUPERVISED_CORPUS } from '../js/data/chatbotTrainingCorpus.js';
import {
  extractMultiScaleFeatures,
  extractLanguageTokens,
  getFeatureModalityWeight
} from '../js/modules/mlTextPreprocessor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Deterministic Mulberry32 PRNG for 100% reproducible splits, dropout, and bootstrap CIs
function createRng(seed = 20261028) {
  let state = seed >>> 0;
  return function rng() {
    state |= 0;
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

// ============================================================================
// STEP 1: DATA AUDIT, VALIDATION & DEDUPLICATION
// ============================================================================
function auditAndPrepareDataset() {
  const validIntents = new Set(INTENT_METADATA.map(m => m.intent));
  const rawSamples = [...SUPERVISED_CORPUS];

  // Ensure every WELLNESS_FAQ canonical EN & BM question is present as clean separate rows
  WELLNESS_FAQ.forEach((faq, idx) => {
    const meta = INTENT_METADATA.find(m => m.faqIndex === idx);
    if (!meta) return;
    if (faq.questionEn) rawSamples.push({ intent: meta.intent, lang: 'en', text: faq.questionEn });
    if (faq.questionBm) rawSamples.push({ intent: meta.intent, lang: 'bm', text: faq.questionBm });
  });

  let missingTargetCount = 0;
  let missingTextCount = 0;
  let invalidIntentCount = 0;
  let duplicateCount = 0;

  const seenCanonical = new Set();
  const cleanDataset = [];

  for (const row of rawSamples) {
    if (!row || !row.intent) {
      missingTargetCount++;
      continue;
    }
    if (!validIntents.has(row.intent)) {
      invalidIntentCount++;
      continue;
    }
    const text = typeof row.text === 'string' ? row.text.trim() : '';
    if (text.length < 2) {
      missingTextCount++;
      continue;
    }
    const canonicalKey = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seenCanonical.has(canonicalKey)) {
      duplicateCount++;
      continue;
    }
    seenCanonical.add(canonicalKey);
    cleanDataset.push({
      intent: row.intent,
      lang: row.lang || 'en',
      text
    });
  }

  const intentCounts = {};
  const langCounts = {};
  for (const row of cleanDataset) {
    intentCounts[row.intent] = (intentCounts[row.intent] || 0) + 1;
    langCounts[row.lang] = (langCounts[row.lang] || 0) + 1;
  }

  return {
    cleanDataset,
    audit: {
      rawTotal: rawSamples.length,
      cleanTotal: cleanDataset.length,
      missingTargetCount,
      missingTextCount,
      invalidIntentCount,
      duplicatesRemoved: duplicateCount,
      numIntents: Object.keys(intentCounts).length,
      intentCounts,
      langCounts
    }
  };
}

// ============================================================================
// STEP 2: STRATIFIED TRAIN / VALIDATION / TEST SPLIT (70% / 15% / 15%)
// ============================================================================
function stratifiedSplit(dataset, seed = 20261028) {
  const rng = createRng(seed);
  const strata = {};

  for (const sample of dataset) {
    const key = `${sample.intent}__${sample.lang}`;
    if (!strata[key]) strata[key] = [];
    strata[key].push(sample);
  }

  const train = [];
  const val = [];
  const test = [];

  for (const key of Object.keys(strata).sort()) {
    const group = shuffleInPlace([...strata[key]], rng);
    const n = group.length;
    const nTest = Math.max(1, Math.round(n * 0.15));
    const nVal = Math.max(1, Math.round(n * 0.15));
    const nTrain = Math.max(1, n - nVal - nTest);

    for (let i = 0; i < group.length; i++) {
      if (i < nTrain) train.push(group[i]);
      else if (i < nTrain + nVal) val.push(group[i]);
      else test.push(group[i]);
    }
  }

  shuffleInPlace(train, rng);
  shuffleInPlace(val, rng);
  shuffleInPlace(test, rng);

  return { train, val, test };
}

// ============================================================================
// STEP 3: STRICT TRAIN-ONLY FEATURIZER & TF-IDF VECTORIZER
// ============================================================================
function fitVectorizer(trainDocs, intentList, { minDf = 2, maxVocab = 2400 } = {}) {
  const numClasses = intentList.length;
  const intentToIdx = Object.fromEntries(intentList.map((name, i) => [name, i]));

  const dfMap = new Map();
  const classDfMap = new Map(); // term -> Uint16Array(numClasses)
  const classTotals = new Int32Array(numClasses);

  for (const doc of trainDocs) {
    const cIdx = intentToIdx[doc.intent];
    classTotals[cIdx]++;
    const uniqueFeats = new Set(extractMultiScaleFeatures(doc.text, true));
    for (const f of uniqueFeats) {
      dfMap.set(f, (dfMap.get(f) || 0) + 1);
      let cArr = classDfMap.get(f);
      if (!cArr) {
        cArr = new Uint16Array(numClasses);
        classDfMap.set(f, cArr);
      }
      cArr[cIdx]++;
    }
  }

  const N = trainDocs.length;
  // Rank candidate features by max class-conditional Mutual Information / Chi2 score
  // while always retaining word unigrams with df >= 1 and bigrams/char-ngrams with df >= minDf
  const scoredTerms = [];
  for (const [term, df] of dfMap.entries()) {
    const isUnigramOrConcept = term.startsWith('w:') || term.startsWith('x:');
    if (!isUnigramOrConcept && df < minDf) continue;
    if (df > N * 0.65) continue;

    const cArr = classDfMap.get(term);
    let maxChi2 = 0;
    for (let c = 0; c < numClasses; c++) {
      const A = cArr[c]; // term & class
      const B = df - A; // term & !class
      const C = classTotals[c] - A; // !term & class
      const D = N - df - C; // !term & !class
      const denom = (A + B) * (C + D) * (A + C) * (B + D);
      if (denom > 0) {
        const num = N * (A * D - B * C) * (A * D - B * C);
        const chi2 = num / denom;
        if (chi2 > maxChi2) maxChi2 = chi2;
      }
    }
    const boost = term.startsWith('x:') ? 1.6 : (term.startsWith('w:') ? 1.4 : (term.startsWith('b:') ? 1.2 : 0.75));
    scoredTerms.push({ term, df, score: maxChi2 * boost });
  }

  scoredTerms.sort((a, b) => b.score - a.score);
  const selected = scoredTerms.slice(0, maxVocab);

  const vocab = selected.map(s => s.term);
  const termToIdx = new Map(vocab.map((t, i) => [t, i]));
  const idf = new Float32Array(vocab.length);
  for (let i = 0; i < vocab.length; i++) {
    const df = selected[i].df;
    // Sublinear smoothed IDF: 1 + ln((1 + N) / (1 + df))
    idf[i] = 1.0 + Math.log((1 + N) / (1 + df));
  }

  return { vocab, termToIdx, idf, intentList, intentToIdx };
}

function transformDoc(text, vectorizer) {
  const feats = extractMultiScaleFeatures(text, true);
  const rawCounts = new Map();
  for (const f of feats) {
    const idx = vectorizer.termToIdx.get(f);
    if (idx !== undefined) {
      rawCounts.set(idx, (rawCounts.get(idx) || 0) + 1);
    }
  }

  const nnz = rawCounts.size;
  const indices = new Int32Array(nnz);
  const tfidf = new Float32Array(nnz);
  const counts = new Float32Array(nnz);

  let normSq = 0;
  let k = 0;
  for (const [idx, cnt] of rawCounts.entries()) {
    const modWeight = getFeatureModalityWeight(vectorizer.vocab[idx]);
    indices[k] = idx;
    counts[k] = cnt * modWeight;
    const w = modWeight * (1 + Math.log(cnt)) * vectorizer.idf[idx];
    tfidf[k] = w;
    normSq += w * w;
    k++;
  }

  const norm = Math.sqrt(normSq) || 1;
  for (let i = 0; i < nnz; i++) {
    tfidf[i] /= norm;
  }

  return { indices, tfidf, counts };
}

function vectorizeSplit(splitDocs, vectorizer) {
  return splitDocs.map(doc => ({
    ...doc,
    label: vectorizer.intentToIdx[doc.intent],
    vec: transformDoc(doc.text, vectorizer)
  }));
}

// ============================================================================
// STEP 4: STATISTICAL LANGUAGE IDENTIFIER (EN vs BM)
// ============================================================================
function trainLanguageIdentifier(trainDocs) {
  const enCounts = new Map();
  const bmCounts = new Map();
  let enTotal = 0;
  let bmTotal = 0;

  for (const doc of trainDocs) {
    const targetLang = doc.lang === 'en' ? 'en' : 'bm';
    const toks = extractLanguageTokens(doc.text);
    for (const tok of toks) {
      if (targetLang === 'en') {
        enCounts.set(tok, (enCounts.get(tok) || 0) + 1);
        enTotal++;
      } else {
        bmCounts.set(tok, (bmCounts.get(tok) || 0) + 1);
        bmTotal++;
      }
    }
  }

  const allTokens = new Set([...enCounts.keys(), ...bmCounts.keys()]);
  const V = Math.max(1, allTokens.size);
  const alpha = 0.5;
  const bmLogOdds = {};

  for (const tok of allTokens) {
    const cEn = enCounts.get(tok) || 0;
    const cBm = bmCounts.get(tok) || 0;
    if (cEn + cBm < 2) continue;
    const pBm = (cBm + alpha) / (bmTotal + alpha * V);
    const pEn = (cEn + alpha) / (enTotal + alpha * V);
    const logRatio = Math.log(pBm / pEn);
    if (Math.abs(logRatio) >= 0.45) {
      bmLogOdds[tok] = Number(logRatio.toFixed(3));
    }
  }

  return { bmLogOdds };
}

function predictLanguage(text, langModel, fallback = 'en') {
  const toks = extractLanguageTokens(text);
  let score = 0;
  let hits = 0;
  for (const tok of toks) {
    const w = langModel.bmLogOdds[tok];
    if (w !== undefined) {
      score += w;
      hits++;
    }
  }
  if (hits === 0 || Math.abs(score) < 0.25) return fallback;
  return score > 0 ? 'bm' : 'en';
}

// ============================================================================
// STEP 5: MODEL ARCHITECTURES
// ============================================================================

function softmaxInPlace(logits) {
  let maxVal = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > maxVal) maxVal = logits[i];
  }
  let sum = 0;
  const probs = new Float64Array(logits.length);
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp(Math.max(-40, logits[i] - maxVal));
    probs[i] = e;
    sum += e;
  }
  const inv = 1 / (sum || 1);
  for (let i = 0; i < probs.length; i++) probs[i] *= inv;
  return probs;
}

// --- Model 1: Majority Class Prior Baseline ---
function trainMajorityBaseline(trainVecs, numClasses) {
  const counts = new Float64Array(numClasses);
  for (const d of trainVecs) counts[d.label]++;
  let bestClass = 0;
  for (let c = 1; c < numClasses; c++) {
    if (counts[c] > counts[bestClass]) bestClass = c;
  }
  const probs = new Float64Array(numClasses);
  for (let c = 0; c < numClasses; c++) probs[c] = counts[c] / trainVecs.length;
  return {
    name: 'Majority Prior Baseline',
    predictProbs: () => probs
  };
}

// --- Model 2: Multinomial Naive Bayes ---
function trainMultinomialNB(trainVecs, vocabSize, numClasses, alpha = 0.3) {
  const classDocCounts = new Float64Array(numClasses);
  const classTokenTotals = new Float64Array(numClasses);
  const tokenCounts = Array.from({ length: numClasses }, () => new Float32Array(vocabSize));

  for (const d of trainVecs) {
    const c = d.label;
    classDocCounts[c]++;
    const { indices, counts } = d.vec;
    for (let i = 0; i < indices.length; i++) {
      tokenCounts[c][indices[i]] += counts[i];
      classTokenTotals[c] += counts[i];
    }
  }

  const logPriors = new Float32Array(numClasses);
  const logLikelihoods = new Float32Array(numClasses * vocabSize);
  for (let c = 0; c < numClasses; c++) {
    logPriors[c] = Math.log((classDocCounts[c] + 0.5) / (trainVecs.length + 0.5 * numClasses));
    const denom = classTokenTotals[c] + alpha * vocabSize;
    const rowOffset = c * vocabSize;
    for (let v = 0; v < vocabSize; v++) {
      logLikelihoods[rowOffset + v] = Math.log((tokenCounts[c][v] + alpha) / denom);
    }
  }

  return {
    name: `Multinomial Naive Bayes (alpha=${alpha})`,
    alpha,
    logPriors,
    logLikelihoods,
    predictLogits(vec) {
      const logits = new Float64Array(numClasses);
      const { indices, counts } = vec;
      let totalW = 0;
      for (let i = 0; i < counts.length; i++) totalW += counts[i];
      const lenNorm = 1 / Math.sqrt(Math.max(1, totalW / 3.0));
      for (let c = 0; c < numClasses; c++) {
        let lp = 0;
        const rowOffset = c * vocabSize;
        for (let i = 0; i < indices.length; i++) {
          lp += counts[i] * logLikelihoods[rowOffset + indices[i]];
        }
        logits[c] = logPriors[c] + lp * lenNorm;
      }
      return logits;
    },
    predictProbs(vec) {
      return softmaxInPlace(this.predictLogits(vec));
    }
  };
}

// --- Model 3: Subword TF-IDF Rocchio Centroid Classifier ---
function trainRocchioCentroid(trainVecs, vocabSize, numClasses, scale = 8.0) {
  const centroids = new Float32Array(numClasses * vocabSize);
  const counts = new Int32Array(numClasses);

  for (const d of trainVecs) {
    const c = d.label;
    counts[c]++;
    const offset = c * vocabSize;
    const { indices, tfidf } = d.vec;
    for (let i = 0; i < indices.length; i++) {
      centroids[offset + indices[i]] += tfidf[i];
    }
  }

  for (let c = 0; c < numClasses; c++) {
    const offset = c * vocabSize;
    let normSq = 0;
    for (let v = 0; v < vocabSize; v++) {
      const val = centroids[offset + v] / Math.max(1, counts[c]);
      centroids[offset + v] = val;
      normSq += val * val;
    }
    const norm = Math.sqrt(normSq) || 1;
    for (let v = 0; v < vocabSize; v++) {
      centroids[offset + v] /= norm;
    }
  }

  return {
    name: 'Subword TF-IDF Cosine Centroid',
    centroids,
    predictCosines(vec) {
      const sims = new Float64Array(numClasses);
      const { indices, tfidf } = vec;
      for (let c = 0; c < numClasses; c++) {
        const offset = c * vocabSize;
        let dot = 0;
        for (let i = 0; i < indices.length; i++) {
          dot += tfidf[i] * centroids[offset + indices[i]];
        }
        sims[c] = dot;
      }
      return sims;
    },
    predictProbs(vec) {
      const sims = this.predictCosines(vec);
      for (let c = 0; c < numClasses; c++) sims[c] *= scale;
      return softmaxInPlace(sims);
    }
  };
}

// --- Model 4: L2-Regularized Multinomial Logistic Regression (Mini-Batch AdamW) ---
function trainLogisticRegression(trainVecs, valVecs, vocabSize, numClasses, {
  lr = 0.04,
  l2 = 0.0008,
  maxEpochs = 75,
  batchSize = 32,
  seed = 101
} = {}) {
  const rng = createRng(seed);
  // W layout: [vocabSize * numClasses] so sparse row access per active feature is cache-contiguous!
  const W = new Float64Array(vocabSize * numClasses);
  const b = new Float64Array(numClasses);
  const mW = new Float64Array(vocabSize * numClasses);
  const vW = new Float64Array(vocabSize * numClasses);
  const mb = new Float64Array(numClasses);
  const vb = new Float64Array(numClasses);

  let bestValLoss = Infinity;
  let bestW = new Float32Array(W.length);
  let bestB = new Float32Array(b.length);
  let bestEpoch = 0;
  let patience = 12;
  let wait = 0;
  let step = 0;

  const order = Array.from({ length: trainVecs.length }, (_, i) => i);
  const gradW = new Float64Array(vocabSize * numClasses);
  const gradB = new Float64Array(numClasses);

  for (let epoch = 1; epoch <= maxEpochs; epoch++) {
    shuffleInPlace(order, rng);
    const curLr = lr * (0.5 * (1 + Math.cos(Math.PI * (epoch - 1) / maxEpochs)));

    for (let start = 0; start < order.length; start += batchSize) {
      const end = Math.min(order.length, start + batchSize);
      const bLen = end - start;
      step++;

      const activeFeatures = new Set();
      gradB.fill(0);

      for (let bi = start; bi < end; bi++) {
        const doc = trainVecs[order[bi]];
        const { indices, tfidf } = doc.vec;
        const logits = new Float64Array(b);
        for (let i = 0; i < indices.length; i++) {
          const fIdx = indices[i];
          const xVal = tfidf[i];
          const offset = fIdx * numClasses;
          for (let c = 0; c < numClasses; c++) {
            logits[c] += xVal * W[offset + c];
          }
        }
        const probs = softmaxInPlace(logits);
        probs[doc.label] -= 1.0; // dL/dz = p - y

        for (let c = 0; c < numClasses; c++) {
          gradB[c] += probs[c] / bLen;
        }
        for (let i = 0; i < indices.length; i++) {
          const fIdx = indices[i];
          activeFeatures.add(fIdx);
          const xVal = tfidf[i] / bLen;
          const offset = fIdx * numClasses;
          for (let c = 0; c < numClasses; c++) {
            gradW[offset + c] += xVal * probs[c];
          }
        }
      }

      const bc1 = 1 - Math.pow(0.9, step);
      const bc2 = 1 - Math.pow(0.999, step);

      for (let c = 0; c < numClasses; c++) {
        const g = gradB[c];
        mb[c] = 0.9 * mb[c] + 0.1 * g;
        vb[c] = 0.999 * vb[c] + 0.001 * g * g;
        b[c] -= curLr * (mb[c] / bc1) / (Math.sqrt(vb[c] / bc2) + 1e-8);
      }

      // Decoupled weight decay on all weights + Adam update on active features
      const decay = 1 - curLr * l2;
      for (let i = 0; i < W.length; i++) W[i] *= decay;

      for (const fIdx of activeFeatures) {
        const offset = fIdx * numClasses;
        for (let c = 0; c < numClasses; c++) {
          const idx = offset + c;
          const g = gradW[idx];
          gradW[idx] = 0;
          mW[idx] = 0.9 * mW[idx] + 0.1 * g;
          vW[idx] = 0.999 * vW[idx] + 0.001 * g * g;
          W[idx] -= curLr * (mW[idx] / bc1) / (Math.sqrt(vW[idx] / bc2) + 1e-8);
        }
      }
    }

    // Evaluate validation cross-entropy loss
    if (valVecs && valVecs.length > 0) {
      let valLoss = 0;
      for (const doc of valVecs) {
        const { indices, tfidf } = doc.vec;
        const logits = new Float64Array(b);
        for (let i = 0; i < indices.length; i++) {
          const offset = indices[i] * numClasses;
          const xVal = tfidf[i];
          for (let c = 0; c < numClasses; c++) logits[c] += xVal * W[offset + c];
        }
        const probs = softmaxInPlace(logits);
        valLoss -= Math.log(Math.max(1e-12, probs[doc.label]));
      }
      valLoss /= valVecs.length;

      if (valLoss < bestValLoss - 1e-4) {
        bestValLoss = valLoss;
        bestW = Float32Array.from(W);
        bestB = Float32Array.from(b);
        bestEpoch = epoch;
        wait = 0;
      } else {
        wait++;
        if (wait >= patience) break;
      }
    } else {
      bestW = Float32Array.from(W);
      bestB = Float32Array.from(b);
      bestEpoch = epoch;
    }
  }

  return {
    name: `Multinomial Logistic Regression (l2=${l2})`,
    W: bestW,
    b: bestB,
    bestEpoch,
    bestValLoss,
    predictLogits(vec) {
      const logits = Float64Array.from(bestB);
      const { indices, tfidf } = vec;
      for (let i = 0; i < indices.length; i++) {
        const offset = indices[i] * numClasses;
        const xVal = tfidf[i];
        for (let c = 0; c < numClasses; c++) {
          logits[c] += xVal * bestW[offset + c];
        }
      }
      return logits;
    },
    predictProbs(vec) {
      return softmaxInPlace(this.predictLogits(vec));
    }
  };
}

// --- Model 5: 2-Layer Neural Network (MLP: Sparse TF-IDF -> 64 ReLU + Dropout -> Softmax) ---
function trainNeuralMLP(trainVecs, valVecs, vocabSize, numClasses, {
  hiddenDim = 64,
  lr = 0.012,
  l2 = 0.0006,
  dropout = 0.22,
  maxEpochs = 85,
  batchSize = 32,
  seed = 202
} = {}) {
  const rng = createRng(seed);
  // He initialization
  const scale1 = Math.sqrt(2.0 / vocabSize);
  const scale2 = Math.sqrt(2.0 / hiddenDim);

  const W1 = new Float64Array(vocabSize * hiddenDim);
  const b1 = new Float64Array(hiddenDim);
  const W2 = new Float64Array(hiddenDim * numClasses);
  const b2 = new Float64Array(numClasses);

  for (let i = 0; i < W1.length; i++) W1[i] = (rng() * 2 - 1) * scale1 * 1.732;
  for (let i = 0; i < W2.length; i++) W2[i] = (rng() * 2 - 1) * scale2 * 1.732;

  const mW1 = new Float64Array(W1.length);
  const vW1 = new Float64Array(W1.length);
  const mb1 = new Float64Array(b1.length);
  const vb1 = new Float64Array(b1.length);
  const mW2 = new Float64Array(W2.length);
  const vW2 = new Float64Array(W2.length);
  const mb2 = new Float64Array(b2.length);
  const vb2 = new Float64Array(b2.length);

  let bestValLoss = Infinity;
  let bestW1 = new Float32Array(W1.length);
  let bestB1 = new Float32Array(b1.length);
  let bestW2 = new Float32Array(W2.length);
  let bestB2 = new Float32Array(b2.length);
  let bestEpoch = 0;
  let wait = 0;
  const patience = 15;
  let step = 0;

  const order = Array.from({ length: trainVecs.length }, (_, i) => i);
  const gradW1 = new Float64Array(W1.length);
  const gradB1 = new Float64Array(hiddenDim);
  const gradW2 = new Float64Array(W2.length);
  const gradB2 = new Float64Array(numClasses);

  function forwardEvalLogits(vec, w1, bias1, w2, bias2) {
    const h = Float64Array.from(bias1);
    const { indices, tfidf } = vec;
    for (let i = 0; i < indices.length; i++) {
      const offset = indices[i] * hiddenDim;
      const xVal = tfidf[i];
      for (let j = 0; j < hiddenDim; j++) {
        h[j] += xVal * w1[offset + j];
      }
    }
    const logits = Float64Array.from(bias2);
    for (let j = 0; j < hiddenDim; j++) {
      const hj = h[j] > 0 ? h[j] : 0;
      if (hj === 0) continue;
      const offset2 = j * numClasses;
      for (let c = 0; c < numClasses; c++) {
        logits[c] += hj * w2[offset2 + c];
      }
    }
    return logits;
  }

  for (let epoch = 1; epoch <= maxEpochs; epoch++) {
    shuffleInPlace(order, rng);
    const curLr = lr * (0.5 * (1 + Math.cos(Math.PI * (epoch - 1) / maxEpochs)));
    const keepProb = 1 - dropout;

    for (let start = 0; start < order.length; start += batchSize) {
      const end = Math.min(order.length, start + batchSize);
      const bLen = end - start;
      step++;

      const activeFeatures = new Set();
      gradB1.fill(0);
      gradW2.fill(0);
      gradB2.fill(0);

      for (let bi = start; bi < end; bi++) {
        const doc = trainVecs[order[bi]];
        const { indices, tfidf } = doc.vec;

        // Forward hidden layer + ReLU + inverted dropout
        const preAct = Float64Array.from(b1);
        for (let i = 0; i < indices.length; i++) {
          const offset = indices[i] * hiddenDim;
          const xVal = tfidf[i];
          for (let j = 0; j < hiddenDim; j++) {
            preAct[j] += xVal * W1[offset + j];
          }
        }

        const hAct = new Float64Array(hiddenDim);
        const mask = new Float64Array(hiddenDim);
        for (let j = 0; j < hiddenDim; j++) {
          if (preAct[j] > 0) {
            if (dropout > 0 && rng() < dropout) {
              mask[j] = 0;
              hAct[j] = 0;
            } else {
              const s = 1 / keepProb;
              mask[j] = s;
              hAct[j] = preAct[j] * s;
            }
          }
        }

        const logits = Float64Array.from(b2);
        for (let j = 0; j < hiddenDim; j++) {
          const hj = hAct[j];
          if (hj === 0) continue;
          const offset2 = j * numClasses;
          for (let c = 0; c < numClasses; c++) {
            logits[c] += hj * W2[offset2 + c];
          }
        }

        const probs = softmaxInPlace(logits);
        probs[doc.label] -= 1.0; // dz2 = (p - y)

        const invBLen = 1 / bLen;
        for (let c = 0; c < numClasses; c++) {
          gradB2[c] += probs[c] * invBLen;
        }

        const dh = new Float64Array(hiddenDim);
        for (let j = 0; j < hiddenDim; j++) {
          const hj = hAct[j];
          const offset2 = j * numClasses;
          if (hj !== 0) {
            for (let c = 0; c < numClasses; c++) {
              gradW2[offset2 + c] += hj * probs[c] * invBLen;
            }
          }
          if (mask[j] > 0) {
            let sumGrad = 0;
            for (let c = 0; c < numClasses; c++) {
              sumGrad += W2[offset2 + c] * probs[c];
            }
            dh[j] = sumGrad * mask[j] * invBLen;
            gradB1[j] += dh[j];
          }
        }

        for (let i = 0; i < indices.length; i++) {
          const fIdx = indices[i];
          activeFeatures.add(fIdx);
          const xVal = tfidf[i];
          const offset = fIdx * hiddenDim;
          for (let j = 0; j < hiddenDim; j++) {
            if (dh[j] !== 0) {
              gradW1[offset + j] += xVal * dh[j];
            }
          }
        }
      }

      const bc1 = 1 - Math.pow(0.9, step);
      const bc2 = 1 - Math.pow(0.999, step);
      const decay = 1 - curLr * l2;

      for (let i = 0; i < W1.length; i++) W1[i] *= decay;
      for (let i = 0; i < W2.length; i++) W2[i] *= decay;

      for (let c = 0; c < numClasses; c++) {
        const g = gradB2[c];
        mb2[c] = 0.9 * mb2[c] + 0.1 * g;
        vb2[c] = 0.999 * vb2[c] + 0.001 * g * g;
        b2[c] -= curLr * (mb2[c] / bc1) / (Math.sqrt(vb2[c] / bc2) + 1e-8);
      }

      for (let i = 0; i < W2.length; i++) {
        const g = gradW2[i];
        mW2[i] = 0.9 * mW2[i] + 0.1 * g;
        vW2[i] = 0.999 * vW2[i] + 0.001 * g * g;
        W2[i] -= curLr * (mW2[i] / bc1) / (Math.sqrt(vW2[i] / bc2) + 1e-8);
      }

      for (let j = 0; j < hiddenDim; j++) {
        const g = gradB1[j];
        mb1[j] = 0.9 * mb1[j] + 0.1 * g;
        vb1[j] = 0.999 * vb1[j] + 0.001 * g * g;
        b1[j] -= curLr * (mb1[j] / bc1) / (Math.sqrt(vb1[j] / bc2) + 1e-8);
      }

      for (const fIdx of activeFeatures) {
        const offset = fIdx * hiddenDim;
        for (let j = 0; j < hiddenDim; j++) {
          const idx = offset + j;
          const g = gradW1[idx];
          gradW1[idx] = 0;
          mW1[idx] = 0.9 * mW1[idx] + 0.1 * g;
          vW1[idx] = 0.999 * vW1[idx] + 0.001 * g * g;
          W1[idx] -= curLr * (mW1[idx] / bc1) / (Math.sqrt(vW1[idx] / bc2) + 1e-8);
        }
      }
    }

    if (valVecs && valVecs.length > 0) {
      let valLoss = 0;
      for (const doc of valVecs) {
        const logits = forwardEvalLogits(doc.vec, W1, b1, W2, b2);
        const probs = softmaxInPlace(logits);
        valLoss -= Math.log(Math.max(1e-12, probs[doc.label]));
      }
      valLoss /= valVecs.length;

      if (valLoss < bestValLoss - 1e-4) {
        bestValLoss = valLoss;
        bestW1 = Float32Array.from(W1);
        bestB1 = Float32Array.from(b1);
        bestW2 = Float32Array.from(W2);
        bestB2 = Float32Array.from(b2);
        bestEpoch = epoch;
        wait = 0;
      } else {
        wait++;
        if (wait >= patience) break;
      }
    } else {
      bestW1 = Float32Array.from(W1);
      bestB1 = Float32Array.from(b1);
      bestW2 = Float32Array.from(W2);
      bestB2 = Float32Array.from(b2);
      bestEpoch = epoch;
    }
  }

  return {
    name: `2-Layer Neural MLP (hidden=${hiddenDim})`,
    hiddenDim,
    W1: bestW1,
    b1: bestB1,
    W2: bestW2,
    b2: bestB2,
    bestEpoch,
    bestValLoss,
    predictLogits(vec) {
      return forwardEvalLogits(vec, bestW1, bestB1, bestW2, bestB2);
    },
    predictProbs(vec) {
      return softmaxInPlace(this.predictLogits(vec));
    }
  };
}

// --- Model 6: Temperature-Calibrated Hybrid Neural-Linear-Bayes Ensemble ---
function calibrateHybridEnsemble(valVecs, numClasses, { mlp, logreg, nb, rocchio }) {
  // Search ensemble weights & logit temperature T on Validation Set ONLY
  const weightCandidates = [
    { wMlp: 0.30, wLin: 0.30, wNb: 0.15, wCos: 0.25 },
    { wMlp: 0.25, wLin: 0.30, wNb: 0.20, wCos: 0.25 },
    { wMlp: 0.25, wLin: 0.25, wNb: 0.20, wCos: 0.30 },
    { wMlp: 0.35, wLin: 0.30, wNb: 0.15, wCos: 0.20 },
    { wMlp: 0.40, wLin: 0.35, wNb: 0.15, wCos: 0.10 }
  ];

  // Precompute sub-model probabilities on validation set
  const valSubProbs = valVecs.map(d => ({
    label: d.label,
    pMlp: mlp.predictProbs(d.vec),
    pLin: logreg.predictProbs(d.vec),
    pNb: nb.predictProbs(d.vec),
    pCos: rocchio.predictProbs(d.vec)
  }));

  let bestWeights = weightCandidates[0];
  let bestF1 = -1;

  for (const cand of weightCandidates) {
    const preds = valSubProbs.map(item => {
      const p = new Float64Array(numClasses);
      for (let c = 0; c < numClasses; c++) {
        p[c] = cand.wMlp * item.pMlp[c] + cand.wLin * item.pLin[c] + cand.wNb * item.pNb[c] + cand.wCos * item.pCos[c];
      }
      return p;
    });
    const m = computeMetricsFromProbs(valSubProbs.map(x => x.label), preds, numClasses);
    if (m.macroF1 > bestF1) {
      bestF1 = m.macroF1;
      bestWeights = cand;
    }
  }

  // Temperature scaling on log-blended probabilities to minimize Validation NLL
  let bestTemp = 1.0;
  let bestNll = Infinity;
  for (let t = 0.55; t <= 1.65; t += 0.05) {
    let nll = 0;
    for (const item of valSubProbs) {
      const logBlended = new Float64Array(numClasses);
      for (let c = 0; c < numClasses; c++) {
        const rawP = bestWeights.wMlp * item.pMlp[c] + bestWeights.wLin * item.pLin[c] + bestWeights.wNb * item.pNb[c] + bestWeights.wCos * item.pCos[c];
        logBlended[c] = Math.log(Math.max(1e-12, rawP)) / t;
      }
      const calP = softmaxInPlace(logBlended);
      nll -= Math.log(Math.max(1e-12, calP[item.label]));
    }
    nll /= valSubProbs.length;
    if (nll < bestNll) {
      bestNll = nll;
      bestTemp = Number(t.toFixed(2));
    }
  }

  return {
    name: `Calibrated Neural-Linear-Bayes Ensemble (T=${bestTemp})`,
    weights: bestWeights,
    temperature: bestTemp,
    predictProbs(vec) {
      const pMlp = mlp.predictProbs(vec);
      const pLin = logreg.predictProbs(vec);
      const pNb = nb.predictProbs(vec);
      const pCos = rocchio.predictProbs(vec);
      const logBlended = new Float64Array(numClasses);
      for (let c = 0; c < numClasses; c++) {
        const rawP = bestWeights.wMlp * pMlp[c] + bestWeights.wLin * pLin[c] + bestWeights.wNb * pNb[c] + bestWeights.wCos * pCos[c];
        logBlended[c] = Math.log(Math.max(1e-12, rawP)) / bestTemp;
      }
      return softmaxInPlace(logBlended);
    }
  };
}

// ============================================================================
// STEP 6: EVALUATION METRICS, BOOTSTRAP 95% CI, CONFUSION MATRIX & SLICES
// ============================================================================
function computeMetricsFromProbs(labels, probsList, numClasses) {
  const n = labels.length;
  let correct = 0;
  let logLoss = 0;

  const tp = new Int32Array(numClasses);
  const fp = new Int32Array(numClasses);
  const fn = new Int32Array(numClasses);
  const support = new Int32Array(numClasses);
  const confMatrix = Array.from({ length: numClasses }, () => new Int32Array(numClasses));

  // 10-bin Expected Calibration Error (ECE)
  const numBins = 10;
  const binCounts = new Int32Array(numBins);
  const binConfSum = new Float64Array(numBins);
  const binAccSum = new Float64Array(numBins);

  for (let i = 0; i < n; i++) {
    const y = labels[i];
    const probs = probsList[i];
    support[y]++;

    let pred = 0;
    let maxP = probs[0];
    for (let c = 1; c < numClasses; c++) {
      if (probs[c] > maxP) {
        maxP = probs[c];
        pred = c;
      }
    }

    confMatrix[y][pred]++;
    if (pred === y) {
      correct++;
      tp[y]++;
    } else {
      fp[pred]++;
      fn[y]++;
    }

    logLoss -= Math.log(Math.max(1e-12, probs[y]));

    const bIdx = Math.min(numBins - 1, Math.floor(maxP * numBins));
    binCounts[bIdx]++;
    binConfSum[bIdx] += maxP;
    binAccSum[bIdx] += pred === y ? 1 : 0;
  }

  let macroP = 0;
  let macroR = 0;
  let macroF1 = 0;
  let weightedF1 = 0;
  let activeClasses = 0;

  for (let c = 0; c < numClasses; c++) {
    if (support[c] === 0) continue;
    activeClasses++;
    const p = tp[c] + fp[c] > 0 ? tp[c] / (tp[c] + fp[c]) : 0;
    const r = tp[c] + fn[c] > 0 ? tp[c] / (tp[c] + fn[c]) : 0;
    const f1 = p + r > 0 ? (2 * p * r) / (p + r) : 0;
    macroP += p;
    macroR += r;
    macroF1 += f1;
    weightedF1 += f1 * support[c];
  }

  let ece = 0;
  for (let b = 0; b < numBins; b++) {
    if (binCounts[b] > 0) {
      const avgConf = binConfSum[b] / binCounts[b];
      const avgAcc = binAccSum[b] / binCounts[b];
      ece += (binCounts[b] / n) * Math.abs(avgAcc - avgConf);
    }
  }

  return {
    accuracy: correct / Math.max(1, n),
    macroPrecision: macroP / Math.max(1, activeClasses),
    macroRecall: macroR / Math.max(1, activeClasses),
    macroF1: macroF1 / Math.max(1, activeClasses),
    weightedF1: weightedF1 / Math.max(1, n),
    logLoss: logLoss / Math.max(1, n),
    ece,
    confMatrix
  };
}

function evaluateModel(model, evalVecs, numClasses) {
  const labels = evalVecs.map(d => d.label);
  const probsList = evalVecs.map(d => model.predictProbs(d.vec));
  return {
    ...computeMetricsFromProbs(labels, probsList, numClasses),
    probsList
  };
}

function computeBootstrapCI(labels, probsList, numClasses, iterations = 1000, seed = 999) {
  const rng = createRng(seed);
  const n = labels.length;
  const accSamples = new Float64Array(iterations);
  const f1Samples = new Float64Array(iterations);

  for (let it = 0; it < iterations; it++) {
    const bLabels = new Array(n);
    const bProbs = new Array(n);
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(rng() * n);
      bLabels[i] = labels[idx];
      bProbs[i] = probsList[idx];
    }
    const m = computeMetricsFromProbs(bLabels, bProbs, numClasses);
    accSamples[it] = m.accuracy;
    f1Samples[it] = m.macroF1;
  }

  accSamples.sort();
  f1Samples.sort();

  const lo = Math.floor(iterations * 0.025);
  const hi = Math.floor(iterations * 0.975);

  return {
    accuracy95CI: [Number(accSamples[lo].toFixed(4)), Number(accSamples[hi].toFixed(4))],
    macroF195CI: [Number(f1Samples[lo].toFixed(4)), Number(f1Samples[hi].toFixed(4))]
  };
}

// ============================================================================
// STEP 7: QUANTIZATION HELPERS (COMPACT INT16 BASE64 SERIALIZATION)
// ============================================================================
function quantizeFloatArrayToInt16Base64(floatArr) {
  let maxAbs = 0;
  for (let i = 0; i < floatArr.length; i++) {
    const a = Math.abs(floatArr[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const scale = maxAbs > 0 ? maxAbs / 32767 : 1e-6;
  const int16 = new Int16Array(floatArr.length);
  for (let i = 0; i < floatArr.length; i++) {
    int16[i] = Math.max(-32767, Math.min(32767, Math.round(floatArr[i] / scale)));
  }
  const buf = Buffer.from(int16.buffer, int16.byteOffset, int16.byteLength);
  return {
    scale: Number(scale.toExponential(6)),
    length: floatArr.length,
    b64: buf.toString('base64')
  };
}

// ============================================================================
// MAIN EXECUTION PIPELINE
// ============================================================================
function main() {
  const t0 = performance.now();
  console.log('======================================================================');
  console.log(' UPSIConnect+ Dr. Budi Language Model — Supervised Training Pipeline');
  console.log('======================================================================\n');

  // 1. Audit Dataset
  const { cleanDataset, audit } = auditAndPrepareDataset();
  console.log(`[1/6] Dataset Audit Complete:`);
  console.log(`      Clean unique utterances : ${audit.cleanTotal} (removed ${audit.duplicatesRemoved} duplicates, ${audit.missingTargetCount + audit.missingTextCount} nulls)`);
  console.log(`      Supervised Intents      : ${audit.numIntents}`);
  console.log(`      Language Slices         : EN=${audit.langCounts.en || 0}, BM=${audit.langCounts.bm || 0}, Manglish/Colloquial=${audit.langCounts.manglish || 0}\n`);

  // 2. Stratified Split BEFORE Featurization (Zero Leakage!)
  const { train, val, test } = stratifiedSplit(cleanDataset, 20261028);
  console.log(`[2/6] Stratified Split (Before Featurization — Zero Data Leakage):`);
  console.log(`      Train=${train.length} | Validation=${val.length} | Held-Out Test=${test.length}\n`);

  // 3. Fit Vectorizer & Language ID Strictly on Training Set
  const intentList = INTENT_METADATA.map(m => m.intent);
  const numClasses = intentList.length;
  const vectorizer = fitVectorizer(train, intentList, { minDf: 2, maxVocab: 1850 });
  const vocabSize = vectorizer.vocab.length;

  const trainVecs = vectorizeSplit(train, vectorizer);
  const valVecs = vectorizeSplit(val, vectorizer);
  const testVecs = vectorizeSplit(test, vectorizer);

  const langModel = trainLanguageIdentifier(train);
  let langCorrect = 0;
  for (const d of test) {
    const expected = d.lang === 'en' ? 'en' : 'bm';
    if (predictLanguage(d.text, langModel, 'en') === expected) langCorrect++;
  }
  const langIdAccuracy = langCorrect / test.length;

  console.log(`[3/6] Train-Only Feature Pipeline Fitted:`);
  console.log(`      Vocabulary Size (Word + Bigram + Char-4gram): ${vocabSize} features`);
  console.log(`      Held-Out Bilingual Language-ID Accuracy     : ${(langIdAccuracy * 100).toFixed(2)}%\n`);

  // 4. Train & Tune Multiple Models on Train -> Validation
  console.log(`[4/6] Training & Hyperparameter Tuning Across 6 Model Architectures...`);

  // Model 1: Majority Baseline
  const majorityModel = trainMajorityBaseline(trainVecs, numClasses);

  // Model 2: Multinomial NB (Grid search alpha on Val)
  let bestNb = null;
  let bestNbValF1 = -1;
  for (const alpha of [0.08, 0.15, 0.3, 0.5, 0.8]) {
    const cand = trainMultinomialNB(trainVecs, vocabSize, numClasses, alpha);
    const valEval = evaluateModel(cand, valVecs, numClasses);
    if (valEval.macroF1 > bestNbValF1) {
      bestNbValF1 = valEval.macroF1;
      bestNb = cand;
    }
  }

  // Model 3: Subword TF-IDF Cosine Centroid
  const rocchioModel = trainRocchioCentroid(trainVecs, vocabSize, numClasses, 9.0);

  // Model 4: L2-Regularized Multinomial Logistic Regression (Grid search L2 on Val)
  let bestLogReg = null;
  let bestLogRegValF1 = -1;
  for (const l2 of [0.0002, 0.0006, 0.0015, 0.004]) {
    const cand = trainLogisticRegression(trainVecs, valVecs, vocabSize, numClasses, {
      lr: 0.045,
      l2,
      maxEpochs: 80,
      batchSize: 32,
      seed: 101
    });
    const valEval = evaluateModel(cand, valVecs, numClasses);
    if (valEval.macroF1 > bestLogRegValF1) {
      bestLogRegValF1 = valEval.macroF1;
      bestLogReg = cand;
    }
  }

  // Model 5: 2-Layer Neural MLP (Grid search hidden/l2 on Val)
  let bestMlp = null;
  let bestMlpValF1 = -1;
  for (const cfg of [
    { hiddenDim: 48, lr: 0.014, l2: 0.0005, dropout: 0.18 },
    { hiddenDim: 48, lr: 0.011, l2: 0.0009, dropout: 0.22 }
  ]) {
    const cand = trainNeuralMLP(trainVecs, valVecs, vocabSize, numClasses, {
      ...cfg,
      maxEpochs: 90,
      batchSize: 32,
      seed: 202
    });
    const valEval = evaluateModel(cand, valVecs, numClasses);
    if (valEval.macroF1 > bestMlpValF1) {
      bestMlpValF1 = valEval.macroF1;
      bestMlp = cand;
    }
  }

  // Model 6: Temperature-Calibrated Hybrid Ensemble
  const ensembleModel = calibrateHybridEnsemble(valVecs, numClasses, {
    mlp: bestMlp,
    logreg: bestLogReg,
    nb: bestNb,
    rocchio: rocchioModel
  });

  // 5. Evaluate All 6 Models on Held-Out Test Set
  console.log(`\n[5/6] Held-Out Test Set Evaluation (${testVecs.length} unseen utterances):`);
  const modelsToCompare = [
    majorityModel,
    rocchioModel,
    bestNb,
    bestLogReg,
    bestMlp,
    ensembleModel
  ];

  const comparisonTable = [];
  for (const m of modelsToCompare) {
    const valMetrics = evaluateModel(m, valVecs, numClasses);
    const testMetrics = evaluateModel(m, testVecs, numClasses);
    const ci = computeBootstrapCI(
      testVecs.map(d => d.label),
      testMetrics.probsList,
      numClasses,
      1000,
      2026
    );
    comparisonTable.push({
      name: m.name,
      valAccuracy: Number(valMetrics.accuracy.toFixed(4)),
      valMacroF1: Number(valMetrics.macroF1.toFixed(4)),
      testAccuracy: Number(testMetrics.accuracy.toFixed(4)),
      testAccuracy95CI: ci.accuracy95CI,
      testMacroPrecision: Number(testMetrics.macroPrecision.toFixed(4)),
      testMacroRecall: Number(testMetrics.macroRecall.toFixed(4)),
      testMacroF1: Number(testMetrics.macroF1.toFixed(4)),
      testMacroF195CI: ci.macroF195CI,
      testLogLoss: Number(testMetrics.logLoss.toFixed(4)),
      testECE: Number(testMetrics.ece.toFixed(4)),
      confMatrix: testMetrics.confMatrix
    });
    console.log(
      `  • ${m.name.padEnd(50)} | Test Acc: ${(testMetrics.accuracy * 100).toFixed(2)}% | Macro-F1: ${(testMetrics.macroF1 * 100).toFixed(2)}% [95% CI: ${(ci.macroF195CI[0] * 100).toFixed(1)}–${(ci.macroF195CI[1] * 100).toFixed(1)}%] | ECE: ${testMetrics.ece.toFixed(3)}`
    );
  }

  // Slice-Based Evaluation for the Winning Ensemble on Held-Out Test Set
  const sliceMetrics = {};
  for (const sliceName of ['en', 'bm', 'manglish']) {
    const sliceDocs = testVecs.filter(d => d.lang === sliceName);
    if (sliceDocs.length === 0) continue;
    const res = evaluateModel(ensembleModel, sliceDocs, numClasses);
    sliceMetrics[sliceName] = {
      count: sliceDocs.length,
      accuracy: Number(res.accuracy.toFixed(4)),
      macroF1: Number(res.macroF1.toFixed(4)),
      logLoss: Number(res.logLoss.toFixed(4))
    };
  }
  console.log(`\n  Slice-Based Held-Out Test Performance (Calibrated Ensemble):`);
  for (const [sName, sm] of Object.entries(sliceMetrics)) {
    console.log(`    - ${sName.padEnd(10)} (n=${String(sm.count).padStart(2)}): Accuracy=${(sm.accuracy * 100).toFixed(2)}% | Macro-F1=${(sm.macroF1 * 100).toFixed(2)}%`);
  }

  // Extract Top Confused Pairs from Test Confusion Matrix
  const ensConf = comparisonTable[comparisonTable.length - 1].confMatrix;
  const confusions = [];
  for (let r = 0; r < numClasses; r++) {
    for (let c = 0; c < numClasses; c++) {
      if (r !== c && ensConf[r][c] > 0) {
        confusions.push({
          actual: intentList[r],
          predicted: intentList[c],
          count: ensConf[r][c]
        });
      }
    }
  }
  confusions.sort((a, b) => b.count - a.count);

  // Measure Single-Query Inference Latency
  const latencyStart = performance.now();
  for (const d of test) {
    const v = transformDoc(d.text, vectorizer);
    ensembleModel.predictProbs(v);
  }
  const avgLatencyMs = (performance.now() - latencyStart) / test.length;
  console.log(`\n  Single-Query Inference Latency: ${avgLatencyMs.toFixed(3)} ms/query`);

  // 6. Final Production Refit on Full Verified Corpus (90% Train + 10% Early-Stopping Monitor)
  console.log(`\n[6/6] Training Final Production Weights & Exporting Quantized Model Artifact...`);
  const rngProd = createRng(7777);
  const prodTrain = [];
  const prodVal = [];
  const byIntent = {};
  for (const d of cleanDataset) {
    if (!byIntent[d.intent]) byIntent[d.intent] = [];
    byIntent[d.intent].push(d);
  }
  for (const k of Object.keys(byIntent).sort()) {
    const grp = shuffleInPlace([...byIntent[k]], rngProd);
    const nVal = Math.max(1, Math.round(grp.length * 0.10));
    prodVal.push(...grp.slice(0, nVal));
    prodTrain.push(...grp.slice(nVal));
  }

  // Fit production vectorizer on prodTrain (keeping prodVal strictly clean for early stopping & calibration)
  const prodVectorizer = fitVectorizer(prodTrain, intentList, { minDf: 2, maxVocab: 1850 });
  const prodVocabSize = prodVectorizer.vocab.length;
  const prodTrainVecs = vectorizeSplit(prodTrain, prodVectorizer);
  const prodValVecs = vectorizeSplit(prodVal, prodVectorizer);
  const allProdVecs = vectorizeSplit(cleanDataset, prodVectorizer);

  const prodLangModel = trainLanguageIdentifier(cleanDataset);
  const prodLogReg = trainLogisticRegression(prodTrainVecs, prodValVecs, prodVocabSize, numClasses, {
    lr: 0.045,
    l2: 0.0006,
    maxEpochs: 85,
    batchSize: 32,
    seed: 303
  });
  const prodMlp = trainNeuralMLP(prodTrainVecs, prodValVecs, prodVocabSize, numClasses, {
    hiddenDim: 48,
    lr: 0.014,
    l2: 0.0005,
    dropout: 0.18,
    maxEpochs: 95,
    batchSize: 32,
    seed: 404
  });
  const prodNb = trainMultinomialNB(allProdVecs, prodVocabSize, numClasses, bestNb.alpha);
  const prodRocchio = trainRocchioCentroid(allProdVecs, prodVocabSize, numClasses, 9.0);
  const prodEnsemble = calibrateHybridEnsemble(prodValVecs, numClasses, {
    mlp: prodMlp,
    logreg: prodLogReg,
    nb: prodNb,
    rocchio: prodRocchio
  });

  // Stress-Test Unseen Misspelled, Manglish & Mixed-Language Queries on Final Production Model
  const stressProbes = [
    { query: 'i keep procrastnating and cant focuss on my essay help', expected: 'pomodoro_minigames' },
    { query: 'weh kepala serabut gila esok kena hantar 3 assg serentak', expected: 'stress_anxiety' },
    { query: 'mcm mana nak upload pdf jadual kelas unisis dlm app?', expected: 'timetable_schedule' },
    { query: 'bila tarikh final exam dgn cuti midsem kat myguru?', expected: 'calendar_myguru' },
    { query: 'cara kumpul upsi coins utk beli diamond frame kat shop', expected: 'coins_shop' },
    { query: 'mata pedih ngadap skrin laptop buat coding seharian', expected: 'screen_fatigue' },
    { query: 'groupmate langsung bluetick tak buat kerja free rider betul', expected: 'group_work' },
    { query: 'xleh tido malam asyik terjaga pukul 3 pagi insomia', expected: 'sleep_hygiene' },
    { query: 'kat mana unit kaunseling bitarasiswa atau klinik pku ksaj?', expected: 'campus_emergency' },
    { query: 'takut menggigil nak present microteaching latihan mengajar esok', expected: 'presentation_practicum' }
  ];

  const stressResults = stressProbes.map(p => {
    const v = transformDoc(p.query, prodVectorizer);
    const probs = prodEnsemble.predictProbs(v);
    let bestIdx = 0;
    for (let c = 1; c < numClasses; c++) {
      if (probs[c] > probs[bestIdx]) bestIdx = c;
    }
    return {
      query: p.query,
      expected: p.expected,
      predicted: intentList[bestIdx],
      confidence: Number(probs[bestIdx].toFixed(4)),
      passed: intentList[bestIdx] === p.expected
    };
  });

  const stressPassed = stressResults.filter(r => r.passed).length;
  console.log(`      Adversarial Typo & Manglish Stress Test : ${stressPassed}/${stressResults.length} passed`);

  // Export Compact Int16 Quantized Weights JS Module
  const { confMatrix: _unusedConfMatrix, ...winningModelCompact } = comparisonTable[comparisonTable.length - 1];
  const exportedArtifact = {
    modelVersion: '2.0.0-neural-hybrid',
    trainedAt: new Date().toISOString(),
    architecture: `Calibrated Hybrid Neural-MLP (${prodMlp.hiddenDim}-ReLU) + L2 Softmax Logistic Regression + Multinomial NB + Subword TF-IDF`,
    numIntents: numClasses,
    corpusSize: cleanDataset.length,
    vocabSize: prodVocabSize,
    hiddenDim: prodMlp.hiddenDim,
    nbAlpha: bestNb.alpha,
    ensembleWeights: prodEnsemble.weights,
    temperature: prodEnsemble.temperature,
    benchmarkSummary: {
      trainCount: train.length,
      valCount: val.length,
      testCount: test.length,
      languageIdAccuracy: Number(langIdAccuracy.toFixed(4)),
      avgInferenceLatencyMs: Number(avgLatencyMs.toFixed(4)),
      winningModel: winningModelCompact,
      modelComparison: comparisonTable.map(({ confMatrix, ...rest }) => rest),
      sliceMetrics,
      topConfusions: confusions.slice(0, 8),
      stressTest: stressResults
    },
    intents: intentList,
    vocab: prodVectorizer.vocab,
    idf: quantizeFloatArrayToInt16Base64(prodVectorizer.idf),
    langBmLogOdds: prodLangModel.bmLogOdds,
    logreg: {
      W: quantizeFloatArrayToInt16Base64(prodLogReg.W),
      b: quantizeFloatArrayToInt16Base64(prodLogReg.b)
    },
    mlp: {
      W1: quantizeFloatArrayToInt16Base64(prodMlp.W1),
      b1: quantizeFloatArrayToInt16Base64(prodMlp.b1),
      W2: quantizeFloatArrayToInt16Base64(prodMlp.W2),
      b2: quantizeFloatArrayToInt16Base64(prodMlp.b2)
    }
  };

  const weightsJsPath = path.join(ROOT_DIR, 'js', 'data', 'trainedChatbotWeights.js');
  const jsSource = `/**
 * AUTO-GENERATED BY scripts/trainChatbotModel.mjs — DO NOT EDIT MANUALLY
 * Pre-Trained Quantized Neural-Linear-Bayes Language Model Weights for Dr. Budi
 */
export const TRAINED_CHATBOT_ARTIFACT = ${JSON.stringify(exportedArtifact)};
`;
  fs.writeFileSync(weightsJsPath, jsSource, 'utf8');

  const dataDir = path.join(ROOT_DIR, 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  const metricsJsonPath = path.join(dataDir, 'chatbot_training_metrics.json');
  fs.writeFileSync(
    metricsJsonPath,
    JSON.stringify(
      {
        modelVersion: exportedArtifact.modelVersion,
        trainedAt: exportedArtifact.trainedAt,
        architecture: exportedArtifact.architecture,
        audit,
        benchmarkSummary: exportedArtifact.benchmarkSummary
      },
      null,
      2
    ),
    'utf8'
  );

  const fileSizeKb = (fs.statSync(weightsJsPath).size / 1024).toFixed(1);
  const elapsedSec = ((performance.now() - t0) / 1000).toFixed(2);
  console.log(`      Saved quantized weights -> js/data/trainedChatbotWeights.js (${fileSizeKb} KB)`);
  console.log(`      Saved full metrics JSON -> data/chatbot_training_metrics.json`);
  console.log(`\n✅ Training & Evaluation Pipeline Finished in ${elapsedSec}s!`);
}

main();
