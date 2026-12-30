/**
 * UPSIConnect+ Bring-Your-Own-Key (BYOK) Cloud AI Client for Dr. Budi
 *
 * Supports:
 * - Built-In Hybrid Neural-Bayes ML Model (Default — 100% On-Device, Offline, Zero API Key)
 * - Google Gemini Interactions API (v1beta/interactions with gemini-3.8-flash, gemini-3.5-flash-lite, gemini-4-argon)
 * - OpenAI Chat Completions API (gpt-4o-mini, gpt-4o, o4-mini)
 * - Anthropic Messages API (claude-3-5-haiku-latest, claude-3-7-sonnet-latest)
 * - OpenRouter / Groq / Custom OpenAI-Compatible Endpoints
 *
 * Security & Privacy:
 * - API keys are stored strictly in browser localStorage (never synced to /api/social or JSON backups).
 */

import { calculateRankInfo } from '../data/initialData.js';
import { detectMessageLanguage } from './mlChatbotEngine.js';

const STORAGE_PREFIX = 'UPSICONNECT_CHATBOT_API_CFG_V1_';

export const CLOUD_PROVIDERS = {
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    shortLabel: 'Gemini',
    keyPlaceholder: 'AIzaSy...',
    keyPortalUrl: 'https://aistudio.google.com/apikey',
    keyPortalLabel: 'Google AI Studio',
    defaultModel: 'gemini-3.8-flash',
    models: [
      { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Recommended — Fast & Balanced)' },
      { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Fastest & Lowest Cost)' },
      { id: 'gemini-4-argon', label: 'Gemini 4 Argon (Most Powerful Reasoning)' }
    ]
  },
  openai: {
    id: 'openai',
    name: 'OpenAI (ChatGPT)',
    shortLabel: 'OpenAI',
    keyPlaceholder: 'sk-proj-...',
    keyPortalUrl: 'https://platform.openai.com/api-keys',
    keyPortalLabel: 'OpenAI Platform',
    defaultModel: 'gpt-4o-mini',
    models: [
      { id: 'gpt-4o-mini', label: 'GPT-4o mini (Recommended — Fast)' },
      { id: 'gpt-4o', label: 'GPT-4o (Flagship)' },
      { id: 'o4-mini', label: 'o4-mini (Reasoning)' }
    ]
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    shortLabel: 'Claude',
    keyPlaceholder: 'sk-ant-...',
    keyPortalUrl: 'https://console.anthropic.com/settings/keys',
    keyPortalLabel: 'Anthropic Console',
    defaultModel: 'claude-3-5-haiku-latest',
    models: [
      { id: 'claude-3-5-haiku-latest', label: 'Claude 3.5 Haiku (Recommended — Fast)' },
      { id: 'claude-3-7-sonnet-latest', label: 'Claude 3.7 Sonnet (Extended Reasoning)' }
    ]
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter / Groq (Compatible)',
    shortLabel: 'OpenRouter/Groq',
    keyPlaceholder: 'sk-or-v1-... or gsk_...',
    keyPortalUrl: 'https://openrouter.ai/keys',
    keyPortalLabel: 'OpenRouter / Groq',
    defaultModel: 'openai/gpt-4o-mini',
    defaultEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
    models: [
      { id: 'openai/gpt-4o-mini', label: 'OpenRouter: GPT-4o mini' },
      { id: 'meta-llama/llama-3.3-70b-instruct', label: 'OpenRouter: Llama 3.3 70B' },
      { id: 'llama-3.3-70b-versatile', label: 'Groq: Llama 3.3 70B Versatile' }
    ]
  }
};

const DEFAULT_API_CONFIG = {
  mode: 'builtin', // 'builtin' | 'cloud'
  provider: 'gemini',
  model: 'gemini-3.8-flash',
  apiKey: '',
  customEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
  autoFallbackToML: true
};

// Session-level stateful Gemini Interaction ID (reset on Clear Chat or model/key change)
let lastGeminiInteractionId = null;

