/**
 * UPSIConnect+ Settings, Accessibility Mode & Account Privacy Module
 * Features:
 * - Language Switching (English & Bahasa Melayu)
 * - Light / Dark Theme Mode
 * - Full Accessibility Mode (Font Sizes, Interface Zoom, High Contrast, Readable Spacing, Reduced Motion, Large Targets)
 * - Custom Study & Hydration Reminders
 * - Backup Export/Import, Purge My Data, and Deactivate Account with confirmation dialogs
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t, getLang, setLang } from '../data/i18n.js';
import { checkPasswordStrength } from '../utils/crypto.js';
import {
  CLOUD_PROVIDERS,
  resolveUserApiScope,
  getChatbotApiConfig,
  saveChatbotApiConfig,
  clearChatbotApiKey,
  maskApiKey,
  detectProviderFromApiKey,
  isCloudApiActive
} from './cloudChatbotClient.js';

export function renderSettings(container) {
  function render() {
    const currentLang = getLang();
    const isDarkMode = document.documentElement.classList.contains('dark');
    const isGuest = state.isGuest();
    const isUnauthenticated = !state.currentUser;
    const profile = state.data?.profile || {};
    const reminders = state.data?.reminders || [];
    const a11y = state.getAccessibility();
    const apiScope = resolveUserApiScope(state);
    const chatbotApiCfg = getChatbotApiConfig(apiScope);
    const chatbotCloudActive = isCloudApiActive(apiScope);
    const chatbotProviderMeta = CLOUD_PROVIDERS[chatbotApiCfg.provider] || CLOUD_PROVIDERS.gemini;
    const secSettings = state.getSecuritySettings ? state.getSecuritySettings() : { sessionTimeoutMins: 30 };

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp max-w-4xl mx-auto">
        
        <!-- Header Banner -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
          <div class="space-y-2">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              ⚙️ Preferences, Accessibility & Privacy
            </span>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('settingsTitle')}</h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
              Customize language, visual themes, Accessibility Mode (text sizes, zoom, high contrast), reminders, and account privacy controls.
            </p>
          </div>
        </div>

        <!-- Session Status Banner -->
        ${isGuest ? `
          <div class="bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-transparent border-2 border-amber-500/30 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center text-2xl flex-shrink-0">
                🚀
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">Guest Mode Active (Guest Scholar)</h3>
                  <span class="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase">Full Access</span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Accessibility Mode, language, themes, reminders, data purge, and backups work seamlessly in Guest Mode.
                </p>
              </div>
            </div>
            <button id="btn-session-action" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black transition flex-shrink-0">
              🚪 Exit Guest Mode
            </button>
          </div>
        ` : (isUnauthenticated ? `
          <div class="bg-gradient-to-r from-red-500/10 via-rose-500/10 to-transparent border-2 border-red-500/30 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-red-500/20 text-red-500 flex items-center justify-center text-2xl flex-shrink-0">
                ⚙️
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">Visitor Preferences</h3>
                  <span class="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-black uppercase">Unauthenticated</span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Configure Accessibility Mode, language, and themes before signing in to the campus hub.
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <button id="btn-visitor-guest" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition">
                🚀 Continue as Guest
              </button>
              <button class="px-4 py-2 rounded-xl card-gradient text-white text-xs font-black shadow-md transition" onclick="window.navigateToTab('auth')">
                🔐 Sign In
              </button>
            </div>
          </div>
        ` : `
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center text-2xl border border-slate-200 dark:border-slate-700 flex-shrink-0">
                ${profile.avatar || '👩‍🎓'}
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">${profile.name || profile.username}</h3>
                  <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase">Active Student</span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  ${profile.matricNo || 'D202410...'} • ${profile.college || 'KUO'} • ${profile.faculty || 'FBK'}
                </p>
              </div>
            </div>
          </div>
        `)}

        <!-- 1. ACCESSIBILITY MODE (SIZES, ZOOM, CONTRAST, SPACING & MOTION) -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-indigo-200 dark:border-indigo-900/60 shadow-sm space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">♿</span>
                <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white">Accessibility Mode</h3>
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-black uppercase">Inclusive UI</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Adjust global font sizes, interface zoom scale, high-contrast colors, readable spacing, and motion sensitivity.
              </p>
            </div>
            <button id="btn-reset-a11y" class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-black text-slate-700 dark:text-slate-200 transition self-start sm:self-auto">
              🔄 Reset Accessibility
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Font Size Scaling -->
            <div class="space-y-2.5">
              <label class="block text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                🔤 Global Text & Font Size
              </label>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                ${[
                  { id: 'small', title: 'Small', sub: '90%' },
                  { id: 'normal', title: 'Normal', sub: '100%' },
                  { id: 'large', title: 'Large', sub: '112%' },
                  { id: 'xlarge', title: 'X-Large', sub: '125%' }
                ].map(opt => `
                  <button class="btn-a11y-fontsize p-3 rounded-2xl border-2 text-center transition ${
                    a11y.fontSize === opt.id
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }" data-size="${opt.id}">
                    <span class="block text-xs font-black">${opt.title}</span>
                    <span class="block text-[10px] opacity-75 font-bold">${opt.sub}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Interface Zoom Scaling -->
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <label for="slider-a11y-zoom" class="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                  🔍 Interface Zoom Level
                </label>
                <span id="label-a11y-zoom" class="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-black font-mono">${a11y.zoom}%</span>
              </div>
              <input type="range" id="slider-a11y-zoom" min="85" max="130" step="5" value="${a11y.zoom}" class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
              <div class="grid grid-cols-5 gap-1.5 pt-1">
                ${[90, 100, 110, 120, 125].map(z => `
                  <button class="btn-a11y-zoom py-1.5 rounded-xl text-[11px] font-black transition ${
                    Number(a11y.zoom) === z
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }" data-zoom="${z}">
                    ${z}%
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Visual & Interaction Comfort Toggles -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            ${[
              {
                key: 'highContrast',
                icon: '🌓',
                title: 'High Contrast Mode',
                desc: 'Maximizes text legibility, crisp card borders, and bold keyboard focus rings.'
              },
              {
                key: 'readableFont',
                icon: '📖',
                title: 'Dyslexia-Friendly & Readable Spacing',
                desc: 'Expands letter spacing, word spacing, and line height to reduce visual crowding.'
              },
              {
                key: 'reduceMotion',
                icon: '🛑',
                title: 'Reduce Motion & Animations',
                desc: 'Disables decorative transitions and pulsing animations for vestibular comfort.'
              },
              {
                key: 'largeTargets',
                icon: '👆',
                title: 'Larger Click & Touch Targets',
                desc: 'Increases minimum button and form control height (44px+) for easier tapping.'
              }
            ].map(item => `
              <button class="btn-a11y-toggle p-4 rounded-2xl border-2 text-left transition flex items-start justify-between gap-3 ${
                a11y[item.key]
                  ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-slate-300'
              }" data-key="${item.key}">
                <div class="flex items-start gap-3">
                  <span class="text-xl mt-0.5">${item.icon}</span>
                  <div>
                    <h4 class="text-xs font-black text-slate-900 dark:text-white">${item.title}</h4>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">${item.desc}</p>
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-black flex-shrink-0 ${
                  a11y[item.key]
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }">
                  ${a11y[item.key] ? 'ON' : 'OFF'}
                </span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <!-- 2. LANGUAGE SELECTOR (Malay vs English) -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center gap-2">
              <span class="text-xl">🌐</span>
              <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('langSetting')}</h3>
            </div>

            <p class="text-xs text-slate-500 dark:text-slate-400">Choose your preferred interface language across all modules.</p>

            <div class="grid grid-cols-2 gap-3 pt-1">
              <button class="btn-select-lang p-4 rounded-2xl border-2 text-center transition flex flex-col items-center gap-2 ${currentLang === 'en' ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'}" data-lang="en">
                <span class="text-2xl">🇬🇧</span>
                <span class="text-xs font-black text-slate-900 dark:text-white">English (EN)</span>
                <span class="text-[10px] text-slate-400">International English</span>
              </button>

              <button class="btn-select-lang p-4 rounded-2xl border-2 text-center transition flex flex-col items-center gap-2 ${currentLang === 'ms' ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'}" data-lang="ms">
                <span class="text-2xl">🇲🇾</span>
                <span class="text-xs font-black text-slate-900 dark:text-white">Bahasa Melayu (BM)</span>
                <span class="text-[10px] text-slate-400">Bahasa Kebangsaan</span>
              </button>
            </div>
          </div>

          <!-- 3. DARK OR LIGHT THEME MODE -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center gap-2">
              <span class="text-xl">🎨</span>
              <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('themeSetting')}</h3>
            </div>

            <p class="text-xs text-slate-500 dark:text-slate-400">Switch between clean daylight mode and soothing night-study dark mode.</p>

            <div class="grid grid-cols-2 gap-3 pt-1">
              <button class="btn-select-theme p-4 rounded-2xl border-2 text-center transition flex flex-col items-center gap-2 ${!isDarkMode ? 'border-amber-500 bg-amber-50/50' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'}" data-theme="light">
                <span class="text-2xl">☀️</span>
                <span class="text-xs font-black text-slate-900 dark:text-white">${t('themeLight')}</span>
                <span class="text-[10px] text-slate-400">Bright & Clean</span>
              </button>

              <button class="btn-select-theme p-4 rounded-2xl border-2 text-center transition flex flex-col items-center gap-2 ${isDarkMode ? 'border-cyan-500 bg-slate-800' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'}" data-theme="dark">
                <span class="text-2xl">🌙</span>
                <span class="text-xs font-black text-slate-900 dark:text-white">${t('themeDark')}</span>
                <span class="text-[10px] text-slate-400">Late-Night Focus</span>
              </button>
            </div>
          </div>

        </div>

        <!-- 4. REMINDERS & NOTIFICATION SCHEDULER -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xl">⏰</span>
              <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('notifSetting')}</h3>
            </div>
          </div>

          <form id="form-add-reminder" class="flex flex-col sm:flex-row gap-3">
            <input type="text" id="input-rem-text" required placeholder="e.g., Drink 250ml water or Review Educational Psychology" 
              class="flex-1 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none" />
            
            <input type="time" id="input-rem-time" value="16:00" required 
              class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none" />

            <button type="submit" class="py-3 px-6 rounded-2xl card-gradient text-white text-xs font-black shadow-md shadow-rose-600/30 transition flex-shrink-0">
              ➕ Add Reminder
            </button>
          </form>

          <div class="space-y-2 pt-2">
            ${reminders.length > 0 ? reminders.map(r => `
              <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <span class="text-base">🔔</span>
                  <div>
                    <h4 class="text-xs font-black text-slate-800 dark:text-white">${r.text}</h4>
                    <span class="text-[10px] text-slate-400">Scheduled daily at ${r.time}</span>
                  </div>
                </div>
                <button class="btn-delete-reminder text-slate-400 hover:text-rose-500 text-xs font-bold transition" data-rem-id="${r.id}">
                  ✕
                </button>
              </div>
            `).join('') : `
              <div class="p-4 text-center text-xs text-slate-400">
                No active custom reminders. Add a hydration or study reminder above!
              </div>
            `}
          </div>
        </div>

        <!-- 4B. AI CHATBOT API KEY (BRING YOUR OWN KEY) -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xl">🔑</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">AI Wellness Coach — Bring Your Own API Key</h3>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                  chatbotCloudActive
                    ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300'
                    : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                }">
                  ${chatbotCloudActive ? `🔑 ${chatbotProviderMeta.shortLabel} (${maskApiKey(chatbotApiCfg.apiKey)})` : '🌿 Built-In Offline Default'}
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Dr. Budi works offline for free right out of the box, or you can connect your own Gemini, OpenAI, Claude, or OpenRouter/Groq API key (stored locally in this browser only).
              </p>
            </div>
            <button type="button" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-black text-slate-700 dark:text-slate-200 transition self-start sm:self-auto" onclick="window.navigateToTab('chatbot')">
              🤖 Open AI Coach
            </button>
          </div>

          <div id="settings-api-banner" class="hidden p-3 rounded-2xl text-xs font-bold"></div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select id="settings-api-provider" class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none">
              ${Object.values(CLOUD_PROVIDERS).map(p => `
                <option value="${p.id}" ${chatbotApiCfg.provider === p.id ? 'selected' : ''}>${p.name}</option>
              `).join('')}
            </select>

            <select id="settings-api-model" class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none">
              ${chatbotProviderMeta.models.map(m => `
                <option value="${m.id}" ${chatbotApiCfg.model === m.id ? 'selected' : ''}>${m.label}</option>
              `).join('')}
            </select>

            <input
              type="password"
              id="settings-api-key"
              autocomplete="off"
              value="${String(chatbotApiCfg.apiKey || '').replace(/"/g, '&quot;')}"
              placeholder="Paste API Key (${chatbotProviderMeta.keyPlaceholder})"
              class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-100 outline-none"
            />
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button type="button" id="btn-settings-save-apikey" class="py-2.5 px-5 rounded-2xl card-gradient text-white text-xs font-black shadow-md transition">
              💾 Save & Activate API Key
            </button>
            <button type="button" id="btn-settings-use-builtin" class="py-2.5 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition">
              🌿 Use Built-In Offline Coach
            </button>
            ${chatbotApiCfg.apiKey ? `
              <button type="button" id="btn-settings-clear-apikey" class="py-2.5 px-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-black hover:bg-rose-100 transition">
                🗑️ Remove Key
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 5. BACKUP & SESSION MANAGEMENT -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div class="flex items-center gap-2">
            <span class="text-xl">💾</span>
            <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('accountSetting')}</h3>
          </div>

          <div id="settings-status-banner" class="hidden p-3 rounded-2xl text-xs font-bold"></div>

          <div class="flex flex-wrap gap-3 pt-1">
            <button id="btn-export-data" class="py-2.5 px-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-2">
              <span>📥</span>
              <span>${t('exportData')}</span>
            </button>

            <label class="py-2.5 px-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-2 cursor-pointer">
              <span>📤</span>
              <span>${t('importData')}</span>
              <input type="file" id="input-import-data" accept="application/json" class="hidden" />
            </label>

            ${!isUnauthenticated ? `
              <button id="btn-logout" class="py-2.5 px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-black hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center gap-2">
                <span>🚪</span>
                <span>${isGuest ? 'Exit Guest Mode' : t('navLogout')}</span>
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 6. CYBERSECURITY & PRIVACY CENTER -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-emerald-200 dark:border-emerald-950/80 shadow-sm space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">🛡️</span>
                <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white">Cybersecurity & Account Privacy Center</h3>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">Protected</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Multi-layer zero-trust protection: salted cryptographic password hashing, brute-force lockout, XSS sanitization, and session timeouts.
              </p>
            </div>
          </div>

          <!-- Live Defense Badges -->
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <div class="flex items-center justify-between">
                <span class="text-base">🔒</span>
                <span class="inline-flex items-center gap-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> ACTIVE
                </span>
              </div>
              <div class="text-xs font-black text-slate-900 dark:text-white">SHA-256 Hashing</div>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Salted NIST FIPS 180-4 standard cryptographic hash</p>
            </div>

            <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <div class="flex items-center justify-between">
                <span class="text-base">⏱️</span>
                <span class="inline-flex items-center gap-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> ACTIVE
                </span>
              </div>
              <div class="text-xs font-black text-slate-900 dark:text-white">Brute-Force Guard</div>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">60s cooldown lock triggered on 5 consecutive failures</p>
            </div>

            <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <div class="flex items-center justify-between">
                <span class="text-base">🛡️</span>
                <span class="inline-flex items-center gap-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> ACTIVE
                </span>
              </div>
              <div class="text-xs font-black text-slate-900 dark:text-white">XSS Sanitization</div>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Automatic script tag & malicious attribute stripping</p>
            </div>

            <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <div class="flex items-center justify-between">
                <span class="text-base">🌐</span>
                <span class="inline-flex items-center gap-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> ACTIVE
                </span>
              </div>
              <div class="text-xs font-black text-slate-900 dark:text-white">OWASP Headers</div>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">nosniff, SAMEORIGIN, CSP & 120 req/min API rate limit</p>
            </div>
          </div>

          <!-- Session Inactivity Timeout -->
          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 class="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>💤</span>
                  <span>Session Inactivity Auto-Lock</span>
                </h4>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatically logs out your account if no activity is detected on public campus library PCs.
                </p>
              </div>
              <select id="select-session-timeout" class="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500 transition">
                <option value="15" ${secSettings.sessionTimeoutMins === 15 ? 'selected' : ''}>15 Minutes</option>
                <option value="30" ${secSettings.sessionTimeoutMins === 30 || !secSettings.sessionTimeoutMins ? 'selected' : ''}>30 Minutes (Recommended)</option>
                <option value="60" ${secSettings.sessionTimeoutMins === 60 ? 'selected' : ''}>60 Minutes</option>
                <option value="0" ${secSettings.sessionTimeoutMins === 0 ? 'selected' : ''}>Never (Manual Logout Only)</option>
              </select>
            </div>
          </div>

          <!-- Change Password Section -->
          ${(!isUnauthenticated && !isGuest) ? `
            <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h4 class="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>🔑</span>
                    <span>Change Account Password</span>
                  </h4>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">
                    Re-encrypt your account credentials with a fresh random salt and SHA-256 digest.
                  </p>
                </div>
              </div>

              <div id="change-pass-feedback" class="hidden p-3 rounded-xl text-xs font-bold"></div>

              <form id="form-change-password" class="space-y-3">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Current Password *</label>
                    <input type="password" id="input-current-pass" required placeholder="••••••••"
                      class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition text-slate-800 dark:text-slate-100" />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">New Password * (Min 8 chars)</label>
                    <input type="password" id="input-new-pass" required placeholder="••••••••"
                      class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition text-slate-800 dark:text-slate-100" />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Confirm New Password *</label>
                    <input type="password" id="input-confirm-new-pass" required placeholder="••••••••"
                      class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition text-slate-800 dark:text-slate-100" />
                  </div>
                </div>

                <!-- Password Strength Meter -->
                <div id="settings-strength-box" class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div class="flex items-center justify-between text-[10px] font-bold">
                    <span class="text-slate-500 dark:text-slate-400">New Password Strength:</span>
                    <span id="settings-strength-label" class="text-slate-400 font-black">Too Short</span>
                  </div>
                  <div class="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div id="settings-strength-bar" class="h-full w-0 bg-slate-400 transition-all duration-300 rounded-full"></div>
                  </div>
                  <p id="settings-strength-feedback" class="text-[10px] text-slate-400 font-medium">Minimum 8 characters with letters, numbers, or symbols.</p>
                </div>

                <div class="flex justify-end pt-1">
                  <button type="submit" class="py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm transition flex items-center gap-1.5">
                    <span>🔐</span>
                    <span>Update Password Now</span>
                  </button>
                </div>
              </form>
            </div>
          ` : `
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700/80 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>ℹ️</span>
              <span>${isGuest ? 'You are currently in Guest Scholar mode. Create or sign into a permanent student account to set a personal password.' : 'Sign in to access password management.'}</span>
            </div>
          `}
        </div>

        <!-- 7. PRIVACY & ACCOUNT DANGER ZONE (PURGE MY DATA & DEACTIVATE ACCOUNT) -->
        <div class="bg-rose-50/60 dark:bg-rose-950/20 rounded-3xl p-6 sm:p-7 border-2 border-rose-200 dark:border-rose-900/60 shadow-sm space-y-5">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xl">🛡️</span>
              <h3 class="text-base font-black text-rose-800 dark:text-rose-300">Privacy & Account Danger Zone</h3>
            </div>
            <p class="text-xs text-rose-700/80 dark:text-rose-300/80 mt-0.5">
              Exercise full PDPA control over your personal wellness records: wipe your activity logs or permanently deactivate your account.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Purge My Data -->
            <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 flex flex-col justify-between gap-4">
              <div>
                <h4 class="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>🧹</span> <span>Purge My Data</span>
                </h4>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Permanently clears all personal tasks, timetable entries, mood/water/sleep/workout logs, Pomodoro history, and quest progress while keeping your login account active.
                </p>
              </div>
              <button id="btn-open-purge-modal" class="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shadow-sm transition">
                🧹 Purge My Personal Data
              </button>
            </div>

            <!-- Deactivate Account -->
            <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 flex flex-col justify-between gap-4">
              <div>
                <h4 class="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>🚫</span> <span>Deactivate Account</span>
                </h4>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Permanently deactivates and deletes your student account, profile credentials, and stored records from this device and signs you out immediately.
                </p>
              </div>
              <button id="btn-open-deactivate-modal" class="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-sm transition ${isUnauthenticated ? 'opacity-50 cursor-not-allowed' : ''}" ${isUnauthenticated ? 'disabled' : ''}>
                🚫 Deactivate My Account
              </button>
            </div>
          </div>
        </div>

        <!-- Confirmation Modal for Purge / Deactivate -->
        <div id="settings-confirm-modal" class="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
          <div id="settings-confirm-body" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-scaleUp text-center"></div>
        </div>

      </div>
    `;

    attachEvents();
  }

  function showConfirmDialog({ icon, title, message, confirmLabel, confirmClass, onConfirm }) {
    const modal = container.querySelector('#settings-confirm-modal');
    const body = container.querySelector('#settings-confirm-body');
    if (!modal || !body) return;

    body.innerHTML = `
      <div class="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center text-3xl mx-auto">
        ${icon}
      </div>
      <div class="space-y-1.5">
        <h3 class="text-lg font-black text-slate-900 dark:text-white">${title}</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${message}</p>
      </div>
      <div class="flex items-center gap-3 pt-2">
        <button id="btn-confirm-cancel" class="flex-1 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 transition">
          Cancel
        </button>
        <button id="btn-confirm-proceed" class="flex-1 py-3 rounded-2xl text-white text-xs font-black shadow-md transition ${confirmClass}">
          ${confirmLabel}
        </button>
      </div>
    `;

    modal.classList.remove('hidden');
    body.querySelector('#btn-confirm-cancel')?.addEventListener('click', () => modal.classList.add('hidden'));
    body.querySelector('#btn-confirm-proceed')?.addEventListener('click', () => {
      modal.classList.add('hidden');
      onConfirm();
    });
    modal.onclick = (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    };
  }

  function showStatusBanner(msg, isError = false) {
    const banner = container.querySelector('#settings-status-banner');
    if (!banner) return;
    banner.className = `p-3 rounded-2xl text-xs font-bold ${isError ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300' : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'}`;
    banner.textContent = msg;
    banner.classList.remove('hidden');
  }

  function attachEvents() {
    // Visitor guest button
    container.querySelector('#btn-visitor-guest')?.addEventListener('click', () => {
      state.continueAsGuest();
      window.navigateToTab('dashboard');
    });

    // Accessibility: Font Size
    container.querySelectorAll('.btn-a11y-fontsize').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        state.updateAccessibility({ fontSize: btn.dataset.size });
        render();
      });
    });

    // Accessibility: Zoom Slider & Presets
    const zoomSlider = container.querySelector('#slider-a11y-zoom');
    const zoomLabel = container.querySelector('#label-a11y-zoom');
    if (zoomSlider) {
      zoomSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) || 100;
        if (zoomLabel) zoomLabel.textContent = `${val}%`;
        state.updateAccessibility({ zoom: val });
      });
      zoomSlider.addEventListener('change', () => render());
    }

    container.querySelectorAll('.btn-a11y-zoom').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        state.updateAccessibility({ zoom: parseInt(btn.dataset.zoom, 10) || 100 });
        render();
      });
    });

    // Accessibility: Toggles
    container.querySelectorAll('.btn-a11y-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const key = btn.dataset.key;
        const curr = state.getAccessibility();
        state.updateAccessibility({ [key]: !curr[key] });
        render();
      });
    });

    // Accessibility: Reset
    container.querySelector('#btn-reset-a11y')?.addEventListener('click', () => {
      sound.playClick();
      state.resetAccessibility();
      render();
    });

    // Language buttons
    container.querySelectorAll('.btn-select-lang').forEach(btn => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.lang);
        sound.playSuccess();
        render();
      });
    });

    // Theme buttons
    container.querySelectorAll('.btn-select-theme').forEach(btn => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        if (typeof window.applyTheme === 'function') {
          window.applyTheme(theme);
        } else {
          document.documentElement.classList.toggle('dark', theme === 'dark');
          document.documentElement.classList.toggle('light', theme !== 'dark');
          localStorage.setItem('UPSICONNECT_THEME', theme);
        }
        sound.playClick();
        render();
      });
    });

    // Add Reminder Form
    const formRem = container.querySelector('#form-add-reminder');
    if (formRem) {
      formRem.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = container.querySelector('#input-rem-text').value;
        const time = container.querySelector('#input-rem-time').value;
        state.addReminder(text, time);
        sound.playSuccess();
        render();
      });
    }

    // Delete Reminder
    container.querySelectorAll('.btn-delete-reminder').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.remId, 10);
        state.deleteReminder(id);
        render();
      });
    });

    // Session action button (Exit Guest)
    container.querySelector('#btn-session-action')?.addEventListener('click', () => {
      sound.playClick();
      state.signOut();
      window.navigateToTab('auth');
    });

    // Logout
    container.querySelector('#btn-logout')?.addEventListener('click', () => {
      sound.playClick();
      state.signOut();
      window.navigateToTab('auth');
    });

    // AI Chatbot BYOK Settings Controls
    container.querySelector('#settings-api-provider')?.addEventListener('change', (e) => {
      const nextProv = e.target.value;
      const defModel = CLOUD_PROVIDERS[nextProv]?.defaultModel || 'gemini-3.8-flash';
      saveChatbotApiConfig({ provider: nextProv, model: defModel }, apiScope);
      render();
    });

    container.querySelector('#settings-api-key')?.addEventListener('input', (e) => {
      const raw = e.target.value.trim();
      const detected = detectProviderFromApiKey(raw);
      if (detected && detected.provider !== chatbotApiCfg.provider) {
        saveChatbotApiConfig({
          provider: detected.provider,
          model: detected.model,
          customEndpoint: detected.customEndpoint || chatbotApiCfg.customEndpoint,
          apiKey: raw
        }, apiScope);
        render();
        const inputEl = container.querySelector('#settings-api-key');
        if (inputEl) {
          inputEl.focus();
          inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
        }
      }
    });

    container.querySelector('#btn-settings-save-apikey')?.addEventListener('click', () => {
      sound.playClick();
      const prov = container.querySelector('#settings-api-provider')?.value || 'gemini';
      const mod = container.querySelector('#settings-api-model')?.value || CLOUD_PROVIDERS[prov].defaultModel;
      const key = container.querySelector('#settings-api-key')?.value?.trim() || '';
      const banner = container.querySelector('#settings-api-banner');

      if (!key) {
        if (banner) {
          banner.className = 'p-3 rounded-2xl text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300';
          banner.textContent = '⚠️ Please paste a valid API key before clicking Save & Activate.';
          banner.classList.remove('hidden');
        }
        return;
      }

      saveChatbotApiConfig({ mode: 'cloud', provider: prov, model: mod, apiKey: key }, apiScope);
      sound.playSuccess();
      render();
      const refreshedBanner = container.querySelector('#settings-api-banner');
      if (refreshedBanner) {
        refreshedBanner.className = 'p-3 rounded-2xl text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300';
        refreshedBanner.textContent = `✅ Saved! Dr. Budi is now connected to ${CLOUD_PROVIDERS[prov].shortLabel}.`;
        refreshedBanner.classList.remove('hidden');
      }
    });

    container.querySelector('#btn-settings-use-builtin')?.addEventListener('click', () => {
      sound.playClick();
      saveChatbotApiConfig({ mode: 'builtin' }, apiScope);
      render();
    });

    container.querySelector('#btn-settings-clear-apikey')?.addEventListener('click', () => {
      sound.playClick();
      clearChatbotApiKey(apiScope);
      render();
    });

    // Export Data
    container.querySelector('#btn-export-data')?.addEventListener('click', () => {
      sound.playClick();
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(state.exportData());
      const dlAnchor = document.createElement('a');
      dlAnchor.setAttribute('href', dataStr);
      dlAnchor.setAttribute('download', `UPSIConnect_Backup_${new Date().toISOString().split('T')[0]}.json`);
      dlAnchor.click();
      showStatusBanner('✅ Backup JSON exported successfully!');
    });

    // Import Data
    container.querySelector('#input-import-data')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (state.importData(evt.target.result)) {
          sound.playSuccess();
          render();
          showStatusBanner('✅ Data restored successfully from backup JSON!');
        } else {
          showStatusBanner('❌ Failed to import backup. Please select a valid UPSIConnect+ JSON file.', true);
        }
      };
      reader.readAsText(file);
    });

    // Purge My Data Modal Trigger
    container.querySelector('#btn-open-purge-modal')?.addEventListener('click', () => {
      sound.playClick();
      showConfirmDialog({
        icon: '🧹',
        title: 'Purge All Personal Activity Data?',
        message: 'This will permanently erase your tasks, timetable classes, daily water/sleep/mood/exercise logs, Pomodoro history, and quest progress. Your account login and profile remain active.',
        confirmLabel: 'Yes, Purge My Data',
        confirmClass: 'bg-amber-600 hover:bg-amber-700',
        onConfirm: () => {
          sound.playSuccess();
          state.purgeUserData();
        }
      });
    });

    // Cybersecurity: Session Inactivity Timeout Selector
    container.querySelector('#select-session-timeout')?.addEventListener('change', (e) => {
      const mins = parseInt(e.target.value, 10);
      state.updateSecuritySettings({ sessionTimeoutMins: mins });
      sound.playClick();
      showStatusBanner(`✅ Session inactivity timeout set to ${mins === 0 ? 'Never' : `${mins} minutes`}.`);
    });

    // Cybersecurity: New Password Strength Evaluation
    const newPassInput = container.querySelector('#input-new-pass');
    const settingsStrengthLabel = container.querySelector('#settings-strength-label');
    const settingsStrengthBar = container.querySelector('#settings-strength-bar');
    const settingsStrengthFeedback = container.querySelector('#settings-strength-feedback');
    if (newPassInput) {
      newPassInput.addEventListener('input', () => {
        const info = checkPasswordStrength(newPassInput.value);
        if (settingsStrengthLabel) {
          settingsStrengthLabel.textContent = info.label;
          settingsStrengthLabel.className = info.color === 'emerald'
            ? 'text-emerald-500 font-black'
            : info.color === 'amber'
              ? 'text-amber-500 font-black'
              : 'text-rose-500 font-black';
        }
        if (settingsStrengthBar) {
          settingsStrengthBar.style.width = `${info.percent}%`;
          settingsStrengthBar.className = `h-full transition-all duration-300 rounded-full ${
            info.color === 'emerald'
              ? 'bg-emerald-500'
              : info.color === 'amber'
                ? 'bg-amber-500'
                : 'bg-rose-500'
          }`;
        }
        if (settingsStrengthFeedback) {
          settingsStrengthFeedback.textContent = info.feedback;
        }
      });
    }

    // Cybersecurity: Change Password Form Submit
    const formChangePass = container.querySelector('#form-change-password');
    if (formChangePass) {
      formChangePass.addEventListener('submit', (e) => {
        e.preventDefault();
        const currentPass = container.querySelector('#input-current-pass')?.value || '';
        const newPass = container.querySelector('#input-new-pass')?.value || '';
        const confirmNew = container.querySelector('#input-confirm-new-pass')?.value || '';
        const feedback = container.querySelector('#change-pass-feedback');

        if (newPass.length < 8) {
          if (feedback) {
            feedback.className = 'p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-600 dark:text-rose-400';
            feedback.textContent = '🛡️ New password must be at least 8 characters long to safeguard your account.';
            feedback.classList.remove('hidden');
          }
          return;
        }

        if (newPass !== confirmNew) {
          if (feedback) {
            feedback.className = 'p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-600 dark:text-rose-400';
            feedback.textContent = '⚠️ New passwords do not match. Please verify.';
            feedback.classList.remove('hidden');
          }
          return;
        }

        try {
          const res = state.changePassword(currentPass, newPass);
          sound.playSuccess();
          if (feedback) {
            feedback.className = 'p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300';
            feedback.textContent = `✅ ${res.message}`;
            feedback.classList.remove('hidden');
          }
          formChangePass.reset();
          if (settingsStrengthBar) settingsStrengthBar.style.width = '0%';
          if (settingsStrengthLabel) {
            settingsStrengthLabel.textContent = 'Too Short';
            settingsStrengthLabel.className = 'text-slate-400 font-black';
          }
        } catch (err) {
          if (feedback) {
            feedback.className = 'p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-600 dark:text-rose-400';
            feedback.textContent = `🛡️ ${err.message}`;
            feedback.classList.remove('hidden');
          }
        }
      });
    }

    // Deactivate Account Modal Trigger
    container.querySelector('#btn-open-deactivate-modal')?.addEventListener('click', () => {
      sound.playClick();
      showConfirmDialog({
        icon: '🚫',
        title: 'Deactivate & Delete Account?',
        message: 'Are you sure you want to permanently deactivate your UPSIConnect+ student account? Your account credentials and personal records on this device will be permanently removed.',
        confirmLabel: 'Deactivate Account',
        confirmClass: 'bg-rose-600 hover:bg-rose-700',
        onConfirm: () => {
          sound.playClick();
          state.deactivateAccount();
        }
      });
    });
  }

  render();
}
