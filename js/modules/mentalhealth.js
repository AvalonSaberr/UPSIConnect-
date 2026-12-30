/**
 * UPSIConnect+ Mental Health & Wellness Hub
 * Completely removes SDG 3 branding while significantly expanding mental health features:
 * Mood Tracker, 4-7-8 Breathing Exercise, Guided Meditation, Gratitude Journal,
 * Sleep Tracker, Self-Assessment Quiz, and Campus Counseling Resources.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t, getLang } from '../data/i18n.js';
import { WELLNESS_FAQ } from '../data/initialData.js';

let activeSubTab = 'mood'; // 'mood', 'breathing', 'meditation', 'gratitude', 'sleep', 'assessment', 'resources'

// Breathing exercise timer variables
let breathingInterval = null;
let breathingPhase = 'idle'; // 'inhale', 'hold', 'exhale'
let breathingCycleCount = 0;
let breathingSecondsLeft = 0;

// Meditation timer variables
let meditationInterval = null;
let meditationSecondsLeft = 0;
let meditationTotalSeconds = 300;
let isMeditationActive = false;

export function renderHealth(container) {
  renderMentalHealth(container);
}

export function renderMentalHealth(container) {
  const { mentalHealth, todayLogs } = state.data;

  function render() {
    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Header Banner -->
        <div class="card-gradient-teal rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
          <div class="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-white/10 blur-2xl"></div>
          <div class="relative z-10 max-w-2xl space-y-2">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              🌿 Student Mental Wellness
            </span>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('mhTitle')}</h2>
            <p class="text-xs sm:text-sm text-teal-100 font-medium leading-relaxed">${t('mhSubtitle')}</p>
          </div>
        </div>

        <!-- Sub-Tab Navigation Bar -->
        <div class="horizontal-scrollbar flex items-center gap-2 pb-2">
          ${[
            { id: 'mood', icon: '😊', label: t('tabMood') },
            { id: 'exercise', icon: '🏃‍♂️', label: t('tabExercise') || 'Exercise & Fitness' },
            { id: 'breathing', icon: '🫁', label: t('tabBreathing') },
            { id: 'meditation', icon: '🧘', label: t('tabMeditation') },
            { id: 'gratitude', icon: '📝', label: t('tabGratitude') },
            { id: 'sleep', icon: '🌙', label: t('tabSleep') },
            { id: 'assessment', icon: '📊', label: t('tabAssessment') },
            { id: 'resources', icon: '🏥', label: t('tabResources') }
          ].map(tab => `
            <button class="subtab-btn flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition ${activeSubTab === tab.id ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'}" data-tab="${tab.id}">
              <span>${tab.icon}</span>
              <span>${tab.label}</span>
            </button>
          `).join('')}
        </div>

        <!-- Dynamic Subtab Content -->
        <div id="mh-tab-content">
          ${renderActiveSubTabContent()}
        </div>

      </div>
    `;

    attachEvents();
  }

  function renderActiveSubTabContent() {
    switch (activeSubTab) {
      case 'mood':
        return renderMoodTracker();
      case 'exercise':
        return renderExerciseTracker();
      case 'breathing':
        return renderBreathingExercise();
      case 'meditation':
        return renderGuidedMeditation();
      case 'gratitude':
        return renderGratitudeJournal();
      case 'sleep':
        return renderSleepTracker();
      case 'assessment':
        return renderWellnessAssessment();
      case 'resources':
        return renderCampusResources();
      default:
        return renderMoodTracker();
    }
  }

  // --- 1. MOOD TRACKER ---
  function renderMoodTracker() {
    const moodLog = state.data.mentalHealth?.moodLog || [];

    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Left: Log Mood Form -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>😊</span>
              <span>${t('logMoodBtn')}</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">${t('howAreYouFeeling')}</p>
          </div>

          <div class="grid grid-cols-5 gap-2">
            ${[
              { mood: 'happy', icon: '😊', label: t('moodHappy'), color: 'hover:border-amber-400' },
              { mood: 'calm', icon: '😌', label: t('moodCalm'), color: 'hover:border-teal-400' },
              { mood: 'neutral', icon: '😐', label: t('moodNeutral'), color: 'hover:border-slate-400' },
              { mood: 'anxious', icon: '😟', label: t('moodAnxious'), color: 'hover:border-orange-400' },
              { mood: 'sad', icon: '😢', label: t('moodSad'), color: 'hover:border-rose-400' }
            ].map(m => `
              <button class="mood-select-btn p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent ${m.color} text-center flex flex-col items-center gap-1 transition ${state.data.todayLogs.mood === m.mood ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/30' : ''}" data-mood="${m.mood}">
                <span class="text-2xl">${m.icon}</span>
                <span class="text-[10px] font-bold text-slate-700 dark:text-slate-300 leading-tight">${m.label.split(' ')[0]}</span>
              </button>
            `).join('')}
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Personal Reflection / Notes</label>
            <textarea id="input-mood-note" rows="3" placeholder="${t('moodNotesPlaceholder')}" 
              class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-teal-500 outline-none transition resize-none text-slate-800 dark:text-slate-100">${state.data.todayLogs.moodNote || ''}</textarea>
          </div>

          <button id="btn-save-mood" class="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-lg shadow-teal-600/30 transition flex items-center justify-center gap-2">
            <span>✨</span>
            <span>${t('logMoodBtn')} (+15 XP)</span>
          </button>
        </div>

        <!-- Right 2 Cols: Mood Timeline & History -->
        <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>📈</span>
              <span>${t('moodHistory')}</span>
            </h3>
            <span class="text-xs font-bold text-teal-600 dark:text-teal-400">${moodLog.length} Total Logs</span>
          </div>

          <div class="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            ${moodLog.length > 0 ? moodLog.map(m => {
              const moodIcons = { happy: '😊', calm: '😌', neutral: '😐', anxious: '😟', sad: '😢' };
              const dateStr = new Date(m.timestamp).toLocaleDateString('en-MY', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
              return `
                <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-start justify-between gap-4">
                  <div class="flex items-start gap-3">
                    <span class="text-2xl">${moodIcons[m.mood] || '😊'}</span>
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="text-xs font-black uppercase text-slate-800 dark:text-white">${m.mood}</span>
                        <span class="text-[10px] text-slate-400">${dateStr}</span>
                      </div>
                      ${m.note ? `<p class="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium italic">"${m.note}"</p>` : ''}
                    </div>
                  </div>
                  <span class="px-2 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 text-[10px] font-bold">
                    Recorded
                  </span>
                </div>
              `;
            }).join('') : `
              <div class="p-8 text-center text-xs text-slate-400">
                🌱 No mood logs yet. Take 10 seconds to record your mood today!
              </div>
            `}
          </div>
        </div>

      </div>
    `;
  }

  // --- 2. 4-7-8 BREATHING EXERCISE ---
  function renderBreathingExercise() {
    return `
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-2xl mx-auto space-y-8">
        <div>
          <span class="px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 text-xs font-bold">
            Vagus Nerve Stimulation
          </span>
          <h3 class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-2">${t('breathingTitle')}</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-lg mx-auto leading-relaxed">${t('breathingDesc')}</p>
        </div>

        <!-- Animated Breathing Visualizer Circle -->
        <div class="relative w-60 h-60 mx-auto flex items-center justify-center">
          <div id="breathing-circle-outer" class="w-48 h-48 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center text-white shadow-2xl transition-all duration-1000 transform">
            <div class="text-center space-y-1">
              <span id="breathing-phase-text" class="text-lg font-black tracking-wide uppercase">Ready</span>
              <div id="breathing-timer-text" class="text-3xl font-black">4-7-8</div>
            </div>
          </div>
        </div>

        <!-- Controls & Metrics -->
        <div class="space-y-4">
          <div class="flex items-center justify-center gap-6 text-xs font-bold text-slate-500 dark:text-slate-400">
            <span>${t('cyclesCompleted')}: <strong id="breathing-cycle-val" class="text-teal-600 dark:text-teal-400 text-sm">${state.data.mentalHealth?.breathingCyclesCompleted || 0}</strong></span>
          </div>

          <div class="flex justify-center gap-3">
            <button id="btn-start-breathing" class="py-3 px-8 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-lg shadow-teal-600/30 transition">
              ${t('startExercise')}
            </button>
            <button id="btn-stop-breathing" class="py-3 px-6 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition hidden">
              ${t('stopExercise')}
            </button>
          </div>
        </div>

      </div>
    `;
  }

  // --- 3. GUIDED MEDITATION ---
  function renderGuidedMeditation() {
    return `
      <div class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div class="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-teal-500 transition">
            <span class="text-3xl">☕</span>
            <div>
              <h4 class="text-sm font-black text-slate-900 dark:text-white">${t('med5min')}</h4>
              <p class="text-xs text-slate-400 mt-1">Quick mental reboot between lectures to release screen tension.</p>
            </div>
            <button class="btn-start-med w-full py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 font-bold text-xs hover:bg-teal-100 transition" data-duration="300">
              Start 5-Min Reset
            </button>
          </div>

          <div class="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-teal-500 transition">
            <span class="text-3xl">🌊</span>
            <div>
              <h4 class="text-sm font-black text-slate-900 dark:text-white">${t('med10min')}</h4>
              <p class="text-xs text-slate-400 mt-1">Alpha-wave tranquility to dissolve academic anxiety and regain focus.</p>
            </div>
            <button class="btn-start-med w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs shadow-md shadow-teal-600/30 hover:bg-teal-700 transition" data-duration="600">
              Start 10-Min Session
            </button>
          </div>

          <div class="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-teal-500 transition">
            <span class="text-3xl">🌌</span>
            <div>
              <h4 class="text-sm font-black text-slate-900 dark:text-white">${t('med15min')}</h4>
              <p class="text-xs text-slate-400 mt-1">Comprehensive body scan before bedtime for deep restful sleep.</p>
            </div>
            <button class="btn-start-med w-full py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 font-bold text-xs hover:bg-teal-100 transition" data-duration="900">
              Start 15-Min Body Scan
            </button>
          </div>

        </div>

        <!-- Meditation Active Screen Modal / Overlay -->
        <div id="meditation-player-box" class="p-8 rounded-3xl bg-slate-900 text-white text-center space-y-6 hidden">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold">
            <span class="animate-pulse">●</span> Mindful Meditation In Progress
          </div>
          <div id="meditation-countdown" class="text-5xl font-black tracking-wider text-teal-300">05:00</div>
          <p class="text-xs text-slate-400 max-w-md mx-auto">Close your eyes, relax your shoulders, and breathe naturally. Let go of academic worries.</p>
          <div class="flex justify-center gap-4">
            <button id="btn-stop-meditation" class="py-2.5 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition">
              End Session
            </button>
          </div>
        </div>

      </div>
    `;
  }

  // --- 4. GRATITUDE JOURNAL ---
  function renderGratitudeJournal() {
    const gratitudeLog = state.data.mentalHealth?.gratitudeLog || [];

    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>📝</span>
              <span>Daily Gratitude Reflection</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">${t('gratitudePrompt')}</p>
          </div>

          <textarea id="input-gratitude-text" rows="5" placeholder="${t('gratitudePlaceholder')}"
            class="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-teal-500 outline-none transition resize-none text-slate-800 dark:text-slate-100"></textarea>

          <button id="btn-save-gratitude" class="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-lg shadow-teal-600/30 transition flex items-center justify-center gap-2">
            <span>✨</span>
            <span>${t('saveGratitude')} (+30 XP)</span>
          </button>
        </div>

        <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>📖</span>
            <span>${t('gratitudeHistory')}</span>
          </h3>

          <div class="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            ${gratitudeLog.length > 0 ? gratitudeLog.map(g => `
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-1.5">
                <span class="text-[10px] font-bold text-teal-600 dark:text-teal-400 block">
                  ${new Date(g.timestamp).toLocaleDateString('en-MY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
                <p class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">${g.text}</p>
              </div>
            `).join('') : `
              <div class="p-8 text-center text-xs text-slate-400">
                ✨ No journal entries yet. What brought a smile to your face today?
              </div>
            `}
          </div>
        </div>

      </div>
    `;
  }

  // --- 5. SLEEP TRACKER ---
  function renderSleepTracker() {
    const todayLogs = state.data.todayLogs;

    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>🌙</span>
            <span>Sleep Check-in</span>
          </h3>

          <div class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Hours Slept</label>
              <input type="number" id="input-sleep-hours" step="0.5" value="${todayLogs.sleepHours || 7.5}" min="0" max="18"
                class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Bedtime</label>
                <input type="time" id="input-bed-time" value="${todayLogs.bedTime || '23:30'}"
                  class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Wake Time</label>
                <input type="time" id="input-wake-time" value="${todayLogs.wakeTime || '07:00'}"
                  class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Quality Rating (1-5)</label>
              <select id="input-sleep-quality" class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100">
                <option value="5" ${todayLogs.sleepQuality === 5 ? 'selected' : ''}>⭐⭐⭐⭐⭐ 5 - Fully Restored & Energized</option>
                <option value="4" ${todayLogs.sleepQuality === 4 ? 'selected' : ''}>⭐⭐⭐⭐ 4 - Well Rested</option>
                <option value="3" ${todayLogs.sleepQuality === 3 ? 'selected' : ''}>⭐⭐⭐ 3 - Normal</option>
                <option value="2" ${todayLogs.sleepQuality === 2 ? 'selected' : ''}>⭐⭐ 2 - Slightly Fatigued</option>
                <option value="1" ${todayLogs.sleepQuality === 1 ? 'selected' : ''}>⭐ 1 - Restless / Insomnia</option>
              </select>
            </div>

            <button id="btn-save-sleep" class="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-lg shadow-teal-600/30 transition">
              Log Sleep (+25 XP)
            </button>
          </div>
        </div>

        <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>💡</span>
            <span>Circadian Sleep Guidelines for Students</span>
          </h3>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div class="p-4 rounded-2xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/40 space-y-1">
              <span class="text-xl">📱</span>
              <h4 class="text-xs font-bold text-slate-800 dark:text-white">Cut Blue Light 45m Before Bed</h4>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Blue light from phones delays melatonin secretion by up to 90 minutes.</p>
            </div>

            <div class="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 space-y-1">
              <span class="text-xl">☕</span>
              <h4 class="text-xs font-bold text-slate-800 dark:text-white">Caffeine Cutoff at 3 PM</h4>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Caffeine has a 6-hour half-life that degrades deep slow-wave restorative sleep.</p>
            </div>

            <div class="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 space-y-1">
              <span class="text-xl">🌅</span>
              <h4 class="text-xs font-bold text-slate-800 dark:text-white">Morning Sunlight Exposure</h4>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">10 mins of sunlight resets your master circadian clock for sharper morning lectures.</p>
            </div>

            <div class="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1">
              <span class="text-xl">🌡️</span>
              <h4 class="text-xs font-bold text-slate-800 dark:text-white">Optimal Room Temperature</h4>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Keep dorm rooms well-ventilated and cool (around 22-24°C) for deep rest.</p>
            </div>
          </div>
        </div>

      </div>
    `;
  }

  // --- 6. WELLNESS ASSESSMENT ---
  function renderWellnessAssessment() {
    return `
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm max-w-3xl mx-auto space-y-6">
        <div>
          <span class="px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 text-xs font-bold">
            Self-Reflection Quiz
          </span>
          <h3 class="text-xl font-black text-slate-900 dark:text-white mt-2">Student Stress & Well-Being Assessment</h3>
          <p class="text-xs text-slate-400 mt-1">Answer 4 quick questions to check your current mental workload and receive actionable advice.</p>
        </div>

        <form id="form-assessment" class="space-y-4">
          <div class="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">1. How often did you feel overwhelmed by academic deadlines this week?</label>
            <div class="flex flex-wrap gap-2">
              <label class="text-xs flex items-center gap-1.5"><input type="radio" name="q1" value="1" required /> Rarely / Never</label>
              <label class="text-xs flex items-center gap-1.5 ml-4"><input type="radio" name="q1" value="2" /> Sometimes</label>
              <label class="text-xs flex items-center gap-1.5 ml-4"><input type="radio" name="q1" value="3" /> Very Often</label>
            </div>
          </div>

          <div class="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">2. Have you been able to take restful breaks away from screens?</label>
            <div class="flex flex-wrap gap-2">
              <label class="text-xs flex items-center gap-1.5"><input type="radio" name="q2" value="3" required /> Yes, regularly</label>
              <label class="text-xs flex items-center gap-1.5 ml-4"><input type="radio" name="q2" value="2" /> Occasionally</label>
              <label class="text-xs flex items-center gap-1.5 ml-4"><input type="radio" name="q2" value="1" /> Rarely / Screen fatigue</label>
            </div>
          </div>

          <div class="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">3. How is your daily physical movement & hydration?</label>
            <div class="flex flex-wrap gap-2">
              <label class="text-xs flex items-center gap-1.5"><input type="radio" name="q3" value="3" required /> Drinking 2L+ & Active</label>
              <label class="text-xs flex items-center gap-1.5 ml-4"><input type="radio" name="q3" value="2" /> Moderate</label>
              <label class="text-xs flex items-center gap-1.5 ml-4"><input type="radio" name="q3" value="1" /> Low water / Sedentary</label>
            </div>
          </div>

          <button type="submit" class="py-3 px-8 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-lg shadow-teal-600/30 transition">
            Calculate Well-Being Score
          </button>
        </form>

        <div id="assessment-result-box" class="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-xs font-bold text-teal-800 dark:text-teal-200 hidden"></div>
      </div>
    `;
  }

  // --- 7. CAMPUS RESOURCES ---
  function renderCampusResources() {
    return `
      <div class="space-y-6">
        
        <!-- Emergency Crisis Contacts Banner -->
        <div class="p-6 rounded-3xl bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-200 dark:border-rose-800/60 space-y-3">
          <div class="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <span class="text-2xl">🚨</span>
            <h3 class="text-sm font-black uppercase tracking-wider">UPSI Student Crisis & Emergency Hotlines</h3>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div class="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-rose-100 dark:border-rose-900 flex flex-col justify-between">
              <div>
                <h4 class="text-xs font-black text-slate-900 dark:text-white">Unit Kaunseling UPSI</h4>
                <p class="text-[11px] text-slate-500">Bitarasiswa, Kampus Sultan Abdul Jalil</p>
                <span class="text-xs font-black text-rose-600 block mt-1">📞 05-450 6000 (Ext. 6677)</span>
              </div>
              <a href="https://kaunseling.upsi.edu.my" target="_blank" rel="noopener noreferrer" class="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black transition shadow-sm w-fit">
                <span>🌐 kaunseling.upsi.edu.my</span>
                <span>↗</span>
              </a>
            </div>
            <div class="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-rose-100 dark:border-rose-900">
              <h4 class="text-xs font-black text-slate-900 dark:text-white">Talian HEAL (KKM)</h4>
              <p class="text-[11px] text-slate-500">24/7 Mental Health Helpline</p>
              <span class="text-xs font-black text-rose-600 block mt-1">📞 15555 (Toll-Free)</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-rose-100 dark:border-rose-900">
              <h4 class="text-xs font-black text-slate-900 dark:text-white">Talian Kasih</h4>
              <p class="text-[11px] text-slate-500">Psychosocial Support & Welfare</p>
              <span class="text-xs font-black text-rose-600 block mt-1">📞 15999 / WhatsApp 019-2615999</span>
            </div>
          </div>
        </div>

        <!-- FAQs -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>❓</span>
            <span>Frequently Asked Questions</span>
          </h3>

          <div class="space-y-3">
            ${WELLNESS_FAQ.map(faq => {
              const isBm = getLang() === 'ms';
              const qText = isBm ? (faq.questionBm || faq.question) : (faq.questionEn || faq.question);
              const rawAns = isBm ? (faq.answerBm || faq.answer) : (faq.answerEn || faq.answer);
              const formattedAns = rawAns
                .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900 dark:text-white">$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/\n/g, '<br>');
              return `
                <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 space-y-1.5">
                  <h4 class="text-xs font-bold text-slate-800 dark:text-white">${qText}</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${formattedAns}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>

      </div>
    `;
  }

  // --- 8. EXERCISE & FITNESS TRACKER ---
  function renderExerciseTracker() {
    const exerciseList = state.data.mentalHealth?.exerciseLog || [];
    const activeMinutes = state.data.todayLogs?.exerciseMinutes || 0;
    const caloriesBurned = state.data.todayLogs?.caloriesBurned || 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const todayCount = exerciseList.filter(e => e.date === todayStr).length;

    // Daily Goal progress (30 mins recommended) + Fitness Level stats
    const goalPercent = Math.min(100, Math.round((activeMinutes / 30) * 100));
    const fitLvl = state.data.profile?.fitnessLevel || 1;
    const fitXp = state.data.profile?.fitnessXp || 0;
    const nextFitXp = state.getFitnessXpForNextLevel(fitLvl);
    const fitXpPct = Math.min(100, Math.round((fitXp / nextFitXp) * 100));

    const presets = [
      {
        id: 'tasik_jog',
        icon: '🏃‍♂️',
        title: 'Tasik UPSI Scenic Jog',
        typeName: 'Jogging / Running',
        type: 'jogging',
        duration: 30,
        intensity: 'medium',
        calories: 225,
        location: 'Tasik UPSI & Padang KSAJ',
        color: 'from-amber-500 to-orange-600'
      },
      {
        id: 'ksas_walk',
        icon: '🚶‍♂️',
        title: 'Campus Walk & KSAS Route',
        typeName: 'Campus Walking',
        type: 'walking',
        duration: 20,
        intensity: 'low',
        calories: 100,
        location: 'Kampus Sultan Azlan Shah (KSAS)',
        color: 'from-emerald-500 to-teal-600'
      },
      {
        id: 'pusat_sukan_badminton',
        icon: '🏸',
        title: 'Pusat Sukan Badminton Match',
        typeName: 'Badminton / Racket',
        type: 'badminton',
        duration: 45,
        intensity: 'high',
        calories: 380,
        location: 'Pusat Sukan UPSI',
        color: 'from-blue-500 to-indigo-600'
      },
      {
        id: 'kuo_gym',
        icon: '🏋️‍♂️',
        title: 'KUO / KHAR Gym Session',
        typeName: 'Strength Training',
        type: 'gym',
        duration: 40,
        intensity: 'high',
        calories: 320,
        location: 'Gymnasium Kolej Ungku Omar',
        color: 'from-purple-500 to-pink-600'
      },
      {
        id: 'stadium_futsal',
        icon: '⚽',
        title: 'Stadium UPSI Futsal Game',
        typeName: 'Futsal / Football',
        type: 'football',
        duration: 45,
        intensity: 'high',
        calories: 400,
        location: 'Stadium UPSI / Padang Sintetik',
        color: 'from-teal-500 to-cyan-600'
      },
      {
        id: 'yoga_stretch',
        icon: '🧘',
        title: 'Morning Yoga & Flexibility',
        typeName: 'Yoga & Stretching',
        type: 'yoga',
        duration: 25,
        intensity: 'low',
        calories: 110,
        location: 'Kolej Harun Aminurrashid (KHAR)',
        color: 'from-rose-500 to-rose-600'
      }
    ];

    const getActivityIcon = (type) => {
      switch (type) {
        case 'jogging': return '🏃‍♂️';
        case 'walking': return '🚶‍♂️';
        case 'badminton': return '🏸';
        case 'gym': return '🏋️‍♂️';
        case 'football': return '⚽';
        case 'cycling': return '🚴‍♂️';
        case 'swimming': return '🏊‍♂️';
        case 'yoga': return '🧘';
        case 'basketball': return '🏀';
        default: return '⚡';
      }
    };

    return `
      <div class="space-y-8 animate-fadeIn">
        
        <!-- Summary Stats Grid -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Active Minutes -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${t('todaysActiveMinutes')}</span>
              <span class="p-2 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 text-lg">⏱️</span>
            </div>
            <div class="mt-3">
              <div class="flex items-baseline gap-1">
                <span class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${activeMinutes}</span>
                <span class="text-xs text-slate-400 font-bold">/ 30 min</span>
              </div>
              <div class="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                <div class="bg-teal-500 h-full rounded-full transition-all duration-500" style="width: ${goalPercent}%"></div>
              </div>
            </div>
          </div>

          <!-- Calories Burned -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${t('todaysCaloriesBurned')}</span>
              <span class="p-2 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 text-lg">🔥</span>
            </div>
            <div class="mt-3">
              <div class="flex items-baseline gap-1">
                <span class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${caloriesBurned}</span>
                <span class="text-xs text-slate-400 font-bold">kcal</span>
              </div>
              <p class="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1">
                ${caloriesBurned >= 300 ? '⚡ Great energy expenditure!' : '🎯 Target: ~300+ kcal daily'}
              </p>
            </div>
          </div>

          <!-- Workouts Logged Today -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${t('workoutsLogged')}</span>
              <span class="p-2 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-lg">🏆</span>
            </div>
            <div class="mt-3">
              <div class="flex items-baseline gap-1">
                <span class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${todayCount}</span>
                <span class="text-xs text-slate-400 font-bold">today (${exerciseList.length} total)</span>
              </div>
              <p class="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                +50 XP & +20 Coins per log
              </p>
            </div>
          </div>

          <!-- Fitness Level & Athlete Progress -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400">Fitness Level</span>
              <span class="p-2 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-lg">💪</span>
            </div>
            <div class="mt-3">
              <div class="flex items-baseline justify-between gap-1">
                <span class="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">Fit Lvl ${fitLvl}</span>
                <span class="text-[11px] text-slate-400 font-bold">${fitXp} / ${nextFitXp} Fit XP</span>
              </div>
              <div class="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                <div class="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500" style="width: ${fitXpPct}%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 1-Click UPSI Campus Presets -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>📍</span>
                <span>${t('quickPresets')}</span>
              </h3>
              <p class="text-xs text-slate-500 mt-0.5">Quickly log popular UPSI routes and college sports facilities with pre-calculated metrics</p>
            </div>
            <span class="hidden sm:inline-flex px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 text-[11px] font-black rounded-full">
              Instant 1-Click
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${presets.map(p => `
              <button 
                class="preset-workout-card text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-400 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 transition-all group flex flex-col justify-between"
                data-type="${p.type}"
                data-typename="${p.typeName}"
                data-title="${p.title}"
                data-duration="${p.duration}"
                data-intensity="${p.intensity}"
                data-calories="${p.calories}"
                data-location="${p.location}"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr ${p.color} text-white flex items-center justify-center text-lg shadow-sm flex-shrink-0">
                    ${p.icon}
                  </div>
                  <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${p.intensity === 'high' ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400' : p.intensity === 'medium' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400' : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400'}">
                    ${p.intensity}
                  </span>
                </div>
                <div class="mt-3">
                  <h4 class="text-xs font-black text-slate-800 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    ${p.title}
                  </h4>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                    <span>📍</span> ${p.location}
                  </p>
                </div>
                <div class="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  <span>⏱️ ${p.duration} mins</span>
                  <span class="text-teal-600 dark:text-teal-400">🔥 ~${p.calories} kcal</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Main 2-Column Section: Form on Left, History on Right -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <!-- Left: Custom Workout Form (5 cols) -->
          <div class="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div>
              <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>➕</span>
                <span>${t('logExerciseBtn')}</span>
              </h3>
              <p class="text-xs text-slate-500 mt-0.5">Customize and log your physical activity around campus</p>
            </div>

            <form id="form-log-exercise" class="space-y-4">
              <!-- Workout Title -->
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Workout / Activity Name
                </label>
                <input 
                  type="text" 
                  id="input-ex-title" 
                  class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-white"
                  placeholder="e.g. Evening Jog around Tasik UPSI"
                  value="Evening Jog around Tasik UPSI"
                  required
                />
              </div>

              <!-- Activity Type -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    ${t('activityType')}
                  </label>
                  <select 
                    id="input-ex-type" 
                    class="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-white"
                  >
                    <option value="jogging" data-rate="8.0" data-name="Jogging / Running">🏃 Jogging / Running</option>
                    <option value="walking" data-rate="4.5" data-name="Campus Walking">🚶 Campus Walking</option>
                    <option value="badminton" data-rate="8.5" data-name="Badminton">🏸 Badminton Match</option>
                    <option value="gym" data-rate="7.0" data-name="Gym / Weights">🏋️ Gym & Weightlifting</option>
                    <option value="football" data-rate="9.0" data-name="Futsal / Football">⚽ Futsal / Football</option>
                    <option value="cycling" data-rate="7.5" data-name="Campus Cycling">🚴 Campus Cycling</option>
                    <option value="swimming" data-rate="8.5" data-name="Swimming">🏊 Swimming</option>
                    <option value="yoga" data-rate="4.0" data-name="Yoga / Stretch">🧘 Yoga & Stretching</option>
                    <option value="basketball" data-rate="8.0" data-name="Basketball">🏀 Basketball Court</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    ${t('intensity')}
                  </label>
                  <select 
                    id="input-ex-intensity" 
                    class="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-white"
                  >
                    <option value="low">🌱 Low (Casual / Warmup)</option>
                    <option value="medium" selected>⚡ Medium (Steady Pace)</option>
                    <option value="high">🔥 High (Vigorous / Intense)</option>
                  </select>
                </div>
              </div>

              <!-- Campus Location -->
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Campus Location / Facility
                </label>
                <select 
                  id="input-ex-location" 
                  class="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-white"
                >
                  <option value="Tasik UPSI & Padang KSAJ">📍 Tasik UPSI & Padang KSAJ</option>
                  <option value="Kampus Sultan Azlan Shah (KSAS)">📍 Kampus Sultan Azlan Shah (KSAS)</option>
                  <option value="Kampus Sultan Abdul Jalil (KSAJ)">📍 Kampus Sultan Abdul Jalil (KSAJ)</option>
                  <option value="Pusat Sukan UPSI">📍 Pusat Sukan UPSI</option>
                  <option value="Gymnasium Kolej Ungku Omar (KUO)">📍 Gymnasium Kolej Ungku Omar (KUO)</option>
                  <option value="Gymnasium Kolej Harun Aminurrashid (KHAR)">📍 Gymnasium Kolej Harun Aminurrashid (KHAR)</option>
                  <option value="Kolej Za'ba (KZ) Court">📍 Kolej Za'ba (KZ) Court</option>
                  <option value="Dewan Mu'allim UPSI">📍 Dewan Mu'allim UPSI</option>
                  <option value="Off-Campus / Tanjong Malim Area">📍 Off-Campus / Tanjong Malim Area</option>
                </select>
              </div>

              <!-- Duration & Quick Duration Buttons -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    ${t('durationMins')}
                  </label>
                  <span id="ex-duration-display" class="text-xs font-black text-teal-600 dark:text-teal-400">30 mins</span>
                </div>
                <input 
                  type="range" 
                  id="input-ex-duration" 
                  min="5" 
                  max="180" 
                  step="5" 
                  value="30"
                  class="w-full accent-teal-600 cursor-pointer"
                />
                <!-- Quick Duration Presets -->
                <div class="flex items-center gap-2 mt-2">
                  ${[15, 30, 45, 60, 90].map(m => `
                    <button type="button" class="btn-quick-duration flex-1 py-1 text-[10px] font-black rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-900/30 text-slate-600 dark:text-slate-400 transition" data-mins="${m}">
                      ${m}m
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Calories Burned (Auto or Custom) -->
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  ${t('caloriesBurned')}
                </label>
                <div class="relative">
                  <input 
                    type="number" 
                    id="input-ex-calories" 
                    class="w-full pl-4 pr-12 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-white"
                    placeholder="225"
                    value="225"
                  />
                  <span class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">kcal</span>
                </div>
              </div>

              <!-- Reflection Notes -->
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  ${t('exerciseNotes')}
                </label>
                <textarea 
                  id="input-ex-notes" 
                  rows="2" 
                  class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-white placeholder:text-slate-400"
                  placeholder="e.g. 3 laps around the lake with squad, felt energized afterwards!"
                ></textarea>
              </div>

              <button 
                type="submit" 
                class="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs transition shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2"
              >
                <span>🏃‍♂️</span>
                <span>${t('logExerciseBtn')} (+50 XP • +20 🪙)</span>
              </button>
            </form>
          </div>

          <!-- Right: Workout History Timeline (7 cols) -->
          <div class="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>📜</span>
                  <span>${t('recentWorkouts')}</span>
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">Your lifetime fitness sessions and calorie burns</p>
              </div>
              <span class="text-xs font-black text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                ${exerciseList.length} total entries
              </span>
            </div>

            <div class="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              ${exerciseList.length === 0 ? `
                <div class="text-center py-12 px-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
                  <div class="w-14 h-14 mx-auto rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center text-2xl">
                    🏃‍♂️
                  </div>
                  <h4 class="text-xs font-black text-slate-800 dark:text-white">No workouts recorded yet</h4>
                  <p class="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    ${t('noWorkoutsLogged')}
                  </p>
                </div>
              ` : exerciseList.map(item => `
                <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-start justify-between gap-3 group hover:border-teal-500/40 transition">
                  <div class="flex items-start gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center text-lg flex-shrink-0 mt-0.5">
                      ${getActivityIcon(item.type)}
                    </div>
                    <div class="space-y-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <h4 class="text-xs font-black text-slate-900 dark:text-white">${item.title}</h4>
                        <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${item.intensity === 'high' ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400' : item.intensity === 'medium' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400' : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400'}">
                          ${item.intensity || 'medium'}
                        </span>
                      </div>
                      <div class="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex-wrap">
                        <span>⏱️ ${item.durationMins || 30} mins</span>
                        <span>🔥 ${item.calories || 0} kcal</span>
                        ${item.location ? `<span>📍 ${item.location}</span>` : ''}
                      </div>
                      ${item.notes ? `
                        <p class="text-[11px] text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-900/50 p-2 rounded-xl border border-slate-200/50 dark:border-slate-700/50 italic mt-1.5">
                          "${item.notes}"
                        </p>
                      ` : ''}
                      <span class="text-[10px] text-slate-400 font-medium block pt-1">
                        📅 ${item.date} • ${item.time || '18:00'}
                      </span>
                    </div>
                  </div>

                  <!-- Delete Button -->
                  <button 
                    class="btn-delete-exercise text-slate-400 hover:text-rose-500 p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/30 transition flex-shrink-0"
                    data-id="${item.id}"
                    title="Delete workout entry"
                  >
                    🗑️
                  </button>
                </div>
              `).join('')}
            </div>
          </div>

        </div>

      </div>
    `;
  }

  function attachEvents() {
    // Sub-tab switcher
    container.querySelectorAll('.subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        activeSubTab = btn.dataset.tab;
        render();
      });
    });

    // --- Exercise Log Event Handlers ---
    const formExercise = container.querySelector('#form-log-exercise');
    const inputExType = container.querySelector('#input-ex-type');
    const inputExIntensity = container.querySelector('#input-ex-intensity');
    const inputExDuration = container.querySelector('#input-ex-duration');
    const exDurationDisplay = container.querySelector('#ex-duration-display');
    const inputExCalories = container.querySelector('#input-ex-calories');

    function updateCalculatedCalories() {
      if (!inputExType || !inputExIntensity || !inputExDuration || !inputExCalories) return;
      const duration = parseInt(inputExDuration.value) || 30;
      if (exDurationDisplay) exDurationDisplay.textContent = `${duration} mins`;

      const selectedOpt = inputExType.options[inputExType.selectedIndex];
      const baseRate = parseFloat(selectedOpt?.dataset.rate) || 7.5;
      const intensity = inputExIntensity.value;
      const intensityMultiplier = intensity === 'high' ? 1.25 : intensity === 'medium' ? 1.0 : 0.75;
      const calculated = Math.round(duration * baseRate * intensityMultiplier);
      inputExCalories.value = calculated;
    }

    if (inputExType) inputExType.addEventListener('change', updateCalculatedCalories);
    if (inputExIntensity) inputExIntensity.addEventListener('change', updateCalculatedCalories);
    if (inputExDuration) {
      inputExDuration.addEventListener('input', updateCalculatedCalories);
    }

    container.querySelectorAll('.btn-quick-duration').forEach(btn => {
      btn.addEventListener('click', () => {
        const mins = parseInt(btn.dataset.mins) || 30;
        if (inputExDuration) {
          inputExDuration.value = mins;
          updateCalculatedCalories();
          sound.playClick();
        }
      });
    });

    // 1-Click Preset Clicks
    container.querySelectorAll('.preset-workout-card').forEach(card => {
      card.addEventListener('click', () => {
        const preset = {
          type: card.dataset.type,
          typeName: card.dataset.typename,
          title: card.dataset.title,
          durationMins: parseInt(card.dataset.duration) || 30,
          intensity: card.dataset.intensity || 'medium',
          calories: parseInt(card.dataset.calories) || 200,
          location: card.dataset.location || 'UPSI Campus',
          notes: 'Logged via 1-Click Campus Preset'
        };
        state.logExercise(preset);
        render();
      });
    });

    // Custom Exercise Submit
    if (formExercise) {
      formExercise.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedOpt = inputExType.options[inputExType.selectedIndex];
        const exerciseData = {
          title: container.querySelector('#input-ex-title').value || 'Campus Workout Session',
          type: inputExType.value,
          typeName: selectedOpt?.dataset.name || 'Workout',
          intensity: inputExIntensity.value,
          location: container.querySelector('#input-ex-location').value,
          durationMins: parseInt(inputExDuration.value) || 30,
          calories: parseInt(inputExCalories.value) || 200,
          notes: container.querySelector('#input-ex-notes').value || ''
        };
        state.logExercise(exerciseData);
        render();
      });
    }

    // Delete Exercise
    container.querySelectorAll('.btn-delete-exercise').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        if (id) {
          state.deleteExercise(id);
          render();
        }
      });
    });

    // Save Mood
    const btnSaveMood = container.querySelector('#btn-save-mood');
    if (btnSaveMood) {
      btnSaveMood.addEventListener('click', () => {
        const note = container.querySelector('#input-mood-note').value;
        const currentMood = state.data.todayLogs.mood || 'happy';
        state.logMood(currentMood, note);
        sound.playSuccess();
        render();
      });
    }

    container.querySelectorAll('.mood-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.todayLogs.mood = btn.dataset.mood;
        sound.playClick();
        render();
      });
    });

    // Save Gratitude
    const btnSaveGrat = container.querySelector('#btn-save-gratitude');
    if (btnSaveGrat) {
      btnSaveGrat.addEventListener('click', () => {
        const text = container.querySelector('#input-gratitude-text').value;
        if (text) {
          state.logGratitude(text);
          sound.playSuccess();
          render();
        }
      });
    }

    // Save Sleep
    const btnSaveSleep = container.querySelector('#btn-save-sleep');
    if (btnSaveSleep) {
      btnSaveSleep.addEventListener('click', () => {
        const hours = container.querySelector('#input-sleep-hours').value;
        const bedTime = container.querySelector('#input-bed-time').value;
        const wakeTime = container.querySelector('#input-wake-time').value;
        const quality = container.querySelector('#input-sleep-quality').value;
        state.logSleep(hours, quality, bedTime, wakeTime);
        sound.playSuccess();
        render();
      });
    }

    // Breathing Logic (4-7-8)
    const btnStartBreath = container.querySelector('#btn-start-breathing');
    const btnStopBreath = container.querySelector('#btn-stop-breathing');
    const circleOuter = container.querySelector('#breathing-circle-outer');
    const phaseText = container.querySelector('#breathing-phase-text');
    const timerText = container.querySelector('#breathing-timer-text');

    if (btnStartBreath && btnStopBreath) {
      btnStartBreath.addEventListener('click', () => {
        sound.playClick();
        btnStartBreath.classList.add('hidden');
        btnStopBreath.classList.remove('hidden');
        breathingCycleCount = 0;

        function runCycle() {
          // Inhale 4s
          breathingPhase = 'inhale';
          if (phaseText) phaseText.textContent = t('inhale');
          if (circleOuter) circleOuter.style.transform = 'scale(1.4)';
          let count = 4;
          if (timerText) timerText.textContent = count;

          const inTimer = setInterval(() => {
            count--;
            if (timerText) timerText.textContent = count;
            if (count <= 0) {
              clearInterval(inTimer);
              // Hold 7s
              breathingPhase = 'hold';
              if (phaseText) phaseText.textContent = t('hold');
              let holdCount = 7;
              if (timerText) timerText.textContent = holdCount;

              const holdTimer = setInterval(() => {
                holdCount--;
                if (timerText) timerText.textContent = holdCount;
                if (holdCount <= 0) {
                  clearInterval(holdTimer);
                  // Exhale 8s
                  breathingPhase = 'exhale';
                  if (phaseText) phaseText.textContent = t('exhale');
                  if (circleOuter) circleOuter.style.transform = 'scale(1)';
                  let exCount = 8;
                  if (timerText) timerText.textContent = exCount;

                  const exTimer = setInterval(() => {
                    exCount--;
                    if (timerText) timerText.textContent = exCount;
                    if (exCount <= 0) {
                      clearInterval(exTimer);
                      breathingCycleCount++;
                      const cycVal = container.querySelector('#breathing-cycle-val');
                      if (cycVal) cycVal.textContent = breathingCycleCount;
                      
                      if (breathingCycleCount >= 3) {
                        state.logBreathingExercise(3);
                        sound.playSuccess();
                      }
                      runCycle();
                    }
                  }, 1000);
                  breathingInterval = exTimer;
                }
              }, 1000);
              breathingInterval = holdTimer;
            }
          }, 1000);
          breathingInterval = inTimer;
        }

        runCycle();
      });

      btnStopBreath.addEventListener('click', () => {
        clearInterval(breathingInterval);
        btnStartBreath.classList.remove('hidden');
        btnStopBreath.classList.add('hidden');
        if (circleOuter) circleOuter.style.transform = 'scale(1)';
        if (phaseText) phaseText.textContent = 'Ready';
        if (timerText) timerText.textContent = '4-7-8';
      });
    }

    // Guided Meditation Buttons
    container.querySelectorAll('.btn-start-med').forEach(btn => {
      btn.addEventListener('click', () => {
        const dur = parseInt(btn.dataset.duration) || 300;
        meditationTotalSeconds = dur;
        meditationSecondsLeft = dur;
        isMeditationActive = true;
        sound.playAmbient('binaural');

        const playerBox = container.querySelector('#meditation-player-box');
        if (playerBox) playerBox.classList.remove('hidden');

        meditationInterval = setInterval(() => {
          meditationSecondsLeft--;
          const m = String(Math.floor(meditationSecondsLeft / 60)).padStart(2, '0');
          const s = String(meditationSecondsLeft % 60).padStart(2, '0');
          const cd = container.querySelector('#meditation-countdown');
          if (cd) cd.textContent = `${m}:${s}`;

          if (meditationSecondsLeft <= 0) {
            clearInterval(meditationInterval);
            sound.stopAmbient();
            sound.playTimerEnd();
            state.logMeditationSession(Math.round(meditationTotalSeconds / 60));
            render();
          }
        }, 1000);
      });
    });

    const btnStopMed = container.querySelector('#btn-stop-meditation');
    if (btnStopMed) {
      btnStopMed.addEventListener('click', () => {
        clearInterval(meditationInterval);
        sound.stopAmbient();
        render();
      });
    }

    // Assessment Form
    const formAssess = container.querySelector('#form-assessment');
    if (formAssess) {
      formAssess.addEventListener('submit', (e) => {
        e.preventDefault();
        const q1 = parseInt(formAssess.elements['q1'].value) || 1;
        const q2 = parseInt(formAssess.elements['q2'].value) || 1;
        const q3 = parseInt(formAssess.elements['q3'].value) || 1;
        const total = q1 + q2 + q3;

        const resBox = container.querySelector('#assessment-result-box');
        if (resBox) {
          resBox.classList.remove('hidden');
          if (total >= 7) {
            resBox.innerHTML = `🌿 <strong>Healthy Balance!</strong> Your stress management and daily habits are strong. Keep prioritizing hydration and study breaks.`;
          } else if (total >= 5) {
            resBox.innerHTML = `⚠️ <strong>Moderate Workload Fatigue:</strong> Try incorporating 25-minute Pomodoro intervals and 10 minutes of Tasik UPSI fresh air.`;
          } else {
            resBox.innerHTML = `🚨 <strong>High Stress Alert:</strong> Please consider speaking with the UPSI Counseling Unit or practicing the 4-7-8 breathing exercise today.`;
          }
        }
      });
    }
  }

  render();
}
