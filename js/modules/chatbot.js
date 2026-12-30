/**
 * UPSIConnect+ AI Well-Being & Academic Assistant (Dr. Budi Coach)
 * Features:
 * - Bilingual support: Full English (EN) & Bahasa Melayu (BM) interface + auto language detection
 * - Default Engine: 100% On-Device Offline Coaching Engine (EN, BM & Manglish)
 * - Optional Bring-Your-Own-Key (BYOK): Users can enter their own Google Gemini, OpenAI, Claude, or OpenRouter/Groq API key
 * - 25 rich fixed-response categories with personalized live student state insights & automatic offline fallback
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { getLang } from '../data/i18n.js';
import { WELLNESS_FAQ } from '../data/initialData.js';
import { mlCoachModel } from './mlChatbotEngine.js';
import {
  CLOUD_PROVIDERS,
  resolveUserApiScope,
  getChatbotApiConfig,
  saveChatbotApiConfig,
  clearChatbotApiKey,
  maskApiKey,
  detectProviderFromApiKey,
  isCloudApiActive,
  resetCloudConversationSession,
  testChatbotApiConnection,
  generateCloudChatbotReply
} from './cloudChatbotClient.js';

let preferredChatLang = null; // 'en' | 'bm'
let chatHistory = [];
let isApiPanelOpen = false;
let isApiKeyVisible = false;
let isTestingApiKey = false;
let isGeneratingCloudReply = false;
let apiDraftState = null; // temporary unsaved edits in API panel
let apiPanelNotice = null; // { type: 'success' | 'error' | 'info', text }

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getActiveChatLang() {
  if (preferredChatLang) return preferredChatLang;
  return getLang() === 'ms' ? 'bm' : 'en';
}

function getWelcomeMessage(lang) {
  const faqCount = WELLNESS_FAQ.length;
  const userScope = resolveUserApiScope(state);
  const cloudOn = isCloudApiActive(userScope);
  const cfg = getChatbotApiConfig(userScope);
  const providerMeta = CLOUD_PROVIDERS[cfg.provider] || CLOUD_PROVIDERS.gemini;

  if (lang === 'bm') {
    const modeNote = cloudOn
      ? ` *(disambungkan melalui kunci API ${providerMeta.shortLabel} peribadi anda)*`
      : ` *(atau sambungkan kunci API anda sendiri pada bila-bila masa melalui butang **🔑 API Key** di atas)*`;
    return {
      id: 'welcome_msg',
      sender: 'bot',
      text: `Hai! Saya **Dr. Budi**, Jurulatih Kesejahteraan & Kejayaan Akademik UPSI anda${modeNote}. 🌿\n\nAnda boleh berbual dengan saya dalam **Bahasa Melayu**, **Bahasa Inggeris**, atau **bahasa santai kampus**! Pilih mana-mana daripada **${faqCount} topik pantas** di bawah, atau taip soalan anda mengenai stres akademik, senarai semak tugasan, jadual kuliah PDF, MyGuru, UPSI Coins, pangkat pelajar, atau jadual tidur.`,
      time: 'Baru sahaja',
      meta: cloudOn
        ? `🔑 ${providerMeta.shortLabel} • Kunci API Aktif`
        : '🌿 Sedia Luar Talian & Dalam Talian • EN / BM / Santai'
    };
  }

  const modeNoteEn = cloudOn
    ? ` *(connected via your personal ${providerMeta.shortLabel} API key)*`
    : ` *(or connect your own personal API key anytime via **🔑 API Key** above)*`;

  return {
    id: 'welcome_msg',
    sender: 'bot',
    text: `Hello! I'm **Dr. Budi**, your UPSI Student Wellness & Academic Coach${modeNoteEn}. 🌿\n\nYou can chat with me in **English**, **Bahasa Melayu**, or **Manglish**! Tap any of the **${faqCount} quick-response topics** below, or ask me directly about managing academic stress, assignment checklists, DIY Timetable PDFs, MyGuru, UPSI Coins, Student Ranks, or sleep hygiene.`,
    time: 'Just now',
    meta: cloudOn
      ? `🔑 ${providerMeta.shortLabel} • API Key Active`
      : '🌿 Ready Offline & Online • EN / BM / Manglish'
  };
}

function ensureInitialGreeting() {
  const lang = getActiveChatLang();
  if (chatHistory.length === 0) {
    chatHistory.push(getWelcomeMessage(lang));
  } else if (chatHistory.length === 1 && chatHistory[0].id === 'welcome_msg') {
    chatHistory[0] = getWelcomeMessage(lang);
  }
}

function getEffectiveApiDraft() {
  const userScope = resolveUserApiScope(state);
  const saved = getChatbotApiConfig(userScope);
  if (!apiDraftState) {
    apiDraftState = { ...saved };
  }
  return { saved, draft: apiDraftState, userScope };
}

function renderApiConfigPanel(isBm) {
  if (!isApiPanelOpen) return '';
  const { saved, draft } = getEffectiveApiDraft();
  const providerMeta = CLOUD_PROVIDERS[draft.provider] || CLOUD_PROVIDERS.gemini;
  const hasSavedKey = Boolean(saved.apiKey && saved.apiKey.trim());
  const isCloudSelected = draft.mode === 'cloud';
  const presetIds = providerMeta.models.map(m => m.id);
  const isCustomModel = draft.model && !presetIds.includes(draft.model);

  return `
    <div class="bg-slate-900 dark:bg-slate-950 text-slate-100 border-b border-slate-800 p-4 sm:p-5 space-y-4 text-xs">
      <!-- Top Header & Privacy Guarantee -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-base">🔑</span>
            <h4 class="font-black text-xs sm:text-sm text-white">
              ${isBm ? 'Tetapan Kunci API Sendiri (BYOK)' : 'Bring Your Own API Key (BYOK)'}
            </h4>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${
              saved.mode === 'cloud' && hasSavedKey
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }">
              ${saved.mode === 'cloud' && hasSavedKey
                ? (isBm ? `☁️ Kunci API Aktif (${maskApiKey(saved.apiKey)})` : `☁️ API Key Active (${maskApiKey(saved.apiKey)})`)
                : (isBm ? '🌿 Mod Terbina Aktif' : '🌿 Built-In Mode Active')}
            </span>
          </div>
          <p class="text-[11px] text-slate-400 mt-0.5">
            🔒 ${isBm
              ? 'Kunci API anda disimpan secara peribadi dalam pelayar peranti ini sahaja—tidak pernah dimuat naik ke pelayan UPSIConnect+ atau fail eksport.'
              : 'Your API key stays strictly in this browser’s local storage—never sent to UPSIConnect+ servers or included in backup exports.'}
          </p>
        </div>
        <a
          href="${escapeHtml(providerMeta.keyPortalUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-black text-[11px] whitespace-nowrap transition self-start sm:self-auto"
        >
          🔗 ${isBm ? `Dapatkan Kunci ${providerMeta.shortLabel} ↗` : `Get ${providerMeta.shortLabel} API Key ↗`}
        </a>
      </div>

      <!-- Mode Switcher: Built-In Offline Coach vs Custom Cloud API Key -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          id="btn-api-mode-builtin"
          class="p-3 rounded-2xl border text-left transition flex items-start gap-2.5 ${
            !isCloudSelected
              ? 'bg-emerald-500/15 border-emerald-400 text-white'
              : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
          }"
        >
          <span class="text-lg">🌿</span>
          <div>
            <div class="font-black text-xs">${isBm ? 'Jurulatih Terbina (Percuma & Luar Talian)' : 'Built-In Coach (Free & Offline)'}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">${isBm ? 'Respons pantas, tiada kunci API atau internet diperlukan.' : 'Instant replies, zero API key or internet required.'}</div>
          </div>
        </button>

        <button
          type="button"
          id="btn-api-mode-cloud"
          class="p-3 rounded-2xl border text-left transition flex items-start gap-2.5 ${
            isCloudSelected
              ? 'bg-cyan-500/15 border-cyan-400 text-white'
              : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
          }"
        >
          <span class="text-lg">☁️</span>
          <div>
            <div class="font-black text-xs">${isBm ? 'Guna Kunci API Sendiri' : 'Use My Own API Key'}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">${isBm ? 'Sambungkan Gemini, OpenAI, Claude, atau OpenRouter/Groq.' : 'Connect Google Gemini, OpenAI, Claude, or OpenRouter/Groq.'}</div>
          </div>
        </button>
      </div>

      ${apiPanelNotice ? `
        <div class="px-3 py-2 rounded-xl border text-[11px] font-bold ${
          apiPanelNotice.type === 'success'
            ? 'bg-emerald-950/70 border-emerald-600/60 text-emerald-200'
            : apiPanelNotice.type === 'error'
              ? 'bg-rose-950/70 border-rose-600/60 text-rose-200'
              : 'bg-sky-950/70 border-sky-600/60 text-sky-200'
        }">
          ${escapeHtml(apiPanelNotice.text)}
        </div>
      ` : ''}

      <!-- Provider, Endpoint Option & Secret Key Inputs -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="space-y-1">
          <label for="api-provider-select" class="block text-[10px] font-black uppercase tracking-wider text-slate-400">
            ${isBm ? 'Penyedia AI (Provider)' : 'API Provider'}
          </label>
          <select
            id="api-provider-select"
            class="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold outline-none focus:border-cyan-400"
          >
            ${Object.values(CLOUD_PROVIDERS).map(p => `
              <option value="${escapeHtml(p.id)}" ${draft.provider === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>
            `).join('')}
          </select>
        </div>

        <div class="space-y-1">
          <label for="api-model-select" class="block text-[10px] font-black uppercase tracking-wider text-slate-400">
            ${isBm ? 'Pilihan Penyedia' : 'Provider Tier'}
          </label>
          <select
            id="api-model-select"
            class="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold outline-none focus:border-cyan-400"
          >
            ${providerMeta.models.map(m => `
              <option value="${escapeHtml(m.id)}" ${draft.model === m.id ? 'selected' : ''}>${escapeHtml(m.label)}</option>
            `).join('')}
            ${isCustomModel ? `
              <option value="${escapeHtml(draft.model)}" selected>${escapeHtml(draft.model)} (Custom)</option>
            ` : ''}
          </select>
        </div>
      </div>

      ${draft.provider === 'openrouter' ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="space-y-1">
            <label for="api-custom-endpoint" class="block text-[10px] font-black uppercase tracking-wider text-slate-400">
              ${isBm ? 'URL Endpoint (OpenRouter / Groq)' : 'Compatible Endpoint URL'}
            </label>
            <input
              type="url"
              id="api-custom-endpoint"
              value="${escapeHtml(draft.customEndpoint || CLOUD_PROVIDERS.openrouter.defaultEndpoint)}"
              placeholder="https://openrouter.ai/api/v1/chat/completions"
              class="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono outline-none focus:border-cyan-400"
            />
          </div>
          <div class="space-y-1">
            <label for="api-custom-model" class="block text-[10px] font-black uppercase tracking-wider text-slate-400">
              ${isBm ? 'ID Tersuai (Pilihan)' : 'Custom ID (Optional)'}
            </label>
            <input
              type="text"
              id="api-custom-model"
              value="${escapeHtml(draft.model || '')}"
              placeholder="openai/gpt-4o-mini or llama-3.3-70b-versatile"
              class="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      ` : ''}

      <!-- Secret API Key Field -->
      <div class="space-y-1.5">
        <label for="api-key-input" class="block text-[10px] font-black uppercase tracking-wider text-slate-400">
          ${isBm ? `Kunci API ${providerMeta.shortLabel} Anda (Auto-Kesan Penyedia Apabila Ditampal)` : `Your ${providerMeta.shortLabel} API Key (Auto-Detects Provider on Paste)`}
        </label>
        <div class="flex gap-2">
          <input
            type="${isApiKeyVisible ? 'text' : 'password'}"
            id="api-key-input"
            autocomplete="off"
            spellcheck="false"
            value="${escapeHtml(draft.apiKey || '')}"
            placeholder="${escapeHtml(providerMeta.keyPlaceholder)}"
            class="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            id="btn-toggle-key-visibility"
            class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition"
            title="${isBm ? 'Papar / Sembunyi Kunci API' : 'Show / Hide API Key'}"
          >
            ${isApiKeyVisible ? '🙈' : '👁️'}
          </button>
        </div>
      </div>

      <!-- Fallback Checkbox & Action Buttons -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <label class="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-300 font-semibold">
          <input
            type="checkbox"
            id="api-fallback-checkbox"
            ${draft.autoFallbackToML !== false ? 'checked' : ''}
            class="rounded accent-emerald-500 w-3.5 h-3.5"
          />
          <span>${isBm ? 'Sandaran automatik ke Jurulatih Terbina jika luar talian / had kuota' : 'Auto-fallback to Built-In Coach if offline or quota exceeded'}</span>
        </label>

        <div class="flex flex-wrap items-center gap-2">
          ${hasSavedKey ? `
            <button
              type="button"
              id="btn-api-remove"
              class="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-black text-xs transition"
            >
              🗑️ ${isBm ? 'Padam Kunci' : 'Remove Key'}
            </button>
          ` : ''}
          <button
            type="button"
            id="btn-api-test"
            ${isTestingApiKey ? 'disabled' : ''}
            class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 font-black text-xs transition ${isTestingApiKey ? 'opacity-60 cursor-wait' : ''}"
          >
            ${isTestingApiKey ? (isBm ? '⏳ Menguji...' : '⏳ Testing...') : (isBm ? '🧪 Uji Kunci' : '🧪 Test Key')}
          </button>
          <button
            type="button"
            id="btn-api-save"
            class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:opacity-95 text-slate-950 font-black text-xs shadow-md transition"
          >
            💾 ${isBm ? 'Simpan Tetapan' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderChatbot(container) {
  const lang = getActiveChatLang();
  ensureInitialGreeting();

  const isBm = lang === 'bm';
  const faqCount = WELLNESS_FAQ.length;
  const userScope = resolveUserApiScope(state);
  const savedCfg = getChatbotApiConfig(userScope);
  const cloudActive = isCloudApiActive(userScope);
  const activeProviderMeta = CLOUD_PROVIDERS[savedCfg.provider] || CLOUD_PROVIDERS.gemini;

  container.innerHTML = `
    <div class="max-w-4xl mx-auto space-y-5 animate-scaleUp">
      
      <!-- Top Ethical Disclaimer & Emergency Contact Alert (Bilingual) -->
      <div class="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <span class="text-xl">⚠️</span>
        <div class="flex-1 leading-relaxed">
          ${isBm ? `
            <strong>Peringatan Etika & Kesihatan:</strong> Dr. Budi ialah pembantu kesejahteraan kendiri AI dan <u>bukan pengganti kaunseling klinikal profesional</u>.
            Jika anda menghadapi krisis emosi atau kecemasan, sila hubungi <strong>Unit Kaunseling UPSI (Bitarasiswa KSAJ)</strong>, <strong>Pusat Kesihatan Universiti (PKU)</strong>, <strong>Talian HEAL 15555</strong>, atau <strong>Talian Kasih 15999</strong>.
          ` : `
            <strong>Ethics & Wellness Notice:</strong> Dr. Budi is an AI self-care coaching assistant and is <u>not a substitute for professional clinical counseling</u>.
            If you are experiencing a crisis or emergency, please contact the <strong>UPSI Counseling Unit (Bitarasiswa, KSAJ)</strong>, <strong>University Health Centre (PKU)</strong>, <strong>Talian HEAL 15555</strong>, or <strong>Talian Kasih 15999</strong>.
          `}
        </div>
      </div>

      <!-- Main Chat Card -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col min-h-[680px]">
        
        <!-- Chat Header with Language Switcher, API Key Setup & Clear Button -->
        <div class="p-4 sm:p-5 card-gradient text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl border border-white/30 text-white shadow-inner">
              🤖
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-black text-sm sm:text-base">Dr. Budi — UPSI AI Wellness Coach</h3>
                <span class="w-2 h-2 rounded-full ${cloudActive ? 'bg-cyan-300' : 'bg-emerald-400'} animate-pulse"></span>
              </div>
              <p class="text-[11px] text-yellow-200 font-bold">
                ${cloudActive
                  ? `🔑 ${isBm ? `Kunci API ${escapeHtml(activeProviderMeta.shortLabel)} Aktif (${escapeHtml(maskApiKey(savedCfg.apiKey))})` : `${escapeHtml(activeProviderMeta.shortLabel)} API Key Active (${escapeHtml(maskApiKey(savedCfg.apiKey))})`}`
                  : `🌿 ${isBm ? 'Jurulatih Kesejahteraan & Akademik Mahasiswa (EN • BM • Santai)' : 'Student Wellness & Academic Coach (EN • BM • Manglish)'}`}
              </p>
            </div>
          </div>

          <!-- Bilingual Language Toggle, API Key BYOK & Clear Chat -->
          <div class="flex flex-wrap items-center gap-2 self-end sm:self-auto">
            <div class="flex p-1 rounded-xl bg-black/25 border border-white/25" role="group" aria-label="Chatbot language">
              <button id="btn-chat-lang-en" class="px-3 py-1 rounded-lg text-xs font-black transition ${!isBm ? 'bg-white text-slate-900 shadow-sm' : 'text-white/85 hover:text-white'}">
                🇬🇧 English
              </button>
              <button id="btn-chat-lang-bm" class="px-3 py-1 rounded-lg text-xs font-black transition ${isBm ? 'bg-white text-slate-900 shadow-sm' : 'text-white/85 hover:text-white'}">
                🇲🇾 Melayu
              </button>
            </div>
            <button id="btn-toggle-api-panel" class="px-3 py-1.5 rounded-xl border text-xs font-black transition ${
              isApiPanelOpen
                ? 'bg-cyan-300 text-slate-950 border-cyan-200 shadow-sm'
                : cloudActive
                  ? 'bg-cyan-500/30 hover:bg-cyan-500/40 border-cyan-300/60 text-white'
                  : 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
            }" title="${isBm ? 'Masukkan Kunci API Sendiri (Gemini / OpenAI / Claude)' : 'Enter Your Own API Key (Gemini / OpenAI / Claude)'}">
              🔑 ${cloudActive ? (isBm ? 'API Aktif' : 'API Active') : 'API Key'}
            </button>
            <button id="btn-clear-chat" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white transition" title="${isBm ? 'Kosongkan Sembang' : 'Clear Conversation'}">
              🗑️ ${isBm ? 'Reset' : 'Clear'}
            </button>
          </div>
        </div>

        ${renderApiConfigPanel(isBm)}

        <!-- Chat Messages Container -->
        <div id="chat-messages-box" class="flex-1 max-h-[500px] p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
          ${chatHistory.map((msg, idx) => renderChatMessage(msg, idx, isBm)).join('')}
        </div>

        <!-- 25 Bilingual Quick Fixed-Response Topics -->
        <div class="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <div class="flex items-center justify-between text-[10px] font-bold text-slate-400 px-1">
            <span>💡 ${isBm ? `Topik Pantas & Jawapan Terbina (${faqCount} Kategori — Skrol ke Kanan)` : `Quick Fixed-Response Topics (${faqCount} Categories — Scroll Right)`}</span>
            <span>${cloudActive ? (isBm ? '🔑 Kunci API + Konteks Kampus' : '🔑 Personal API + Campus Context') : (isBm ? 'EN, BM & Manglish Aktif' : 'EN, BM & Manglish Ready')}</span>
          </div>
          <div class="horizontal-scrollbar flex gap-2 pb-2">
            ${WELLNESS_FAQ.map((faq, idx) => `
              <button class="quick-faq-btn whitespace-nowrap text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-full hover:bg-red-50 hover:text-red-600 hover:border-red-300 dark:hover:bg-red-950/40 dark:hover:bg-red-300 transition flex items-center gap-1.5 flex-shrink-0 shadow-sm" data-faq-index="${idx}">
                <span>✨</span>
                <span>${escapeHtml(faq.category)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Chat Input Form -->
        <form id="chat-input-form" class="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            id="chat-user-input"
            ${isGeneratingCloudReply ? 'disabled' : ''}
            required
            placeholder="${isBm ? 'Tanya Dr. Budi dalam BM, English atau Manglish (cth: stres assg, jadual pdf, pangkat)...' : 'Ask Dr. Budi in English, Malay or Manglish (e.g., exam recall, checklists, ranks)...'}"
            class="flex-1 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-red-500 outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            id="btn-chat-send"
            ${isGeneratingCloudReply ? 'disabled' : ''}
            class="px-6 py-3 card-gradient text-white font-black text-xs sm:text-sm rounded-2xl shadow-md hover:opacity-90 transition flex items-center gap-1.5 disabled:opacity-60"
          >
            <span>${isGeneratingCloudReply ? (isBm ? 'Menjana...' : 'Thinking...') : (isBm ? 'Hantar' : 'Send')}</span>
            <span>${isGeneratingCloudReply ? '⏳' : '🚀'}</span>
          </button>
        </form>

      </div>

    </div>
  `;

  attachChatbotEvents(container);
  scrollToBottom(container);
}

function renderChatMessage(msg, idx, isBm) {
  const isBot = msg.sender === 'bot';
  const avatar = state.data?.profile?.avatar || '👩‍🎓';

  if (msg.isTyping) {
    return `
      <div class="flex items-start gap-3">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0 bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300">
          🤖
        </div>
        <div class="max-w-[82%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-sm bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-2 font-bold">
          <span class="inline-block w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
          <span>${escapeHtml(msg.text || (isBm ? 'Dr. Budi sedang menjana jawapan...' : 'Dr. Budi is generating a response...'))}</span>
        </div>
      </div>
    `;
  }

  const formattedText = escapeHtml(msg.text || '')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

  const canReinforce = isBot && !msg.isCloud && msg.intent && msg.userQuery && msg.intent !== 'crisis_support';

  return `
    <div class="flex items-start gap-3 ${isBot ? '' : 'flex-row-reverse'}">
      <div class="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0 ${
        isBot ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white'
      }">
        ${isBot ? '🤖' : avatar}
      </div>
      <div class="max-w-[82%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-sm ${
        isBot
          ? 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200'
          : 'card-gradient text-white'
      }">
        <div>${formattedText}</div>
        <div class="flex flex-wrap items-center justify-between gap-2 mt-2 pt-1.5 border-t ${isBot ? 'border-slate-100 dark:border-slate-700/60 text-slate-400' : 'border-white/15 text-white/80'} text-[10px] font-bold">
          <span>${escapeHtml(msg.meta || '')}</span>
          <div class="flex items-center gap-2 ml-auto">
            ${canReinforce ? `
              <button class="btn-chat-helpful px-2 py-0.5 rounded-md ${msg.reinforced ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-700/70 hover:bg-emerald-50 text-slate-600 dark:text-slate-300'} transition" data-msg-idx="${idx}">
                ${msg.reinforced ? (isBm ? '✓ Terima Kasih' : '✓ Helpful') : (isBm ? '👍 Membantu' : '👍 Helpful')}
              </button>
            ` : ''}
            <span>${escapeHtml(msg.time || '')}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function scrollToBottom(container) {
  const box = container.querySelector('#chat-messages-box');
  if (box) {
    box.scrollTop = box.scrollHeight;
  }
}

function formatTimeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function syncApiDraftFromInputs(container) {
  const { draft } = getEffectiveApiDraft();
  const provEl = container.querySelector('#api-provider-select');
  const modEl = container.querySelector('#api-model-select');
  const customModEl = container.querySelector('#api-custom-model');
  const customEndEl = container.querySelector('#api-custom-endpoint');
  const keyEl = container.querySelector('#api-key-input');
  const fbEl = container.querySelector('#api-fallback-checkbox');

  if (provEl) draft.provider = provEl.value;
  if (modEl) draft.model = modEl.value;
  if (customModEl && customModEl.value.trim()) draft.model = customModEl.value.trim();
  if (customEndEl && customEndEl.value.trim()) draft.customEndpoint = customEndEl.value.trim();
  if (keyEl) draft.apiKey = keyEl.value.trim();
  if (fbEl) draft.autoFallbackToML = fbEl.checked;
  return draft;
}

function attachChatbotEvents(container) {
  const form = container.querySelector('#chat-input-form');
  const input = container.querySelector('#chat-user-input');
  const isBm = getActiveChatLang() === 'bm';
  const userScope = resolveUserApiScope(state);

  // Language switcher buttons
  container.querySelector('#btn-chat-lang-en')?.addEventListener('click', () => {
    sound.playClick();
    preferredChatLang = 'en';
    ensureInitialGreeting();
    renderChatbot(container);
  });

  container.querySelector('#btn-chat-lang-bm')?.addEventListener('click', () => {
    sound.playClick();
    preferredChatLang = 'bm';
    ensureInitialGreeting();
    renderChatbot(container);
  });

  // Toggle Bring-Your-Own-Key (BYOK) API Panel
  container.querySelector('#btn-toggle-api-panel')?.addEventListener('click', () => {
    sound.playClick();
    isApiPanelOpen = !isApiPanelOpen;
    if (isApiPanelOpen) {
      apiDraftState = { ...getChatbotApiConfig(userScope) };
    }
    apiPanelNotice = null;
    renderChatbot(container);
  });

  // API Panel Events
  container.querySelector('#btn-api-mode-builtin')?.addEventListener('click', () => {
    sound.playClick();
    const draft = syncApiDraftFromInputs(container);
    draft.mode = 'builtin';
    saveChatbotApiConfig({ mode: 'builtin' }, userScope);
    ensureInitialGreeting();
    apiPanelNotice = {
      type: 'info',
      text: isBm
        ? '🌿 Mod Jurulatih Terbina diaktifkan (100% pada peranti & luar talian).'
        : '🌿 Switched to Built-In Offline Coach (100% on-device & private).'
    };
    renderChatbot(container);
  });

  container.querySelector('#btn-api-mode-cloud')?.addEventListener('click', () => {
    sound.playClick();
    const draft = syncApiDraftFromInputs(container);
    draft.mode = 'cloud';
    if (draft.apiKey) {
      saveChatbotApiConfig(draft, userScope);
      ensureInitialGreeting();
      apiPanelNotice = {
        type: 'success',
        text: isBm
          ? '🔑 Mod Kunci API Sendiri diaktifkan!'
          : '🔑 Switched to your Personal API Key!'
      };
    } else {
      apiPanelNotice = {
        type: 'info',
        text: isBm
          ? 'Sila masukkan kunci API anda di bawah dan klik "Simpan Tetapan".'
          : 'Paste your API key below and click "Save Settings" to activate.'
      };
    }
    renderChatbot(container);
  });

  container.querySelector('#api-provider-select')?.addEventListener('change', (e) => {
    const draft = syncApiDraftFromInputs(container);
    const nextProv = e.target.value;
    draft.provider = nextProv;
    draft.model = CLOUD_PROVIDERS[nextProv]?.defaultModel || 'gemini-3.8-flash';
    if (nextProv === 'openrouter' && !draft.customEndpoint) {
      draft.customEndpoint = CLOUD_PROVIDERS.openrouter.defaultEndpoint;
    }
    apiPanelNotice = null;
    renderChatbot(container);
  });

  container.querySelector('#api-model-select')?.addEventListener('change', (e) => {
    const draft = syncApiDraftFromInputs(container);
    draft.model = e.target.value;
  });

  // Auto-detect provider when user pastes an API key
  container.querySelector('#api-key-input')?.addEventListener('input', (e) => {
    const rawVal = e.target.value.trim();
    const { draft } = getEffectiveApiDraft();
    draft.apiKey = rawVal;
    const detected = detectProviderFromApiKey(rawVal);
    if (detected && detected.provider !== draft.provider) {
      draft.provider = detected.provider;
      draft.model = detected.model;
      if (detected.customEndpoint) draft.customEndpoint = detected.customEndpoint;
      draft.mode = 'cloud';
      apiPanelNotice = {
        type: 'info',
        text: isBm
          ? `✨ Penyedia dikesan secara automatik daripada awalan kunci: ${CLOUD_PROVIDERS[detected.provider].name}. Klik "Simpan Tetapan" untuk mengaktifkannya.`
          : `✨ Auto-detected ${CLOUD_PROVIDERS[detected.provider].name} from your key prefix! Click "Save Settings" to activate.`
      };
      renderChatbot(container);
      const newInput = container.querySelector('#api-key-input');
      if (newInput) {
        newInput.focus();
        newInput.setSelectionRange(newInput.value.length, newInput.value.length);
      }
    }
  });

  container.querySelector('#btn-toggle-key-visibility')?.addEventListener('click', () => {
    syncApiDraftFromInputs(container);
    isApiKeyVisible = !isApiKeyVisible;
    renderChatbot(container);
  });

  container.querySelector('#btn-api-save')?.addEventListener('click', () => {
    sound.playClick();
    const draft = syncApiDraftFromInputs(container);
    if (draft.apiKey && draft.mode !== 'cloud') {
      draft.mode = 'cloud';
    }
    if (draft.mode === 'cloud' && !draft.apiKey) {
      apiPanelNotice = {
        type: 'error',
        text: isBm
          ? '⚠️ Sila masukkan kunci API yang sah terlebih dahulu, atau pilih Mod Jurulatih Terbina.'
          : '⚠️ Please enter an API key first, or select Built-In Offline Coach.'
      };
      renderChatbot(container);
      return;
    }

    const { config: saved } = saveChatbotApiConfig(draft, userScope);
    apiDraftState = { ...saved };
    ensureInitialGreeting();
    sound.playSuccess();

    apiPanelNotice = {
      type: 'success',
      text: saved.mode === 'cloud'
        ? (isBm
          ? `✅ Kunci API disimpan! Dr. Budi kini disambungkan ke ${CLOUD_PROVIDERS[saved.provider].shortLabel}.`
          : `✅ API key saved & active! Dr. Budi is now connected to ${CLOUD_PROVIDERS[saved.provider].shortLabel}.`)
        : (isBm
          ? '✅ Tetapan disimpan! Menggunakan Jurulatih Terbina.'
          : '✅ Settings saved! Using Built-In Offline Coach.')
    };
    renderChatbot(container);
  });

  container.querySelector('#btn-api-test')?.addEventListener('click', async () => {
    if (isTestingApiKey) return;
    const draft = syncApiDraftFromInputs(container);
    if (!draft.apiKey) {
      apiPanelNotice = {
        type: 'error',
        text: isBm ? '⚠️ Sila masukkan kunci API sebelum menguji sambungan.' : '⚠️ Please enter your API key before testing.'
      };
      renderChatbot(container);
      return;
    }

    sound.playClick();
    isTestingApiKey = true;
    apiPanelNotice = null;
    renderChatbot(container);

    try {
      const testRes = await testChatbotApiConnection(draft);
      isTestingApiKey = false;
      sound.playSuccess();
      apiPanelNotice = {
        type: 'success',
        text: isBm
          ? `✅ Sambungan berjaya! Respons: "${testRes.text.slice(0, 90)}"`
          : `✅ Connection verified! Reply: "${testRes.text.slice(0, 90)}"`
      };
    } catch (err) {
      isTestingApiKey = false;
      apiPanelNotice = {
        type: 'error',
        text: isBm
          ? `❌ Ujian sambungan gagal: ${err.message}`
          : `❌ Connection test failed: ${err.message}`
      };
    }
    renderChatbot(container);
  });

  container.querySelector('#btn-api-remove')?.addEventListener('click', () => {
    sound.playClick();
    const cleared = clearChatbotApiKey(userScope);
    apiDraftState = { ...cleared };
    isApiKeyVisible = false;
    ensureInitialGreeting();
    apiPanelNotice = {
      type: 'info',
      text: isBm
        ? '🗑️ Kunci API telah dipadamkan daripada pelayar ini. Kembali ke Jurulatih Terbina.'
        : '🗑️ API key removed from local storage. Reverted to Built-In Offline Coach.'
    };
    renderChatbot(container);
  });

  // Clear conversation + reset multi-turn dialogue memory & Cloud session ID
  container.querySelector('#btn-clear-chat')?.addEventListener('click', () => {
    sound.playClick();
    mlCoachModel.resetConversationContext();
    resetCloudConversationSession();
    chatHistory = [getWelcomeMessage(getActiveChatLang())];
    renderChatbot(container);
  });

  // Helpful feedback reinforcement button (continual learning kept silently under the hood)
  container.querySelectorAll('.btn-chat-helpful').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.dataset.msgIdx, 10);
      const msg = chatHistory[idx];
      if (msg && !msg.reinforced && msg.userQuery && msg.intent) {
        sound.playClick();
        mlCoachModel.reinforce(msg.userQuery, msg.intent);
        msg.reinforced = true;
        renderChatbot(container);
      }
    });
  });

  // Quick Fixed-Response FAQ Chips (Direct Bilingual Fixed Answer + Personalized Context)
  container.querySelectorAll('.quick-faq-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (isGeneratingCloudReply) return;
      const idx = parseInt(e.currentTarget.dataset.faqIndex, 10);
      const faq = WELLNESS_FAQ[idx];
      if (!faq) return;

      sound.playClick();
      const lang = getActiveChatLang();
      const questionText = lang === 'bm'
        ? (faq.questionBm || faq.question)
        : (faq.questionEn || faq.question);

      chatHistory.push({
        sender: 'user',
        text: questionText,
        time: formatTimeNow()
      });

      const answerBase = lang === 'bm'
        ? (faq.answerBm || faq.answer)
        : (faq.answerEn || faq.answer);
      const pred = mlCoachModel.predict(questionText);
      const contextNote = mlCoachModel.buildPersonalizedContextNote(pred.intent, lang, state.data);

      // Update dialogue state so subsequent "tell me more" / "tips lain" works seamlessly after clicking a chip
      mlCoachModel.dialogueState.lastIntent = pred.intent;
      mlCoachModel.dialogueState.lastLang = lang;
      mlCoachModel.dialogueState.intentTurnCounts[pred.intent] =
        (mlCoachModel.dialogueState.intentTurnCounts[pred.intent] || 0) + 1;

      chatHistory.push({
        sender: 'bot',
        text: `${answerBase}${contextNote}`,
        intent: pred.intent,
        userQuery: questionText,
        meta: `📌 ${faq.category} • ${lang === 'bm' ? 'Panduan Pantas' : 'Coaching Guide'}`,
        time: formatTimeNow()
      });

      sound.playSuccess();
      state.addXP(15, 'Consulted AI Wellness Coach');
      state.progressQuest('dq_coach_chat', 1);
      renderChatbot(container);
    });
  });

  // Free-form Chat Submission (Supports both BYOK Cloud API & Built-In Engine)
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isGeneratingCloudReply) return;
      const userText = input.value.trim();
      if (!userText) return;

      sound.playClick();
      input.value = '';

      const lang = getActiveChatLang();
      chatHistory.push({
        sender: 'user',
        text: userText,
        time: formatTimeNow()
      });

      // 1. Always run deterministic safety-first crisis check immediately (<1ms)
      if (mlCoachModel.detectCrisisSignal(userText)) {
        const crisisResult = mlCoachModel.generateReply(userText, lang, state.data);
        chatHistory.push({
          sender: 'bot',
          text: crisisResult.text,
          intent: 'crisis_support',
          userQuery: userText,
          meta: '🛡️ Immediate Crisis Safety Guardrail',
          time: formatTimeNow()
        });
        sound.playSuccess();
        renderChatbot(container);
        return;
      }

      // 2. If User's Cloud API Key Mode is Active, query Cloud API with graceful fallback
      if (isCloudApiActive(userScope)) {
        const cfg = getChatbotApiConfig(userScope);
        const provLabel = CLOUD_PROVIDERS[cfg.provider]?.shortLabel || 'Cloud AI';
        isGeneratingCloudReply = true;

        chatHistory.push({
          id: 'typing_indicator',
          sender: 'bot',
          isTyping: true,
          text: lang === 'bm'
            ? `Dr. Budi sedang berfikir...`
            : `Dr. Budi is thinking...`
        });
        renderChatbot(container);

        try {
          const cloudRes = await generateCloudChatbotReply({
            userText,
            preferredLang: lang,
            appData: state.data,
            chatHistory: chatHistory.filter(m => !m.isTyping),
            userScope
          });

          chatHistory = chatHistory.filter(m => !m.isTyping);
          isGeneratingCloudReply = false;

          chatHistory.push({
            sender: 'bot',
            text: cloudRes.text,
            isCloud: true,
            userQuery: userText,
            meta: `🔑 ${provLabel} • BYOK`,
            time: formatTimeNow()
          });

          sound.playSuccess();
          state.addXP(15, 'Consulted AI Wellness Coach');
          state.progressQuest('dq_coach_chat', 1);
          renderChatbot(container);
          return;
        } catch (err) {
          chatHistory = chatHistory.filter(m => !m.isTyping);
          isGeneratingCloudReply = false;

          if (cfg.autoFallbackToML !== false) {
            const fallbackRes = mlCoachModel.generateReply(userText, lang, state.data);
            const fallbackNote = lang === 'bm'
              ? `\n\n---\n⚠️ *Nota Sambungan API (${err.message}): Dijawab secara automatik oleh Jurulatih Terbina supaya sokongan anda tidak tergendala.*`
              : `\n\n---\n⚠️ *API Connection Note (${err.message}): Automatically answered by Dr. Budi's Built-In Offline Coach so you're never left waiting.*`;

            chatHistory.push({
              sender: 'bot',
              text: `${fallbackRes.text}${fallbackNote}`,
              intent: fallbackRes.intent,
              userQuery: userText,
              meta: `🌿 ${lang === 'bm' ? 'Sandaran Luar Talian' : 'Built-In Offline Fallback'}`,
              time: formatTimeNow()
            });
            sound.playSuccess();
            state.addXP(15, 'Consulted AI Wellness Coach');
            state.progressQuest('dq_coach_chat', 1);
          } else {
            chatHistory.push({
              sender: 'bot',
              text: lang === 'bm'
                ? `❌ **Ralat Kunci API (${provLabel}):** ${err.message}\n\nSila klik butang **🔑 API Aktif** di bahagian atas untuk menyemak kunci API anda atau kembali kepada **Jurulatih Terbina**.`
                : `❌ **${provLabel} API Error:** ${err.message}\n\nClick **🔑 API Active** in the header above to verify your API key or switch back to the **Built-In Coach**.`,
              isCloud: true,
              meta: `⚠️ ${provLabel} Connection Error`,
              time: formatTimeNow()
            });
          }
          renderChatbot(container);
          return;
        }
      }

      // 3. Default Built-In On-Device Coaching Engine
      const result = mlCoachModel.generateReply(userText, lang, state.data);
      const intentLabel = (result.category || result.intent || 'Wellness Coaching').replace(/_/g, ' ');
      const followUpBadge = result.isFollowUp
        ? (result.lang === 'bm' ? ' • 🔄 Huraian Lanjut' : ' • 🔄 Deep-Dive Follow-Up')
        : '';

      chatHistory.push({
        sender: 'bot',
        text: result.text,
        intent: result.intent,
        userQuery: userText,
        meta: `💬 ${intentLabel}${followUpBadge}`,
        time: formatTimeNow()
      });

      sound.playSuccess();
      state.addXP(15, 'Consulted AI Wellness Coach');
      state.progressQuest('dq_coach_chat', 1);
      renderChatbot(container);
    });
  }
}