function getStorageKey(userScope = 'default') {
  const cleanScope = String(userScope || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${STORAGE_PREFIX}${cleanScope}`;
}

export function resolveUserApiScope(stateObj) {
  if (!stateObj || !stateObj.currentUser) return 'default';
  if (typeof stateObj.isGuest === 'function' && stateObj.isGuest()) return 'guest';
  return stateObj.currentUser.id || 'default';
}

export function resetCloudConversationSession() {
  lastGeminiInteractionId = null;
}

export function normalizeGeminiModelName(modelId) {
  const clean = String(modelId || '').trim() || 'gemini-3.8-flash';
  if (/^gemini-(1\.5|2\.0|2\.5)/i.test(clean)) {
    return { model: 'gemini-3.8-flash', substitutedFrom: clean };
  }
  return { model: clean, substitutedFrom: null };
}

export function detectProviderFromApiKey(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) return null;
  if (key.startsWith('AIza')) {
    return { provider: 'gemini', model: 'gemini-3.8-flash' };
  }
  if (key.startsWith('sk-ant-')) {
    return { provider: 'anthropic', model: 'claude-3-5-haiku-latest' };
  }
  if (key.startsWith('gsk_')) {
    return {
      provider: 'openrouter',
      model: 'llama-3.3-70b-versatile',
      customEndpoint: 'https://api.groq.com/openai/v1/chat/completions'
    };
  }
  if (key.startsWith('sk-or-')) {
    return {
      provider: 'openrouter',
      model: 'openai/gpt-4o-mini',
      customEndpoint: 'https://openrouter.ai/api/v1/chat/completions'
    };
  }
  if (key.startsWith('sk-')) {
    return { provider: 'openai', model: 'gpt-4o-mini' };
  }
  return null;
}

export function maskApiKey(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) return '';
  if (key.length <= 10) return `${key.slice(0, 3)}••••${key.slice(-2)}`;
  return `${key.slice(0, 6)}••••••••${key.slice(-4)}`;
}

export function getChatbotApiConfig(userScope = 'default') {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(getStorageKey(userScope));
      if (raw) {
        const parsed = JSON.parse(raw);
        const provider = CLOUD_PROVIDERS[parsed.provider] ? parsed.provider : 'gemini';
        const fallbackModel = CLOUD_PROVIDERS[provider].defaultModel;
        let model = String(parsed.model || fallbackModel).trim();
        if (provider === 'gemini') {
          model = normalizeGeminiModelName(model).model;
        }
        return {
          ...DEFAULT_API_CONFIG,
          ...parsed,
          provider,
          model
        };
      }
    }
  } catch (e) {}
  return { ...DEFAULT_API_CONFIG };
}

export function saveChatbotApiConfig(updates, userScope = 'default') {
  const current = getChatbotApiConfig(userScope);
  const nextProvider = updates.provider && CLOUD_PROVIDERS[updates.provider]
    ? updates.provider
    : current.provider;

  let nextModel = updates.model !== undefined
    ? String(updates.model).trim()
    : (updates.provider && updates.provider !== current.provider
      ? CLOUD_PROVIDERS[nextProvider].defaultModel
      : current.model);

  let substitutedFrom = null;
  if (nextProvider === 'gemini') {
    const norm = normalizeGeminiModelName(nextModel);
    nextModel = norm.model;
    substitutedFrom = norm.substitutedFrom;
  }

  const merged = {
    ...current,
    ...updates,
    provider: nextProvider,
    model: nextModel || CLOUD_PROVIDERS[nextProvider].defaultModel,
    apiKey: updates.apiKey !== undefined ? String(updates.apiKey).trim() : current.apiKey
  };

  if (
    merged.provider !== current.provider ||
    merged.model !== current.model ||
    merged.apiKey !== current.apiKey
  ) {
    resetCloudConversationSession();
  }

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(getStorageKey(userScope), JSON.stringify(merged));
    }
  } catch (e) {}

  return { config: merged, substitutedFrom };
}

export function clearChatbotApiKey(userScope = 'default') {
  resetCloudConversationSession();
  const cleared = { ...DEFAULT_API_CONFIG, mode: 'builtin', apiKey: '' };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(getStorageKey(userScope));
    }
  } catch (e) {}
  return cleared;
}

export function isCloudApiActive(userScope = 'default') {
  const cfg = getChatbotApiConfig(userScope);
  return cfg.mode === 'cloud' && Boolean(cfg.apiKey && cfg.apiKey.trim().length > 0);
}

/**
 * Builds Dr. Budi's UPSI-grounded system instruction enriched with live student state.
 */
export function buildDrBudiSystemInstruction(targetLang = 'en', appData = null) {
  const profile = appData?.profile || {};
  const todayLogs = appData?.todayLogs || {};
  const tasks = Array.isArray(appData?.tasks) ? appData.tasks : [];
  const timetable = Array.isArray(appData?.timetable) ? appData.timetable : [];
  const firstName = (profile.name || 'Scholar').split(' ')[0];
  const rank = calculateRankInfo(profile.level || 1, profile.fitnessLevel || 1);

  const urgentTasks = tasks
    .filter(t => !t.completed && t.quadrant === 'do_first')
    .slice(0, 3)
    .map(t => t.title);

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = dayNames[new Date().getDay()];
  const todaysClasses = timetable
    .filter(c => String(c.day || '').toLowerCase() === todayName.toLowerCase())
    .slice(0, 3)
    .map(c => `${c.code || c.name} (${c.timeStart || ''} @ ${c.venue || 'UPSI'})`);

  const waterMl = todayLogs.waterIntake ?? todayLogs.waterMl ?? 0;
  const waterGoal = profile.dailyWaterGoal || 2000;
  const sleepHrs = todayLogs.sleepHours || 0;
  const studyMins = todayLogs.studyMinutes || 0;
  const pomoCount = todayLogs.pomodoroSessions || 0;
  const mood = todayLogs.mood || 'calm';

  const langDirective = targetLang === 'bm'
    ? 'Respond naturally in warm, clear Bahasa Melayu (unless the student explicitly asks you to switch to English).'
    : 'Respond naturally in warm, clear English (unless the student writes in Bahasa Melayu or Manglish, in which case mirror their preferred language).';

  return [
    `You are Dr. Budi, the warm, evidence-based AI Student Wellness & Academic Success Coach inside UPSIConnect+ for Universiti Pendidikan Sultan Idris (UPSI, Tanjung Malim & Proton City, Perak, Malaysia).`,
    langDirective,
    `Campus & App Context: UPSI has two main campuses—Kampus Sultan Azlan Shah (KSAS, Proton City) and Kampus Sultan Abdul Jalil Shah (KSAJ, Tanjong Malim)—plus residential colleges (KUO, KHAR, KAZ, KAB, Taman Bahtera), MyGuru LMS, UniSIS portal, Unit Kaunseling UPSI (Bangunan Bitarasiswa, KSAJ), and Pusat Kesihatan Universiti (PKU).`,
    `UPSIConnect+ Modules you can recommend: Pomodoro & Music (with break minigames), Eisenhower Matrix, DIY Timetable (supports UniSIS PDF upload), Mental & Health (Mood tracker, Gratitude Journal, 4-7-8 Breathwork, Hydration, Sleep, Fitness tracking), Quests & Missions, Ranks & Social, UPSI Shop (UPSI Coins), and Academic Calendar.`,
    `Live Student Snapshot for ${firstName}: Rank=${rank.title} (Student Lv.${profile.level || 1}, Fitness Lv.${profile.fitnessLevel || 1}), Streak=${profile.streak || 1} day(s), Coins=${profile.coins ?? 0}, Faculty=${profile.faculty || 'UPSI'}, College=${profile.college || 'UPSI'}, Today's Water=${waterMl}/${waterGoal}ml, Sleep=${sleepHrs}h, Study=${studyMins}m (${pomoCount} Pomodoros), Mood=${mood}, Urgent Do-First Tasks=[${urgentTasks.join('; ') || 'None'}], Today's Classes (${todayName})=[${todaysClasses.join('; ') || 'None scheduled'}].`,
    `Safety & Coaching Style: Keep responses concise, structured with short bullet points and bold highlights, empathetic, and actionable. You are not a clinical therapist; if the user expresses self-harm, suicide, or severe crisis, immediately prioritize safety and provide Talian HEAL 15555, Talian Kasih 15999, Befrienders KL (03-7627 2929), and UPSI Counseling Unit (Bitarasiswa KSAJ) / PKU.`
  ].join('\n');
}

function extractGeminiInteractionText(data) {
  if (!data) return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data.steps)) {
    const trailingParts = [];
    for (let i = data.steps.length - 1; i >= 0; i--) {
      const step = data.steps[i];
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        const stepTexts = step.content
          .filter(part => part?.type === 'text' && typeof part.text === 'string')
          .map(part => part.text);
        if (stepTexts.length > 0) {
          trailingParts.unshift(stepTexts.join(''));
        }
      } else if (trailingParts.length > 0) {
        break;
      }
    }
    if (trailingParts.length > 0) return trailingParts.join('\n').trim();
  }
  return '';
}

function formatRecentTurnsForStatelessPrompt(chatHistory = [], latestUserText = '') {
  const recent = (chatHistory || [])
    .filter(m => m && m.id !== 'welcome_msg' && (m.sender === 'user' || m.sender === 'bot') && m.text)
    .slice(-8);

  if (recent.length <= 1) return latestUserText;
  const transcript = recent
    .slice(0, -1)
    .map(m => `${m.sender === 'user' ? 'Student' : 'Dr. Budi'}: ${String(m.text).slice(0, 500)}`)
    .join('\n');
  return `Recent conversation context:\n${transcript}\n\nStudent's current message:\n${latestUserText}`;
}

async function callGeminiInteractions({ apiKey, model, systemInstruction, userText, chatHistory, useStateful = true }) {
  const { model: safeModel, substitutedFrom } = normalizeGeminiModelName(model);
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';

  const buildPayload = (includePrevId) => {
    const body = {
      model: safeModel,
      system_instruction: systemInstruction,
      input: includePrevId && lastGeminiInteractionId
        ? userText
        : formatRecentTurnsForStatelessPrompt(chatHistory, userText),
      generation_config: {
        thinking_level: 'low'
      }
    };
    if (includePrevId && lastGeminiInteractionId) {
      body.previous_interaction_id = lastGeminiInteractionId;
    }
    return body;
  };

  let response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
      'Api-Revision': '2026-05-20'
    },
    body: JSON.stringify(buildPayload(useStateful))
  });

  // If previous_interaction_id expired or belonged to another key/model, retry once statelessly
  if (!response.ok && useStateful && lastGeminiInteractionId && (response.status === 400 || response.status === 404)) {
    lastGeminiInteractionId = null;
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
        'Api-Revision': '2026-05-20'
      },
      body: JSON.stringify(buildPayload(false))
    });
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg = data?.error?.message || data?.message || `Gemini API HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  if (useStateful && data?.id) {
    lastGeminiInteractionId = data.id;
  }

  const text = extractGeminiInteractionText(data);
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  return {
    text,
    modelUsed: safeModel,
    substitutedFrom,
    providerLabel: `Gemini (${safeModel})`
  };
}

async function callOpenAICompatible({ apiKey, model, endpointUrl, systemInstruction, userText, chatHistory, providerShortLabel }) {
  const url = String(endpointUrl || 'https://api.openai.com/v1/chat/completions').trim();
  const historyMessages = (chatHistory || [])
    .filter(m => m && m.id !== 'welcome_msg' && (m.sender === 'user' || m.sender === 'bot') && m.text)
    .slice(-8)
    .map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: String(m.text).slice(0, 1200)
    }));

  if (historyMessages.length === 0 || historyMessages[historyMessages.length - 1].role !== 'user') {
    historyMessages.push({ role: 'user', content: userText });
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemInstruction },
        ...historyMessages
      ]
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg = data?.error?.message || data?.message || `${providerShortLabel} HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error(`${providerShortLabel} returned an empty message.`);
  }

  return {
    text,
    modelUsed: model,
    substitutedFrom: null,
    providerLabel: `${providerShortLabel} (${model})`
  };
}

