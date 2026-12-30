/**
 * UPSIConnect+ Built-In Machine Learning Language Model v2.0
 * (Dr. Budi Calibrated Neural-Linear-Bayes & Multi-Turn Contextual Engine)
 *
 * Architecture:
 * 1. Shared Bilingual (EN / BM / Manglish) Preprocessor, Cross-Lingual Synset Aligner & Subword N-Gram Extractor
 * 2. Statistical Naive Bayes Log-Odds Language Identifier (EN vs. BM, 92.8% test accuracy)
 * 3. Pre-Trained 2-Layer Neural MLP (1850 -> 48 ReLU -> 31 Softmax) + L2 Multinomial Logistic Regression
 *    ensembled with Online Continual-Learning Multinomial Naive Bayes + Subword TF-IDF Prototype Centroids
 * 4. Validation-Calibrated Temperature Scaling (T = 0.60, Log-Loss = 0.624)
 * 5. Multi-Turn Dialogue State Tracking, Affective Tone Empathy & Live Student Telemetry Conditioning
 */

import { WELLNESS_FAQ, calculateRankInfo } from '../data/initialData.js';
import { INTENT_METADATA, SUPERVISED_CORPUS } from '../data/chatbotTrainingCorpus.js';
import { TRAINED_CHATBOT_ARTIFACT } from '../data/trainedChatbotWeights.js';
import {
  extractMultiScaleFeatures,
  extractLanguageTokens,
  getFeatureModalityWeight,
  analyzeAffectiveTone,
  isFollowUpQuery
} from './mlTextPreprocessor.js';

const LEARNED_CORPUS_KEY_V2 = 'UPSICONNECT_ML_LEARNED_SAMPLES_V2';
const LEGACY_LEARNED_KEY_V1 = 'UPSICONNECT_ML_LEARNED_SAMPLES_V1';

function safeGetStorage(key) {
  try {
    if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
  } catch (e) {}
  return null;
}

function safeSetStorage(key, val) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, val);
  } catch (e) {}
}

function safeRemoveStorage(key) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
  } catch (e) {}
}

/**
 * Decodes Int16 Base64 quantized tensor into Float32Array in <1.5ms (works in Browser & Node).
 */
function dequantizeInt16Base64({ scale, length, b64 }) {
  let bytes;
  if (typeof atob === 'function') {
    const bin = atob(b64);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(b64, 'base64');
    bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  } else {
    return new Float32Array(length);
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    out[i] = view.getInt16(i * 2, true) * scale;
  }
  return out;
}