async function callAnthropicMessages({ apiKey, model, systemInstruction, userText, chatHistory }) {
  const historyMessages = (chatHistory || [])
    .filter(m => m && m.id !== 'welcome_msg' && (m.sender === 'user' || m.sender === 'bot') && m.text)
    .slice(-8)
    .map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: String(m.text).slice(0, 1200)
    }));

  // Anthropic requires alternating user/assistant messages starting with 'user'
  const sanitized = [];
  for (const msg of historyMessages) {
    if (sanitized.length === 0 && msg.role !== 'user') continue;
    if (sanitized.length > 0 && sanitized[sanitized.length - 1].role === msg.role) {
      sanitized[sanitized.length - 1].content += `\n${msg.content}`;
    } else {
      sanitized.push({ ...msg });
    }
  }
  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
    sanitized.push({ role: 'user', content: userText });
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model,
      max_tokens: 900,
      system: systemInstruction,
      messages: sanitized
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg = data?.error?.message || data?.message || `Anthropic HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  const text = (data?.content || [])
    .filter(block => block?.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n')
    .trim();

  if (!text) {
    throw new Error('Anthropic returned an empty response.');
  }

  return {
    text,
    modelUsed: model,
    substitutedFrom: null,
    providerLabel: `Claude (${model})`
  };
}

/**
 * Verifies an API key & provider setup with a lightweight connectivity ping.
 */
export async function testChatbotApiConnection(candidateConfig) {
  const provider = CLOUD_PROVIDERS[candidateConfig?.provider] ? candidateConfig.provider : 'gemini';
  const apiKey = String(candidateConfig?.apiKey || '').trim();
  const rawModel = String(candidateConfig?.model || CLOUD_PROVIDERS[provider].defaultModel).trim();
  const customEndpoint = String(candidateConfig?.customEndpoint || CLOUD_PROVIDERS.openrouter.defaultEndpoint).trim();

  if (!apiKey) {
    throw new Error('Please enter an API key first.');
  }

  const testSys = 'You are Dr. Budi, UPSI AI Wellness Coach. Reply in 1 short friendly sentence confirming the API connection works.';
  const testPrompt = 'Verify connection.';

  if (provider === 'gemini') {
    return await callGeminiInteractions({
      apiKey,
      model: rawModel,
      systemInstruction: testSys,
      userText: testPrompt,
      chatHistory: [],
      useStateful: false
    });
  }
  if (provider === 'openai') {
    return await callOpenAICompatible({
      apiKey,
      model: rawModel,
      endpointUrl: 'https://api.openai.com/v1/chat/completions',
      systemInstruction: testSys,
      userText: testPrompt,
      chatHistory: [],
      providerShortLabel: 'OpenAI'
    });
  }
  if (provider === 'anthropic') {
    return await callAnthropicMessages({
      apiKey,
      model: rawModel,
      systemInstruction: testSys,
      userText: testPrompt,
      chatHistory: []
    });
  }
  return await callOpenAICompatible({
    apiKey,
    model: rawModel,
    endpointUrl: customEndpoint,
    systemInstruction: testSys,
    userText: testPrompt,
    chatHistory: [],
    providerShortLabel: apiKey.startsWith('gsk_') ? 'Groq' : 'OpenRouter'
  });
}

/**
 * Generates a live Cloud LLM response for Dr. Budi using the user's configured API key.
 */
export async function generateCloudChatbotReply({
  userText,
  preferredLang = 'en',
  appData = null,
  chatHistory = [],
  userScope = 'default'
}) {
  const cfg = getChatbotApiConfig(userScope);
  const apiKey = String(cfg.apiKey || '').trim();
  if (!apiKey) {
    throw new Error('No API key configured.');
  }

  const detectedLang = detectMessageLanguage(userText, preferredLang);
  const systemInstruction = buildDrBudiSystemInstruction(detectedLang, appData);
  const provider = cfg.provider;
  const model = cfg.model || CLOUD_PROVIDERS[provider]?.defaultModel || 'gemini-3.8-flash';

  if (provider === 'gemini') {
    const res = await callGeminiInteractions({
      apiKey,
      model,
      systemInstruction,
      userText,
      chatHistory,
      useStateful: true
    });
    return { ...res, lang: detectedLang };
  }

  if (provider === 'openai') {
    const res = await callOpenAICompatible({
      apiKey,
      model,
      endpointUrl: 'https://api.openai.com/v1/chat/completions',
      systemInstruction,
      userText,
      chatHistory,
      providerShortLabel: 'OpenAI'
    });
    return { ...res, lang: detectedLang };
  }

  if (provider === 'anthropic') {
    const res = await callAnthropicMessages({
      apiKey,
      model,
      systemInstruction,
      userText,
      chatHistory
    });
    return { ...res, lang: detectedLang };
  }

  const endpointUrl = cfg.customEndpoint ||
    (apiKey.startsWith('gsk_')
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : 'https://openrouter.ai/api/v1/chat/completions');

  const res = await callOpenAICompatible({
    apiKey,
    model,
    endpointUrl,
    systemInstruction,
    userText,
    chatHistory,
    providerShortLabel: apiKey.startsWith('gsk_') ? 'Groq' : 'OpenRouter'
  });
  return { ...res, lang: detectedLang };
}