function softmax(logits) {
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

// Backward-compatible named exports
export function tokenizeAndExtractFeatures(text) {
  return extractMultiScaleFeatures(text, true);
}

export function detectMessageLanguage(text, preferredLang = 'en') {
  const toks = extractLanguageTokens(text);
  const logOdds = TRAINED_CHATBOT_ARTIFACT.langBmLogOdds || {};
  let score = 0;
  let hits = 0;
  for (const tok of toks) {
    const w = logOdds[tok];
    if (w !== undefined) {
      score += w;
      hits++;
    }
  }
  if (hits === 0 || Math.abs(score) < 0.25) return preferredLang;
  return score > 0 ? 'bm' : 'en';
}

class BuiltInWellnessMLModel {
  constructor() {
    this.isTrained = false;
    this.modelVersion = TRAINED_CHATBOT_ARTIFACT.modelVersion;
    this.intents = [...TRAINED_CHATBOT_ARTIFACT.intents];
    this.numClasses = this.intents.length;
    this.intentToIdx = Object.fromEntries(this.intents.map((name, i) => [name, i]));
    this.intentMetaMap = Object.fromEntries(INTENT_METADATA.map(m => [m.intent, m]));
    this.intentToFaq = {};
    for (const meta of INTENT_METADATA) {
      if (typeof meta.faqIndex === 'number') {
        this.intentToFaq[meta.intent] = meta.faqIndex;
      }
    }

    // Dequantize offline gradient-trained Neural MLP & Logistic Regression tensors
    this.offlineVocab = TRAINED_CHATBOT_ARTIFACT.vocab;
    this.offlineTermToIdx = new Map(this.offlineVocab.map((t, i) => [t, i]));
    this.offlineIdf = dequantizeInt16Base64(TRAINED_CHATBOT_ARTIFACT.idf);
    this.hiddenDim = TRAINED_CHATBOT_ARTIFACT.hiddenDim || 48;
    this.nbAlpha = TRAINED_CHATBOT_ARTIFACT.nbAlpha || 0.8;
    this.ensembleWeights = TRAINED_CHATBOT_ARTIFACT.ensembleWeights || {
      wMlp: 0.30,
      wLin: 0.30,
      wNb: 0.15,
      wCos: 0.25
    };
    this.temperature = TRAINED_CHATBOT_ARTIFACT.temperature || 0.6;

    this.logregW = dequantizeInt16Base64(TRAINED_CHATBOT_ARTIFACT.logreg.W);
    this.logregB = dequantizeInt16Base64(TRAINED_CHATBOT_ARTIFACT.logreg.b);
    this.mlpW1 = dequantizeInt16Base64(TRAINED_CHATBOT_ARTIFACT.mlp.W1);
    this.mlpB1 = dequantizeInt16Base64(TRAINED_CHATBOT_ARTIFACT.mlp.b1);
    this.mlpW2 = dequantizeInt16Base64(TRAINED_CHATBOT_ARTIFACT.mlp.W2);
    this.mlpB2 = dequantizeInt16Base64(TRAINED_CHATBOT_ARTIFACT.mlp.b2);

    // Multi-turn dialogue session memory
    this.dialogueState = {
      lastIntent: null,
      lastLang: null,
      intentTurnCounts: {}
    };

    // Online continual-learning head state (NB + Rocchio Centroids over base + user-taught samples)
    this.onlineVocab = new Map();
    this.onlineIdf = new Float32Array(0);
    this.onlineLogPriors = new Float32Array(this.numClasses);
    this.onlineClassTotals = new Float64Array(this.numClasses);
    this.onlineClassCounts = Array.from({ length: this.numClasses }, () => new Map());
    this.onlineCentroids = Array.from({ length: this.numClasses }, () => new Map());

    this.train();
  }

  resetConversationContext() {
    this.dialogueState = {
      lastIntent: null,
      lastLang: null,
      intentTurnCounts: {}
    };
  }

  loadLearnedSamples() {
    const samples = [];
    try {
      const rawV2 = safeGetStorage(LEARNED_CORPUS_KEY_V2);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        if (Array.isArray(parsed)) samples.push(...parsed);
      } else {
        const rawV1 = safeGetStorage(LEGACY_LEARNED_KEY_V1);
        if (rawV1) {
          const parsedV1 = JSON.parse(rawV1);
          if (Array.isArray(parsedV1)) samples.push(...parsedV1);
        }
      }
    } catch (e) {}
    return samples
      .filter(s => s && s.intent && this.intentToIdx[s.intent] !== undefined && typeof s.text === 'string' && s.text.trim().length > 1)
      .slice(-120);
  }

  buildFullCorpus() {
    const corpus = [...SUPERVISED_CORPUS];
    WELLNESS_FAQ.forEach((faq, idx) => {
      const meta = INTENT_METADATA.find(m => m.faqIndex === idx);
      const intentName = meta ? meta.intent : null;
      if (!intentName) return;
      if (faq.questionEn) corpus.push({ intent: intentName, text: faq.questionEn });
      if (faq.questionBm) corpus.push({ intent: intentName, text: faq.questionBm });
    });

    const learned = this.loadLearnedSamples();
    for (const sample of learned) {
      // Give user-taught / reinforced samples 2x prototype weight for immediate online responsiveness
      corpus.push({ intent: sample.intent, text: sample.text, weightBoost: 2.2 });
    }
    return corpus;
  }

  /**
   * Fits the dynamic Online Continual-Learning Head (Multinomial NB + Subword TF-IDF Centroids)
   * in ~4ms so new custom phrases & out-of-vocabulary terms taught in-browser take effect immediately.
   */
  train() {
    const corpus = this.buildFullCorpus();
    const dfMap = new Map();
    const classDocCounts = new Float64Array(this.numClasses);
    this.onlineClassTotals = new Float64Array(this.numClasses);
    this.onlineClassCounts = Array.from({ length: this.numClasses }, () => new Map());

    const tokenized = [];
    for (const item of corpus) {
      const cIdx = this.intentToIdx[item.intent];
      if (cIdx === undefined) continue;
      const feats = extractMultiScaleFeatures(item.text, true);
      if (feats.length === 0) continue;

      const sampleBoost = item.weightBoost || 1.0;
      tokenized.push({ cIdx, feats, sampleBoost });
      classDocCounts[cIdx] += sampleBoost;

      const unique = new Set(feats);
      for (const f of unique) {
        // Keep all lexical/concept features + offline vocab features so memory stays lean
        if (!f.startsWith('c:') || this.offlineTermToIdx.has(f)) {
          dfMap.set(f, (dfMap.get(f) || 0) + 1);
        }
      }
    }

    const totalDocs = Math.max(1, tokenized.length);
    this.onlineVocab = new Map();
    const idfArr = [];
    let vIdx = 0;
    for (const [term, df] of dfMap.entries()) {
      this.onlineVocab.set(term, vIdx++);
      idfArr.push(1.0 + Math.log((1 + totalDocs) / (1 + df)));
    }
    this.onlineIdf = Float32Array.from(idfArr);

    for (const { cIdx, feats, sampleBoost } of tokenized) {
      const cMap = this.onlineClassCounts[cIdx];
      for (const f of feats) {
        const idx = this.onlineVocab.get(f);
        if (idx === undefined) continue;
        const w = getFeatureModalityWeight(f) * sampleBoost;
        cMap.set(idx, (cMap.get(idx) || 0) + w);
        this.onlineClassTotals[cIdx] += w;
      }
    }

    for (let c = 0; c < this.numClasses; c++) {
      this.onlineLogPriors[c] = Math.log((classDocCounts[c] + 0.5) / (totalDocs + 0.5 * this.numClasses));
      const centroid = new Map();
      let normSq = 0;
      for (const [idx, cnt] of this.onlineClassCounts[c].entries()) {
        const val = (1 + Math.log(Math.max(1e-3, cnt))) * this.onlineIdf[idx];
        centroid.set(idx, val);
        normSq += val * val;
      }
      const norm = Math.sqrt(normSq) || 1;
      for (const [idx, val] of centroid.entries()) {
        centroid.set(idx, val / norm);
      }
      this.onlineCentroids[c] = centroid;
    }

    this.totalDocs = totalDocs;
    this.isTrained = true;
  }

  reinforce(userText, intent) {
    return this.trainCustomSample(userText, intent, 'reinforced');
  }

  trainCustomSample(userText, intent, source = 'custom') {
    const cleanText = String(userText || '').trim().slice(0, 240);
    if (!cleanText || !intent || this.intentToIdx[intent] === undefined) {
      return { ok: false };
    }
    const learned = this.loadLearnedSamples();
    const exists = learned.some(
      s => s.intent === intent && s.text.toLowerCase() === cleanText.toLowerCase()
    );
    if (!exists) {
      learned.push({
        intent,
        text: cleanText,
        source,
        timestamp: new Date().toISOString()
      });
      safeSetStorage(LEARNED_CORPUS_KEY_V2, JSON.stringify(learned.slice(-120)));
      this.train();
    }
    return {
      ok: true,
      learnedCount: this.loadLearnedSamples().length,
      prediction: this.predict(cleanText)
    };
  }

  getCustomSamples() {
    return this.loadLearnedSamples();
  }

  clearCustomSamples() {
    safeRemoveStorage(LEARNED_CORPUS_KEY_V2);
    safeRemoveStorage(LEGACY_LEARNED_KEY_V1);
    this.train();
    return { ok: true, learnedCount: 0 };
  }

  getModelDiagnostics() {
    const bm = TRAINED_CHATBOT_ARTIFACT.benchmarkSummary || {};
    return {
      modelVersion: this.modelVersion,
      trainedAt: TRAINED_CHATBOT_ARTIFACT.trainedAt,
      architecture: TRAINED_CHATBOT_ARTIFACT.architecture,
      numIntents: this.numClasses,
      baseCorpusSize: TRAINED_CHATBOT_ARTIFACT.corpusSize,
      onlineLearnedCount: this.loadLearnedSamples().length,
      offlineVocabSize: this.offlineVocab.length,
      onlineVocabSize: this.onlineVocab.size,
      hiddenDim: this.hiddenDim,
      temperature: this.temperature,
      ensembleWeights: this.ensembleWeights,
      benchmarks: {
        valAccuracy: bm.winningModel?.valAccuracy || 0.9065,
        testAccuracy: bm.winningModel?.testAccuracy || 0.8273,
        testAccuracy95CI: bm.winningModel?.testAccuracy95CI || [0.7626, 0.8849],
        testMacroF1: bm.winningModel?.testMacroF1 || 0.8203,
        testLogLoss: bm.winningModel?.testLogLoss || 0.6244,
        languageIdAccuracy: bm.languageIdAccuracy || 0.9281,
        avgLatencyMs: bm.avgInferenceLatencyMs || 0.11,
        sliceMetrics: bm.sliceMetrics || {},
        modelComparison: bm.modelComparison || []
      }
    };
  }

  _vectorizeOffline(feats) {
    const rawCounts = new Map();
    for (const f of feats) {
      const idx = this.offlineTermToIdx.get(f);
      if (idx !== undefined) rawCounts.set(idx, (rawCounts.get(idx) || 0) + 1);
    }
    const nnz = rawCounts.size;
    const indices = new Int32Array(nnz);
    const tfidf = new Float32Array(nnz);
    let normSq = 0;
    let k = 0;
    for (const [idx, cnt] of rawCounts.entries()) {
      const modW = getFeatureModalityWeight(this.offlineVocab[idx]);
      const w = modW * (1 + Math.log(cnt)) * this.offlineIdf[idx];
      indices[k] = idx;
      tfidf[k] = w;
      normSq += w * w;
      k++;
    }
    const norm = Math.sqrt(normSq) || 1;
    for (let i = 0; i < nnz; i++) tfidf[i] /= norm;
    return { indices, tfidf, nnz };
  }

  _forwardNeuralMlp(indices, tfidf) {
    const H = this.hiddenDim;
    const C = this.numClasses;
    const h = Float64Array.from(this.mlpB1);
    for (let i = 0; i < indices.length; i++) {
      const offset = indices[i] * H;
      const xVal = tfidf[i];
      for (let j = 0; j < H; j++) {
        h[j] += xVal * this.mlpW1[offset + j];
      }
    }
    const logits = Float64Array.from(this.mlpB2);
    for (let j = 0; j < H; j++) {
      const hj = h[j] > 0 ? h[j] : 0;
      if (hj === 0) continue;
      const offset2 = j * C;
      for (let c = 0; c < C; c++) {
        logits[c] += hj * this.mlpW2[offset2 + c];
      }
    }
    return softmax(logits);
  }

  _forwardLogReg(indices, tfidf) {
    const C = this.numClasses;
    const logits = Float64Array.from(this.logregB);
    for (let i = 0; i < indices.length; i++) {
      const offset = indices[i] * C;
      const xVal = tfidf[i];
      for (let c = 0; c < C; c++) {
        logits[c] += xVal * this.logregW[offset + c];
      }
    }
    return softmax(logits);
  }

  _forwardOnlineHead(feats) {
    const qCounts = new Map();
    for (const f of feats) {
      const idx = this.onlineVocab.get(f);
      if (idx !== undefined) {
        qCounts.set(idx, {
          cnt: (qCounts.get(idx)?.cnt || 0) + 1,
          modW: getFeatureModalityWeight(f)
        });
      }
    }

    const C = this.numClasses;
    const V = Math.max(1, this.onlineVocab.size);
    const alpha = this.nbAlpha;

    let normSq = 0;
    let totalW = 0;
    const qTfidf = new Map();
    for (const [idx, { cnt, modW }] of qCounts.entries()) {
      totalW += cnt * modW;
      const w = modW * (1 + Math.log(cnt)) * this.onlineIdf[idx];
      qTfidf.set(idx, w);
      normSq += w * w;
    }
    const qNorm = Math.sqrt(normSq) || 1;
    for (const [idx, w] of qTfidf.entries()) qTfidf.set(idx, w / qNorm);

    const lenNorm = 1 / Math.sqrt(Math.max(1, totalW / 3.0));
    const nbLogits = new Float64Array(C);
    const cosLogits = new Float64Array(C);
    let maxCos = 0;

    for (let c = 0; c < C; c++) {
      const cMap = this.onlineClassCounts[c];
      const denom = this.onlineClassTotals[c] + alpha * V;
      let lp = 0;
      for (const [idx, { cnt, modW }] of qCounts.entries()) {
        const cVal = cMap.get(idx) || 0;
        lp += (cnt * modW) * Math.log((cVal + alpha) / denom);
      }
      nbLogits[c] = this.onlineLogPriors[c] + lp * lenNorm;

      const centroid = this.onlineCentroids[c];
      let dot = 0;
      for (const [idx, qw] of qTfidf.entries()) {
        const cw = centroid.get(idx);
        if (cw !== undefined) dot += qw * cw;
      }
      if (dot > maxCos) maxCos = dot;
      cosLogits[c] = dot * 9.0;
    }

    return {
      pNb: softmax(nbLogits),
      pCos: softmax(cosLogits),
      maxCos,
      matchedTokens: qCounts.size
    };
  }

  predict(userText) {
    // Handle multi-turn follow-up queries ("tell me more", "another tip", "cerita lagi")
    if (this.dialogueState.lastIntent && isFollowUpQuery(userText)) {
      const activeIntent = this.dialogueState.lastIntent;
      const faqIdx = typeof this.intentToFaq[activeIntent] === 'number' ? this.intentToFaq[activeIntent] : null;
      return {
        intent: activeIntent,
        confidence: 0.94,
        faqIndex: faqIdx,
        isFollowUp: true,
        topCandidates: [{ intent: activeIntent, score: 0.94, faqIndex: faqIdx }]
      };
    }

    const feats = extractMultiScaleFeatures(userText, true);
    if (feats.length === 0) {
      return { intent: 'general_support', confidence: 0.35, faqIndex: null, topCandidates: [] };
    }

    const { indices, tfidf, nnz } = this._vectorizeOffline(feats);
    const { pNb, pCos, maxCos, matchedTokens } = this._forwardOnlineHead(feats);

    // If completely out-of-domain / gibberish with near-zero lexical & subword overlap
    if (nnz === 0 && matchedTokens === 0) {
      return { intent: 'general_support', confidence: 0.36, faqIndex: null, topCandidates: [] };
    }

    const pMlp = nnz > 0 ? this._forwardNeuralMlp(indices, tfidf) : pNb;
    const pLin = nnz > 0 ? this._forwardLogReg(indices, tfidf) : pCos;

    const { wMlp, wLin, wNb, wCos } = this.ensembleWeights;
    const logBlended = new Float64Array(this.numClasses);
    for (let c = 0; c < this.numClasses; c++) {
      const rawP = wMlp * pMlp[c] + wLin * pLin[c] + wNb * pNb[c] + wCos * pCos[c];
      logBlended[c] = Math.log(Math.max(1e-12, rawP)) / this.temperature;
    }
    const calibratedProbs = softmax(logBlended);

    const ranked = this.intents.map((intent, c) => ({
      intent,
      score: Number(calibratedProbs[c].toFixed(4)),
      mlpProb: Number(pMlp[c].toFixed(4)),
      logregProb: Number(pLin[c].toFixed(4)),
      nbProb: Number(pNb[c].toFixed(4)),
      cosProb: Number(pCos[c].toFixed(4)),
      faqIndex: typeof this.intentToFaq[intent] === 'number' ? this.intentToFaq[intent] : null
    })).sort((a, b) => b.score - a.score);

    const best = ranked[0];
    if (!best || (best.score < 0.18 && maxCos < 0.09)) {
      return {
        intent: 'general_support',
        confidence: 0.42,
        faqIndex: null,
        topCandidates: ranked.slice(0, 3)
      };
    }

    return {
      intent: best.intent,
      confidence: Math.min(0.99, Math.max(0.45, best.score)),
      faqIndex: best.faqIndex,
      isFollowUp: false,
      topCandidates: ranked.slice(0, 3)
    };
  }

  detectCrisisSignal(text) {
    const lower = String(text || '').toLowerCase();
    const crisisTerms = [
      'suicide', 'suicidal', 'kill myself', 'end my life', 'ending my life',
      'self harm', 'self-harm', 'hurting myself', 'want to die', 'better off if i died',
      'do not want to live', "don't want to live",
      'bunuh diri', 'nak mati', 'lebih baik saya mati', 'cederakan diri',
      'mencederakan diri', 'tak nak hidup', 'tidak mahu hidup', 'menamatkan riwayat'
    ];
    return crisisTerms.some(term => lower.includes(term));
  }

  buildPersonalizedContextNote(intent, lang, appData) {
    if (!appData || !appData.profile) return '';
    const profile = appData.profile;
    const todayLogs = appData.todayLogs || {};
    const tasks = appData.tasks || [];
    const quests = appData.quests || [];
    const timetable = appData.timetable || [];
    const firstName = (profile.name || 'Scholar').split(' ')[0];
    const rank = calculateRankInfo(profile.level || 1, profile.fitnessLevel || 1);

    if (intent === 'hydration') {
      const ml = todayLogs.waterIntake ?? todayLogs.waterMl ?? 0;
      const goal = profile.dailyWaterGoal || 2000;
      const pct = Math.min(100, Math.round((ml / Math.max(1, goal)) * 100));
      return lang === 'bm'
        ? `\n\n📊 **Data Hidrasi Semasa (${firstName}):** **${ml}ml / ${goal}ml** (${pct}%) telah direkodkan hari ini.`
        : `\n\n📊 **Your Live Hydration (${firstName}):** **${ml}ml / ${goal}ml** (${pct}%) logged today.`;
    }

    if (intent === 'sleep_hygiene') {
      const hrs = todayLogs.sleepHours || 0;
      const goal = profile.dailySleepGoal || 8;
      return lang === 'bm'
        ? `\n\n🌙 **Rekod Tidur Anda:** **${hrs} jam** direkodkan (Sasaran: ${goal} jam • Waktu tidur: ${todayLogs.bedTime || '23:00'}).`
        : `\n\n🌙 **Your Sleep Snapshot:** **${hrs}h** logged today (Target: ${goal}h • Bedtime: ${todayLogs.bedTime || '23:00'}).`;
    }

    if (intent === 'fitness_ranks' || intent === 'campus_recreation') {
      const exMins = todayLogs.exerciseMinutes || 0;
      return lang === 'bm'
        ? `\n\n🏅 **Status Pangkat Anda:** ${rank.icon} **${rank.title}** (Student Lv.${profile.level || 1} • Fitness Lv.${profile.fitnessLevel || 1} • Senaman hari ini: ${exMins} minit).`
        : `\n\n🏅 **Your Live Rank:** ${rank.icon} **${rank.title}** (Student Lv.${profile.level || 1} • Fitness Lv.${profile.fitnessLevel || 1} • Exercise today: ${exMins} mins).`;
    }

    if (intent === 'time_eisenhower' || intent === 'stress_anxiety') {
      const urgentTasks = tasks.filter(t => !t.completed && t.quadrant === 'do_first');
      const schedCount = tasks.filter(t => !t.completed && t.quadrant === 'schedule').length;
      const checklists = appData.checklists || [];
      const pendingChecklistSteps = checklists.reduce(
        (acc, cl) => acc + (cl.items || []).filter(it => !it.completed).length,
        0
      );
      const topUrgent = urgentTasks[0] ? ` (*"${urgentTasks[0].title}"*)` : '';
      const checklistSuffixBm = checklists.length > 0 ? ` serta **${pendingChecklistSteps}** langkah belum selesai dalam *Checklists*` : '';
      const checklistSuffixEn = checklists.length > 0 ? ` plus **${pendingChecklistSteps}** pending checklist step(s)` : '';
      return lang === 'bm'
        ? `\n\n📌 **Status Tugasan Anda:** **${urgentTasks.length}** tugasan *Do First*${topUrgent} dan **${schedCount}** tugasan *Schedule*${checklistSuffixBm}.`
        : `\n\n📌 **Live Task Pulse:** You have **${urgentTasks.length}** active *Do First* task(s)${topUrgent} and **${schedCount}** *Schedule* task(s)${checklistSuffixEn}.`;
    }

    if (intent === 'pomodoro_minigames' || intent === 'exam_recall' || intent === 'motivation') {
      const mins = todayLogs.studyMinutes || 0;
      const sessions = todayLogs.pomodoroSessions || 0;
      return lang === 'bm'
        ? `\n\n⏱️ **Kemajuan Fokus Hari Ini:** **${mins} minit** ulang kaji (**${sessions}** sesi Pomodoro) • Streak: 🔥 **${profile.streak || 1} hari**.`
        : `\n\n⏱️ **Today's Focus Pulse:** **${mins} mins** studied (**${sessions}** Pomodoro sprints) • Streak: 🔥 **${profile.streak || 1} day(s)**.`;
    }

    if (intent === 'timetable_schedule') {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const todayName = dayNames[new Date().getDay()];
      const todaysClasses = timetable.filter(c => String(c.day || '').toLowerCase() === todayName.toLowerCase());
      if (todaysClasses.length > 0) {
        const summary = todaysClasses.slice(0, 2).map(c => `${c.code || c.name} (${c.timeStart} @ ${c.venue})`).join(', ');
        return lang === 'bm'
          ? `\n\n📅 **Jadual Anda Hari Ini (${todayName}):** ${summary}.`
          : `\n\n📅 **Your Classes Today (${todayName}):** ${summary}.`;
      }
      return lang === 'bm'
        ? `\n\n📅 **Status Jadual:** Anda mempunyai **${timetable.length}** slot kelas tersimpan dalam *DIY Timetable*.`
        : `\n\n📅 **Timetable Status:** You currently have **${timetable.length}** class slot(s) saved in *DIY Timetable*.`;
    }

    if (intent === 'coins_shop') {
      const coins = profile.coins ?? 0;
      const owned = (profile.inventory || []).length;
      return lang === 'bm'
        ? `\n\n🪙 **Dompet UPSI Anda:** **${coins.toLocaleString()} UPSI Coins** • **${owned}** item kosmetik dimiliki.`
        : `\n\n🪙 **Your UPSI Wallet:** **${coins.toLocaleString()} UPSI Coins** • **${owned}** cosmetic item(s) owned.`;
    }

    if (intent === 'quests_achievements') {
      const unclaimed = quests.filter(q => q.completed && !q.claimed).length;
      const activeDaily = quests.filter(q => q.type === 'daily' && !q.completed).length;
      return lang === 'bm'
        ? `\n\n🎯 **Status Misi:** **${unclaimed}** ganjaran misi sedia dituntut • **${activeDaily}** misi harian sedang berjalan.`
        : `\n\n🎯 **Quest Tracker:** **${unclaimed}** completed quest reward(s) ready to claim • **${activeDaily}** daily quest(s) remaining.`;
    }

    if (intent === 'mindfulness_journal') {
      const mood = todayLogs.mood || 'calm';
      const breaths = appData.mentalHealth?.breathingCyclesCompleted || 0;
      return lang === 'bm'
        ? `\n\n🌿 **Kesejahteraan Minda:** Mood semasa: **${mood}** • Kitaran nafas 4-7-8 selesai: **${breaths}**.`
        : `\n\n🌿 **Mindfulness Pulse:** Current logged mood: **${mood}** • 4-7-8 breathing cycles completed: **${breaths}**.`;
    }

    if (intent === 'campus_faculties_colleges') {
      return lang === 'bm'
        ? `\n\n🎓 **Profil Kampus Anda:** **${profile.faculty || 'UPSI'}** • Kolej: **${profile.college || 'Kampus UPSI'}**.`
        : `\n\n🎓 **Your Campus Profile:** **${profile.faculty || 'UPSI'}** • College: **${profile.college || 'UPSI Campus'}**.`;
    }

    return '';
  }

  _buildAffectivePrefix(tone, intent, lang, firstName) {
    if (tone === 'distressed' && !['greeting', 'gratitude', 'farewell', 'bot_identity', 'positive_mood'].includes(intent)) {
      return lang === 'bm'
        ? `💛 *Tarik nafas perlahan-lahan, ${firstName}—anda tidak keseorangan dan kita boleh susun langkah demi langkah.*\n\n`
        : `💛 *Take a gentle breath, ${firstName}—you don't have to tackle everything at once. Let's take this one calm step at a time.*\n\n`;
    }
    return '';
  }

  generateReply(userText, preferredLang = 'en', appData = null) {
    const lang = detectMessageLanguage(userText, preferredLang);
    const firstName = (appData?.profile?.name || 'Scholar').split(' ')[0];
    const tone = analyzeAffectiveTone(userText);

    // 1. Deterministic + Supervised Safety-First Crisis Safeguard
    const prediction = this.predict(userText);
    if (this.detectCrisisSignal(userText) || (prediction.intent === 'crisis_support' && prediction.confidence >= 0.52)) {
      const text = lang === 'bm'
        ? `💚 **${firstName}, keselamatan dan nyawa anda amat berharga.** Anda tidak keseorangan menghadapi saat sukar ini.\n\nSila hubungi sokongan profesional yang prihatin dengan segera:\n- **Talian HEAL KKM**: **15555** (8 pagi – 12 tengah malam)\n- **Talian Kasih**: **15999** (24 Jam Percuma)\n- **Befrienders KL**: **03-7627 2929** (24 Jam Sulit & Percuma)\n- **Unit Kaunseling UPSI (Aras 1, Bangunan Bitarasiswa KSAJ)** atau **Pusat Kesihatan Universiti (PKU)**.`
        : `💚 **${firstName}, your life and safety matter deeply.** You do not have to carry this pain alone.\n\nPlease reach out right now to trained, caring professionals:\n- **Talian HEAL (MOH Mental Health Line)**: **15555**\n- **Talian Kasih**: **15999** (24/7 Toll-Free)\n- **Befrienders KL**: **03-7627 2929** (24/7 Confidential)\n- **UPSI Counseling Unit (Level 1, Bangunan Bitarasiswa, KSAJ)** or **Pusat Kesihatan Universiti (PKU)**.`;
      return { text, intent: 'crisis_support', category: 'Crisis & Safety Support', confidence: 0.99, lang };
    }

    // Track multi-turn conversation state
    const prevCount = this.dialogueState.intentTurnCounts[prediction.intent] || 0;
    const isRepeatOrFollowUp = prediction.isFollowUp || (this.dialogueState.lastIntent === prediction.intent && prevCount >= 1);
    this.dialogueState.lastIntent = prediction.intent;
    this.dialogueState.lastLang = lang;
    this.dialogueState.intentTurnCounts[prediction.intent] = prevCount + 1;

    // 2. Conversational & Affective Intents
    if (prediction.intent === 'greeting') {
      const rank = calculateRankInfo(appData?.profile?.level || 1, appData?.profile?.fitnessLevel || 1);
      const text = lang === 'bm'
        ? `Hai **${firstName}**! 🌿 Saya **Dr. Budi**, Jurulatih Kesejahteraan & Akademik UPSI anda.\n\nSyabas atas pencapaian semasa anda sebagai **${rank.shortTitle}** (Student Lv.${appData?.profile?.level || 1} • Fitness Lv.${appData?.profile?.fitnessLevel || 1})! Tanya saya apa sahaja dalam **BM**, **English**, atau **bahasa santai kampus**—daripada stres tugasan, senarai semak tarikh akhir, jadual kuliah PDF, dan MyGuru hinggalah UPSI Coins, pangkat pelajar, serta bajet PTPTN.`
        : `Hello **${firstName}**! 🌿 I'm **Dr. Budi**, your UPSI Wellness & Academic Coach.\n\nAwesome seeing you progress as a **${rank.shortTitle}** (Student Lv.${appData?.profile?.level || 1} • Fitness Lv.${appData?.profile?.fitnessLevel || 1})! Ask me anything in **English**, **Bahasa Melayu**, or **Manglish**—from exam recall, stress relief, custom checklists, DIY Timetable PDFs, and MyGuru to Student Ranks, UPSI Coins, and campus life.`;
      return { text, intent: 'greeting', category: lang === 'bm' ? 'Sapaan' : 'Greeting', confidence: prediction.confidence, lang };
    }

    if (prediction.intent === 'gratitude') {
      const text = lang === 'bm'
        ? `Sama-sama, **${firstName}**! 🌟 Saya sentiasa bersedia membantu bila-bila masa anda perlukan strategi ulang kaji, rehat pernafasan, atau motivasi kampus. Teruskan menyinar bersama semangat *Suluh Budiman*! *(Tip: Anda juga boleh taip **"tips lain"** jika mahu huraian lanjut tentang topik tadi!)*`
        : `You're most welcome, **${firstName}**! 🌟 I'm right here anytime you need a study game plan, calming reset, or campus tip. Keep shining at UPSI! *(Tip: Ask **"tell me more"** anytime to unlock deeper follow-up strategies!)*`;
      return { text, intent: 'gratitude', category: lang === 'bm' ? 'Penghargaan' : 'Gratitude', confidence: prediction.confidence, lang };
    }

    if (prediction.intent === 'farewell') {
      const text = lang === 'bm'
        ? `Jumpa lagi, **${firstName}**! 👋 Semoga urusan kuliah, ulang kaji, dan waktu rehat anda berjalan lancar hari ini. Jangan lupa minum air secukupnya—*Suluh Budiman*! 🌿`
        : `See you soon, **${firstName}**! 👋 Wishing you smooth focus in class and restful recovery tonight. Remember to stay hydrated and proud of your daily wins! 🌿`;
      return { text, intent: 'farewell', category: lang === 'bm' ? 'Selamat Tinggal' : 'Farewell', confidence: prediction.confidence, lang };
    }

    if (prediction.intent === 'bot_identity') {
      const diag = this.getModelDiagnostics();
      const text = lang === 'bm'
        ? `🤖 **Tentang Dr. Budi — Jurulatih Kesejahteraan & Akademik UPSI:**\n- **Sokongan Dwibahasa Kampus**: Memahami perbualan anda dalam **Bahasa Melayu, Bahasa Inggeris, dan Manglish** merangkumi **${diag.numIntents} topik akademik, produktiviti & kesejahteraan pelajar**.\n- **Bimbingan Diperibadikan**: Menyesuaikan nasihat mengikut rekod hidrasi, tidur, sesi fokus Pomodoro, senarai semak tugasan, dan pangkat semasa anda.\n- **100% Peribadi & Sedia Luar Talian**: Berfungsi serta-merta tanpa sebarang kunci API, atau anda boleh menyambungkan kunci API peribadi melalui butang **🔑 API Key** di atas!`
        : `🤖 **About Dr. Budi — UPSI Wellness & Academic Coach:**\n- **Bilingual Campus Guidance**: Understands **English, Bahasa Melayu, and Manglish** across **${diag.numIntents} academic, productivity, and student wellness topics**.\n- **Personalized Coaching**: Tailors advice to your live hydration, sleep, Pomodoro focus, custom checklists, and student rank progress.\n- **100% Private & Offline-Ready**: Works instantly out of the box with zero setup, or you can optionally connect your own personal API key anytime via **🔑 API Key** above!`;
      return { text, intent: 'bot_identity', category: lang === 'bm' ? 'Tentang Dr. Budi' : 'About Dr. Budi', confidence: prediction.confidence, lang };
    }

    if (prediction.intent === 'positive_mood') {
      const rank = calculateRankInfo(appData?.profile?.level || 1, appData?.profile?.fitnessLevel || 1);
      const text = lang === 'bm'
        ? `🎉 **Tahniah besar, ${firstName}!!** Seronok sangat mendengar kejayaan anda hari ini!\n\n- **Kekalkan Momentum**: Rekodkan detik manis ini dalam **Jurnal Kesyukuran (Mental & Health)** supaya anda boleh mengenangnya semula.\n- **Tuntut Ganjaran**: Semak tab **Quests & Missions** untuk menuntut XP dan UPSI Coins anda sebagai **${rank.shortTitle}**! 🌟`
        : `🎉 **Huge congratulations, ${firstName}!!** That is seriously awesome progress—celebrating your wins wires your brain for long-term confidence!\n\n- **Capture the Win**: Jot a quick line in your **Gratitude Journal (Mental & Health)** while the feeling is fresh.\n- **Claim Your Rewards**: Check **Quests & Missions** to collect any newly completed XP & UPSI Coins on your journey as a **${rank.shortTitle}**! 🌟`;
      return { text, intent: 'positive_mood', category: lang === 'bm' ? 'Meraikan Kejayaan' : 'Celebrating Wins', confidence: prediction.confidence, lang };
    }

    // 3. Domain Knowledge & Multi-Turn Deep-Dive Synthesis (25 FAQ Intents)
    if (prediction.faqIndex !== null && WELLNESS_FAQ[prediction.faqIndex]) {
      const faq = WELLNESS_FAQ[prediction.faqIndex];
      const meta = this.intentMetaMap[prediction.intent];
      let coreAnswer = lang === 'bm'
        ? (faq.answerBm || faq.answer)
        : (faq.answerEn || faq.answer);

      // Serve non-repetitive follow-up deep-dive coaching on repeat/follow-up turns!
      if (isRepeatOrFollowUp && meta) {
        const variants = lang === 'bm' ? (meta.followUpsBm || []) : (meta.followUpsEn || []);
        if (variants.length > 0) {
          coreAnswer = variants[(prevCount - 1) % variants.length];
        }
      }

      const empathyPrefix = this._buildAffectivePrefix(tone, prediction.intent, lang, firstName);
      const contextNote = this.buildPersonalizedContextNote(prediction.intent, lang, appData);
      const followUpHint = !isRepeatOrFollowUp && meta?.followUpsEn?.length
        ? (lang === 'bm'
          ? `\n\n💬 *Taip **"tips lain"** jika anda mahu strategi tambahan mengenai topik ini.*`
          : `\n\n💬 *Reply **"more tips"** anytime if you'd like deeper strategies on this topic.*`)
        : '';

      return {
        text: `${empathyPrefix}${coreAnswer}${contextNote}${followUpHint}`,
        intent: prediction.intent,
        category: lang === 'bm' ? (meta?.labelBm || faq.category) : (meta?.labelEn || faq.category),
        confidence: prediction.confidence,
        isFollowUp: isRepeatOrFollowUp,
        topCandidates: prediction.topCandidates,
        lang
      };
    }

    // 4. Calibrated Fallback with Top-3 Candidate Suggestions
    const topSuggestions = (prediction.topCandidates || [])
      .filter(c => c.faqIndex !== null && WELLNESS_FAQ[c.faqIndex])
      .slice(0, 3)
      .map(c => WELLNESS_FAQ[c.faqIndex].category);

    const suggestionLineEn = topSuggestions.length > 0
      ? `\n\n💡 *Closest topics I detected:* **${topSuggestions.join('**, **')}**.`
      : '';
    const suggestionLineBm = topSuggestions.length > 0
      ? `\n\n💡 *Topik terdekat yang dikesan:* **${topSuggestions.join('**, **')}**.`
      : '';

    const fallbackText = lang === 'bm'
      ? `Terima kasih atas soalan anda, **${firstName}**! Untuk membantu anda dengan lebih tepat, cuba nyatakan fokus utama anda atau mulakan langkah seimbang ini:\n\n1. **Fokus Akademik**: Susun tugasan dalam *Matriks Eisenhower*, semak *DIY Timetable*, dan jalankan blok fokus 25 minit di *Pomodoro & Music*.\n2. **Kesejahteraan Diri**: Jaga sasaran 2.0L air, tidur 7–8 jam, serta guna *Jurnal Kesyukuran* atau *Nafas 4-7-8*.\n3. **Ganjaran & Komuniti**: Kumpul *UPSI Coins* melalui *Quests* dan berhubung di *Pangkat & Sosial*.${suggestionLineBm}`
      : `Thanks for asking, **${firstName}**! To give you the sharpest guidance, let me know which area you want to zoom into, or start with this balanced game plan:\n\n1. **Academic Clarity**: Prioritize deadlines in the *Eisenhower Matrix*, check your *DIY Timetable*, and run a 25-minute *Pomodoro* sprint.\n2. **Mind & Body Fuel**: Hit 2.0L+ hydration, protect 7–8 hours of sleep, and try *4-7-8 Breathwork* or *Mood Tracking*.\n3. **Rewards & Peers**: Claim *UPSI Coins* from *Quests* and connect with coursemates in *Ranks & Social*.${suggestionLineEn}`;

    return {
      text: fallbackText,
      intent: prediction.intent,
      category: lang === 'bm' ? 'Sokongan Umum' : 'General Coaching',
      confidence: prediction.confidence,
      topCandidates: prediction.topCandidates,
      lang
    };
  }
}

export const mlCoachModel = new BuiltInWellnessMLModel();
