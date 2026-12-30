/**
 * UPSIConnect+ Pomodoro Focus Room & Group Study Sessions Hub
 * Features:
 * - Solo Focus Room with local non-copyrighted MP3 playback (Lofi, Smooth Jazz, Classical)
 * - Full MP3 transport controls (Play/Pause, Prev/Next, Seek Bar, Live Duration, Volume, Loop/Auto-Next)
 * - Built-in Pomodoro Interval Break Minigames Hub (5 or 10 mins: Wordle, Tetris, Sudoku)
 * - Procedural ambient soundscapes & graded post-study recall quizzes
 * - Collaborative Group Study Sessions (Virtual Study Rooms with Study Squads & Coursemates)
 * - Live synchronized group timer, participant focus status tracking, real-time peer cheers, and +75 XP squad collaboration bonus
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';
import { STUDY_MUSIC_LIBRARY } from '../data/initialData.js';
import { getQuizForSubject } from '../data/quizBank.js';
import { openMinigamesModal } from './minigames.js';

const exploredTracks = new Set();

let activePomoTab = 'solo'; // 'solo' | 'group'
let groupSquadFilter = 'all';
let groupTimerIntervalId = null;

let timerState = {
  mode: 'focus', // 'focus' (25m), 'shortBreak' (5m), 'tenBreak' (10m), 'longBreak' (15m)
  timeLeft: 25 * 60,
  totalTime: 25 * 60,
  isRunning: false,
  intervalId: null,
  customSubject: 'BBI3013 English for Academic Communication',
  activeGenre: 'all', // 'all', 'lofi', 'jazz', 'classical'
  activeTrackId: STUDY_MUSIC_LIBRARY[0]?.id || 'lofi_1',
  isPlayingMusic: false,
  loopSingleTrack: false,
  audioEl: null,
  musicVolume: 0.65,
  currentTimeSec: 0,
  durationSec: 0,
  activeAmbient: 'none',
  selectedBreakMins: 5
};

function formatAudioTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function setActivePomodoroTab(tab) {
  activePomoTab = tab;
}

export function openGroupStudySession(sessionId = null) {
  if (sessionId) {
    state.joinGroupStudySession(sessionId);
  }
  activePomoTab = 'group';
  if (window.navigateToTab) {
    window.navigateToTab('pomodoro');
  }
}
window.openGroupStudySession = openGroupStudySession;

export function renderPomodoro(container) {
  state.ensureGroupStudySessions();

  function getFilteredTracks() {
    const list = STUDY_MUSIC_LIBRARY.filter(
      tr => timerState.activeGenre === 'all' || tr.genre === timerState.activeGenre
    );
    return list.length > 0 ? list : STUDY_MUSIC_LIBRARY;
  }

  function updateAudioProgressDom() {
    const timeLabel = container.querySelector('#pomo-track-time');
    const seekSlider = container.querySelector('#pomo-track-seek');
    if (timeLabel) {
      timeLabel.textContent = `${formatAudioTime(timerState.currentTimeSec)} / ${formatAudioTime(timerState.durationSec)}`;
    }
    if (seekSlider && !seekSlider.dataset.dragging) {
      const pct = timerState.durationSec > 0
        ? Math.min(100, (timerState.currentTimeSec / timerState.durationSec) * 100)
        : 0;
      seekSlider.value = String(pct);
    }
  }

  function startMusicTrack(track) {
    if (!track) return;
    sound.stopProceduralMusic();

    if (timerState.audioEl) {
      try {
        timerState.audioEl.pause();
        timerState.audioEl.src = '';
      } catch (e) {}
      timerState.audioEl = null;
    }

    timerState.activeTrackId = track.id;
    timerState.currentTimeSec = 0;
    timerState.durationSec = 0;

    if (!exploredTracks.has(track.id)) {
      exploredTracks.add(track.id);
      state.progressQuest('wq_music_explorer', 1);
    }

    try {
      const audio = new Audio(track.url);
      audio.preload = 'auto';
      audio.volume = timerState.musicVolume;
      audio.loop = timerState.loopSingleTrack;

      audio.addEventListener('loadedmetadata', () => {
        timerState.durationSec = Number.isFinite(audio.duration) ? audio.duration : 0;
        updateAudioProgressDom();
      });

      audio.addEventListener('timeupdate', () => {
        timerState.currentTimeSec = audio.currentTime || 0;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          timerState.durationSec = audio.duration;
        }
        updateAudioProgressDom();
      });

      audio.addEventListener('ended', () => {
        if (timerState.loopSingleTrack) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
          return;
        }
        const filtered = getFilteredTracks();
        const curIdx = filtered.findIndex(t => t.id === timerState.activeTrackId);
        const nextIdx = (curIdx + 1) % filtered.length;
        const nextTrack = filtered[nextIdx];
        if (nextTrack) {
          startMusicTrack(nextTrack);
          render();
        }
      });

      timerState.audioEl = audio;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Local MP3 playback fallback triggered:', err);
          sound.playProceduralMusic(track.genre || 'lofi');
        });
      }
      timerState.isPlayingMusic = true;
    } catch (e) {
      sound.playProceduralMusic(track.genre || 'lofi');
      timerState.isPlayingMusic = true;
    }
  }

  function stopMusicTrack() {
    if (timerState.audioEl) {
      timerState.audioEl.pause();
    }
    sound.stopProceduralMusic();
    timerState.isPlayingMusic = false;
  }

  function togglePlayPauseMusic(currentTrack) {
    if (timerState.isPlayingMusic) {
      stopMusicTrack();
    } else if (timerState.audioEl && timerState.audioEl.src && timerState.activeTrackId === currentTrack.id) {
      timerState.audioEl.volume = timerState.musicVolume;
      timerState.audioEl.play().catch(() => {
        startMusicTrack(currentTrack);
      });
      timerState.isPlayingMusic = true;
    } else {
      startMusicTrack(currentTrack);
    }
  }

  function render() {
    const activeGroupSession = state.getActiveGroupStudySession();
    const allGroupSessions = state.getGroupStudySessions();
    const liveSessionsCount = allGroupSessions.filter(s => s.status === 'active').length;

    // Solo timer display metrics
    const minutes = Math.floor(timerState.timeLeft / 60);
    const seconds = timerState.timeLeft % 60;
    const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const progressPct = timerState.totalTime > 0
      ? ((timerState.totalTime - timerState.timeLeft) / timerState.totalTime)
      : 0;
    const strokeDashoffset = 628 - (progressPct * 628);

    const currentTrack = STUDY_MUSIC_LIBRARY.find(tr => tr.id === timerState.activeTrackId) || STUDY_MUSIC_LIBRARY[0];
    const filteredTracks = getFilteredTracks();
    const seekPct = timerState.durationSec > 0
      ? Math.min(100, (timerState.currentTimeSec / timerState.durationSec) * 100)
      : 0;

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Header Mode Navigation (Solo Focus vs Group Study Sessions) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button class="pomo-subtab-btn px-4 py-2 rounded-xl text-xs font-black transition ${activePomoTab === 'solo' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}" data-tab="solo">
              🎯 Solo Focus Room
            </button>
            <button class="pomo-subtab-btn px-4 py-2 rounded-xl text-xs font-black transition ${activePomoTab === 'group' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'} flex items-center gap-2" data-tab="group">
              <span>👥 Group Study Sessions</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${activeGroupSession ? 'bg-emerald-500 text-white animate-pulse' : 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300'}">
                ${activeGroupSession ? '🔴 In Session' : `${liveSessionsCount} Active`}
              </span>
            </button>
          </div>

          ${activePomoTab === 'group' && !activeGroupSession ? `
            <button id="btn-top-host-session" class="px-4 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition flex items-center gap-1.5 self-start sm:self-auto">
              <span>⚡</span>
              <span>Host Group Study Session</span>
            </button>
          ` : ''}
        </div>

        ${activePomoTab === 'solo' ? renderSoloFocusView(formattedTime, strokeDashoffset, currentTrack, filteredTracks, seekPct, liveSessionsCount) : ''}
        ${activePomoTab === 'group' ? (activeGroupSession ? renderActiveGroupStudyRoomView(activeGroupSession, currentTrack) : renderGroupStudySessionsHubView(allGroupSessions, liveSessionsCount)) : ''}

        <!-- Post-Study Recall Quiz & Break Launch Modal (Shown on Solo Focus Completion) -->
        <div id="pomo-quiz-modal" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 hidden animate-scaleUp">
          <div class="text-center space-y-1">
            <span class="text-3xl">🎉</span>
            <h3 class="text-lg font-black text-slate-900 dark:text-white">Pomodoro Focus Session Completed!</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Answer this 3-question active recall quiz to earn up to +60 Bonus XP, or jump straight into your interval break minigame!</p>
          </div>

          <div id="pomo-quiz-questions-body" class="space-y-4"></div>
          <div id="pomo-quiz-feedback" class="hidden p-4 rounded-2xl text-center text-xs sm:text-sm font-bold"></div>

          <div class="flex flex-wrap items-center justify-center gap-3">
            <button id="btn-submit-pomo-quiz" class="py-3 px-8 rounded-2xl card-gradient text-white text-xs font-black shadow-lg shadow-red-600/30 transition">
              Submit Quiz & Claim Bonus
            </button>
            <button id="btn-quiz-open-break-5" class="py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md transition">
              🎮 Start 5-Min Break Minigame
            </button>
            <button id="btn-quiz-open-break-10" class="py-3 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black shadow-md transition">
              🎮 Start 10-Min Break Minigame
            </button>
          </div>
        </div>

      </div>
    `;

    attachEvents();
  }

  // 1. SOLO POMODORO VIEW
  function renderSoloFocusView(formattedTime, strokeDashoffset, currentTrack, filteredTracks, seekPct, liveSessionsCount) {
    return `
      <!-- Solo Hero Banner -->
      <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div class="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-white/10 blur-2xl"></div>
        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="max-w-2xl space-y-2">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              ⏱️ Deep Focus, Study Music & Break Minigames
            </span>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('pomoTitle')}</h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
              Boost concentration with built-in non-copyrighted Lofi, Smooth Jazz, and Classical MP3 tracks—then recharge on 5 or 10-minute interval breaks with Wordle, Tetris, and Sudoku.
            </p>
          </div>
          <div class="flex items-center gap-2 flex-wrap self-start md:self-center">
            ${liveSessionsCount > 0 ? `
              <button id="btn-switch-to-group-sprint" class="px-4 py-3 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-black text-xs backdrop-blur-md transition flex items-center gap-1.5 border border-white/25">
                <span>👥</span>
                <span>${liveSessionsCount} Group Sessions Active ❯</span>
              </button>
            ` : ''}
            <button id="btn-hero-open-minigames" class="px-5 py-3 rounded-2xl bg-white text-slate-900 font-black text-xs shadow-lg hover:scale-[1.02] active:scale-95 transition flex items-center gap-2 flex-shrink-0">
              <span class="text-base">🎮</span>
              <span>Break Minigames (${timerState.selectedBreakMins}m)</span>
            </button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        <!-- Left 2 Cols: Main Timer, Subject Picker & Interval Break Minigames -->
        <div class="lg:col-span-2 space-y-6">
          
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center space-y-7">
            
            <!-- Mode Switcher (25m Focus / 5m Break / 10m Break / 15m Long Break) -->
            <div class="flex flex-wrap justify-center gap-1 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button class="pomo-mode-btn py-2 px-4 rounded-xl text-xs font-black transition ${timerState.mode === 'focus' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}" data-mode="focus" data-duration="1500">
                ${t('focusTime')} (25m)
              </button>
              <button class="pomo-mode-btn py-2 px-4 rounded-xl text-xs font-black transition ${timerState.mode === 'shortBreak' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}" data-mode="shortBreak" data-duration="300">
                ${t('shortBreak')} (5m)
              </button>
              <button class="pomo-mode-btn py-2 px-4 rounded-xl text-xs font-black transition ${timerState.mode === 'tenBreak' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}" data-mode="tenBreak" data-duration="600">
                Interval Break (10m)
              </button>
              <button class="pomo-mode-btn py-2 px-4 rounded-xl text-xs font-black transition ${timerState.mode === 'longBreak' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}" data-mode="longBreak" data-duration="900">
                ${t('longBreak')} (15m)
              </button>
            </div>

            <!-- SVG Circular Countdown Progress -->
            <div class="relative w-60 h-60 sm:w-72 sm:h-72 flex items-center justify-center">
              <svg class="w-full h-full transform -rotate-90" viewBox="0 0 220 220">
                <circle cx="110" cy="110" r="100" class="text-slate-100 dark:text-slate-800" stroke-width="10" stroke="currentColor" fill="transparent" />
                <circle id="pomo-progress-ring" cx="110" cy="110" r="100" class="text-red-600 dark:text-red-500 transition-all duration-1000" stroke-width="10" stroke-dasharray="628" stroke-dashoffset="${strokeDashoffset}" stroke-linecap="round" stroke="currentColor" fill="transparent" />
              </svg>

              <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span id="pomo-timer-display" class="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-mono">
                  ${formattedTime}
                </span>
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">
                  ${timerState.mode === 'focus' ? 'Deep Concentration' : 'Mindful Interval Break'}
                </span>
              </div>
            </div>

            <!-- Custom Subject Selection Input Box -->
            <div class="w-full max-w-md text-left">
              <label for="pomo-subject-input" class="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center justify-between">
                <span>📚 Custom Study Focus Area</span>
                <span class="text-[10px] text-slate-400 font-normal">Type your course or topic</span>
              </label>
              <input 
                type="text" 
                id="pomo-subject-input" 
                value="${escapeHtml(timerState.customSubject)}" 
                placeholder="e.g. BBI3013 English, BBM3023 Morfologi, KOM3013 Communication..." 
                class="w-full py-3 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 transition shadow-inner"
              />
            </div>

            <!-- Main Control Buttons -->
            <div class="flex flex-wrap items-center justify-center gap-3">
              <button id="btn-toggle-pomo" class="py-3.5 px-10 rounded-2xl card-gradient text-white text-xs font-black shadow-lg shadow-red-600/30 hover:opacity-95 transition">
                ${timerState.isRunning ? t('pauseTimer') : t('startTimer')}
              </button>
              <button id="btn-reset-pomo" class="py-3.5 px-6 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition">
                ${t('resetTimer')}
              </button>
            </div>

          </div>

          <!-- Pomodoro Interval Break Minigames Card -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xl">🎮</span>
                  <h3 class="text-base font-black text-slate-900 dark:text-white">Pomodoro Interval Break Minigames</h3>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Choose a 5 or 10-minute interval break timer and play built-in cognitive games without leaving your workspace.
                </p>
              </div>

              <!-- 5 or 10 Min Break Duration Selector -->
              <div class="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
                <button class="break-dur-select px-3 py-1.5 rounded-lg text-xs font-black transition ${timerState.selectedBreakMins === 5 ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}" data-mins="5">
                  ⏱️ 5 Min Break
                </button>
                <button class="break-dur-select px-3 py-1.5 rounded-lg text-xs font-black transition ${timerState.selectedBreakMins === 10 ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}" data-mins="10">
                  ⏱️ 10 Min Break
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <button class="launch-minigame-card group p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/25 hover:border-emerald-500 text-left transition flex flex-col justify-between gap-3" data-game="wordle">
                <div class="flex items-center justify-between">
                  <span class="text-2xl">🟩</span>
                  <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">+25 XP</span>
                </div>
                <div>
                  <h4 class="text-sm font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Built-In Wordle</h4>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">5-letter academic & wellness vocabulary challenge.</p>
                </div>
              </button>

              <button class="launch-minigame-card group p-4 rounded-2xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/60 dark:bg-indigo-950/25 hover:border-indigo-500 text-left transition flex flex-col justify-between gap-3" data-game="tetris">
                <div class="flex items-center justify-between">
                  <span class="text-2xl">🕹️</span>
                  <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">+35 XP</span>
                </div>
                <div>
                  <h4 class="text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">Retro Tetris</h4>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Classic spatial block clearer with high score tracker.</p>
                </div>
              </button>

              <button class="launch-minigame-card group p-4 rounded-2xl border border-purple-200 dark:border-purple-900/50 bg-purple-50/60 dark:bg-purple-950/25 hover:border-purple-500 text-left transition flex flex-col justify-between gap-3" data-game="sudoku">
                <div class="flex items-center justify-between">
                  <span class="text-2xl">🔢</span>
                  <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300">+40 XP</span>
                </div>
                <div>
                  <h4 class="text-sm font-black text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">Daily Sudoku</h4>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Number logic puzzle with easy, medium, and hard modes.</p>
                </div>
              </button>
            </div>
          </div>

        </div>

        <!-- Right 1 Col: Local Study Music MP3 Player & Procedural Ambient Soundscapes -->
        <div class="space-y-6">
          
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">🎵</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('studyMusic')}</h3>
              </div>
              <span class="text-[10px] font-bold text-slate-400">Non-Copyrighted MP3</span>
            </div>

            <div class="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              ${[
                { id: 'all', label: 'All' },
                { id: 'lofi', label: 'Lofi' },
                { id: 'jazz', label: 'Jazz' },
                { id: 'classical', label: 'Classical' }
              ].map(g => `
                <button class="music-genre-btn px-2.5 py-1 rounded-lg text-xs font-black transition ${timerState.activeGenre === g.id ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}" data-genre="${g.id}">
                  ${g.label}
                </button>
              `).join('')}
            </div>

            <!-- Active Track Hero Box -->
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-3">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl card-gradient text-white flex items-center justify-center text-xl flex-shrink-0 shadow-md">
                  ${currentTrack.icon}
                </div>
                <div class="min-w-0 flex-1">
                  <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${escapeHtml(currentTrack.title)}</h4>
                  <p class="text-[10px] text-slate-400 truncate">${escapeHtml(currentTrack.artist)}</p>
                  <span class="inline-block mt-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400">
                    ${currentTrack.genreName}
                  </span>
                </div>
              </div>

              <!-- Seek Bar Slider -->
              <div class="space-y-1">
                <input 
                  type="range" 
                  id="pomo-track-seek" 
                  min="0" 
                  max="100" 
                  step="0.1" 
                  value="${seekPct}"
                  class="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-600"
                  aria-label="Track progress"
                />
                <div class="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span id="pomo-track-time">${formatAudioTime(timerState.currentTimeSec)} / ${formatAudioTime(timerState.durationSec)}</span>
                  <span>${timerState.loopSingleTrack ? 'Loop Track' : 'Auto-Next'}</span>
                </div>
              </div>

              <!-- Playback Controls -->
              <div class="flex items-center justify-center gap-3 pt-1">
                <button id="btn-prev-music" class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-sm transition" title="Previous Track">
                  ⏮️
                </button>
                <button id="btn-play-music" class="w-11 h-11 rounded-2xl card-gradient text-white flex items-center justify-center text-base shadow-md hover:scale-105 active:scale-95 transition" title="${timerState.isPlayingMusic ? 'Pause Music' : 'Play Music'}">
                  ${timerState.isPlayingMusic ? '⏸️' : '▶️'}
                </button>
                <button id="btn-next-music" class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-sm transition" title="Next Track">
                  ⏭️
                </button>
                <button id="btn-loop-music" class="w-9 h-9 rounded-xl ${timerState.loopSingleTrack ? 'bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'} flex items-center justify-center text-sm transition" title="Toggle Loop Track / Auto-Next Playlist">
                  ${timerState.loopSingleTrack ? '🔂' : '🔁'}
                </button>
              </div>

              <!-- Volume Bar -->
              <div class="flex items-center gap-2 px-2">
                <button id="btn-mute-music" class="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white" title="Mute / Unmute">
                  ${timerState.musicVolume === 0 ? '🔇' : '🔉'}
                </button>
                <input type="range" id="pomo-volume-slider" min="0" max="1" step="0.02" value="${timerState.musicVolume}" class="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-600" aria-label="Music volume" />
                <span id="pomo-volume-pct" class="text-[10px] font-mono font-bold text-slate-400 w-9 text-right">${Math.round(timerState.musicVolume * 100)}%</span>
              </div>
            </div>

            <!-- Filtered MP3 Playlist -->
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              ${filteredTracks.map((track) => `
                <button class="music-track-item w-full p-2.5 rounded-xl text-left flex items-center justify-between text-xs transition ${timerState.activeTrackId === track.id ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold border border-red-200/50 dark:border-red-800/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'}" data-track-id="${track.id}">
                  <div class="truncate mr-2">
                    <span class="font-bold">${track.icon} ${track.title}</span>
                    <span class="text-[10px] text-slate-400 block truncate">${track.artist}</span>
                  </div>
                  <span class="text-[10px] px-2 py-0.5 rounded-md ${timerState.activeTrackId === track.id && timerState.isPlayingMusic ? 'bg-red-600 text-white font-black' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'} flex-shrink-0">
                    ${timerState.activeTrackId === track.id && timerState.isPlayingMusic ? '▶ Playing' : track.genreName}
                  </span>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Procedural Ambient Soundscapes -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">🌊</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('ambientSounds')}</h3>
              </div>
              <span class="text-[10px] text-slate-400 font-bold">Optional Layer</span>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              ${[
                { id: 'rain', icon: '🌧️', label: 'Rainy Malim' },
                { id: 'binaural', icon: '🧠', label: 'Alpha 10Hz Waves' },
                { id: 'whitenoise', icon: '📻', label: 'Soft Noise' },
                { id: 'cafe', icon: '☕', label: 'Campus Cafe' }
              ].map(amb => `
                <button class="ambient-select-btn p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1 ${timerState.activeAmbient === amb.id ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 font-bold text-amber-600 dark:text-amber-400 shadow-sm' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}" data-ambient="${amb.id}">
                  <span class="text-xl">${amb.icon}</span>
                  <span class="text-[10px] font-bold">${amb.label}</span>
                </button>
              `).join('')}
            </div>
          </div>

        </div>

      </div>
    `;
  }

  // 2. GROUP STUDY SESSIONS HUB (WHEN NO ACTIVE SESSION JOINED)
  function renderGroupStudySessionsHubView(allGroupSessions, liveSessionsCount) {
    const filteredSessions = allGroupSessions.filter(s => groupSquadFilter === 'all' || s.groupId === groupSquadFilter);
    const groups = state.data?.groups || [];

    return `
      <div class="space-y-6">
        <!-- Group Study Hero Banner -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl space-y-4">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="space-y-2 max-w-2xl">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
                  👥 Synchronized Focus Sprints
                </span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-black">
                  ● ${liveSessionsCount} Live Study Rooms Active
                </span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight">Collaborative Group Study Sessions</h2>
              <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
                Study synchronously with coursemates from your residential colleges and faculty squads. Share real-time focus goals, send instant cheers, and earn +75 XP and squad leaderboard points together!
              </p>
            </div>
            <button id="btn-hero-host-session" class="px-5 py-3 rounded-2xl bg-white text-slate-900 font-black text-xs shadow-lg hover:scale-[1.02] active:scale-95 transition flex items-center gap-2 flex-shrink-0">
              <span class="text-base">⚡</span>
              <span>Host Group Study Session</span>
            </button>
          </div>

          <!-- 4 KPI Metrics -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div class="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <span class="text-[10px] font-bold text-rose-200 uppercase tracking-wider block">Live Rooms</span>
              <span class="text-lg sm:text-xl font-black">${liveSessionsCount} Active</span>
            </div>
            <div class="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <span class="text-[10px] font-bold text-rose-200 uppercase tracking-wider block">Studying Now</span>
              <span class="text-lg sm:text-xl font-black">👥 ${allGroupSessions.reduce((acc, s) => acc + (s.status === 'active' ? s.participants.length : 0), 0)} Scholars</span>
            </div>
            <div class="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <span class="text-[10px] font-bold text-rose-200 uppercase tracking-wider block">Group Bonus</span>
              <span class="text-lg sm:text-xl font-black text-yellow-200">+75 XP + 25 Squad XP</span>
            </div>
            <div class="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <span class="text-[10px] font-bold text-rose-200 uppercase tracking-wider block">Completed Today</span>
              <span class="text-lg sm:text-xl font-black">${state.data?.todayLogs?.pomodoroSessions || 0} Sprints</span>
            </div>
          </div>
        </div>

        <!-- Filter by Squad -->
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="horizontal-scrollbar flex items-center gap-2 pb-2 max-w-full">
            <button class="filter-squad-btn px-4 py-2 rounded-xl text-xs font-black transition ${groupSquadFilter === 'all' ? 'bg-red-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}" data-group="all">
              All Squads (${allGroupSessions.length})
            </button>
            ${groups.map(g => {
              const count = allGroupSessions.filter(s => s.groupId === g.id).length;
              return `
                <button class="filter-squad-btn px-4 py-2 rounded-xl text-xs font-black transition whitespace-nowrap flex items-center gap-1.5 ${groupSquadFilter === g.id ? 'bg-red-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}" data-group="${g.id}">
                  <span>${g.avatar}</span>
                  <span>${escapeHtml(g.name.split(' ')[0])}</span>
                  <span class="text-[10px] opacity-75 font-mono">(${count})</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Grid of Active Study Sessions -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${filteredSessions.length > 0 ? filteredSessions.map(sess => {
            const minsRemaining = Math.max(0, Math.ceil(sess.secondsRemaining / 60));
            const pCount = (sess.participants || []).length;
            const latestCheer = (sess.cheers || [])[sess.cheers.length - 1];
            return `
              <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 ${sess.status === 'active' ? 'border-red-500/40 dark:border-red-500/30 shadow-md hover:border-red-500' : 'border-slate-200 dark:border-slate-800'} transition flex flex-col justify-between space-y-4">
                <div class="space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2.5">
                      <span class="text-3xl">${sess.groupAvatar || '📚'}</span>
                      <div>
                        <h4 class="text-xs font-black text-slate-800 dark:text-white line-clamp-1">${escapeHtml(sess.groupName)}</h4>
                        <span class="text-[10px] font-bold text-red-600 dark:text-red-400">Host: ${escapeHtml(sess.host?.name || 'Scholar')}</span>
                      </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-black ${sess.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300/40' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">
                      ${sess.status === 'active' ? '● In Sprint' : 'Completed'}
                    </span>
                  </div>

                  <div>
                    <h3 class="text-sm font-black text-slate-900 dark:text-white">${escapeHtml(sess.title)}</h3>
                    <span class="inline-block mt-1 px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-700 dark:text-slate-300">
                      📖 ${escapeHtml(sess.subject)}
                    </span>
                  </div>

                  <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-1">
                    <span class="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">🎯 Session Milestone</span>
                    <p class="text-xs font-medium text-slate-700 dark:text-slate-300 italic">"${escapeHtml(sess.goal)}"</p>
                  </div>

                  <!-- Participants Facepile -->
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                      <span>👥 ${pCount} Studying Together</span>
                      <span class="font-mono text-red-600 dark:text-red-400">⏱️ ${minsRemaining}m remaining</span>
                    </div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      ${(sess.participants || []).slice(0, 4).map(p => `
                        <div class="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-sm shadow-sm" title="${escapeHtml(p.name)}: ${escapeHtml(p.status)}">
                          ${p.avatar || '👨‍🎓'}
                        </div>
                      `).join('')}
                      ${pCount > 4 ? `
                        <div class="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black flex items-center justify-center">
                          +${pCount - 4}
                        </div>
                      ` : ''}
                    </div>
                  </div>

                  ${latestCheer ? `
                    <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate font-medium bg-amber-50/60 dark:bg-amber-950/20 px-3 py-1.5 rounded-xl border border-amber-200/50 dark:border-amber-900/30">
                      💬 <strong>${escapeHtml(latestCheer.sender)}:</strong> ${escapeHtml(latestCheer.text)}
                    </div>
                  ` : ''}
                </div>

                <div class="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button class="btn-join-session-card w-full py-3 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition flex items-center justify-center gap-1.5" data-session-id="${sess.id}">
                    <span>⚡ Join Study Session</span>
                    <span class="text-[10px] opacity-80">(+75 XP)</span>
                  </button>
                </div>
              </div>
            `;
          }).join('') : `
            <div class="col-span-full p-12 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-3">
              <span class="text-4xl block">👥</span>
              <h4 class="text-base font-black text-slate-800 dark:text-white">No Active Sessions in this Squad</h4>
              <p class="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Be the first scholar to rally your classmates! Host a synchronized 25-minute focus sprint now.
              </p>
              <button id="btn-empty-host-session" class="px-5 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition">
                ⚡ Host New Group Study Session
              </button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // 3. ACTIVE LIVE SYNCHRONIZED GROUP FOCUS ROOM VIEW
  function renderActiveGroupStudyRoomView(activeGroupSession, currentTrack) {
    const mins = Math.floor((activeGroupSession.secondsRemaining || 0) / 60);
    const secs = (activeGroupSession.secondsRemaining || 0) % 60;
    const groupFormattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const totalSecs = activeGroupSession.totalSeconds || 1500;
    const remSecs = activeGroupSession.secondsRemaining || 0;
    const groupProgressPct = totalSecs > 0 ? (totalSecs - remSecs) / totalSecs : 0;
    const groupStrokeDashoffset = 628 - (groupProgressPct * 628);

    const userId = state.currentUser?.id || 'self';
    const myParticipant = (activeGroupSession.participants || []).find(p => p.isUser || p.id === userId);

    return `
      <div class="space-y-6 animate-scaleUp">
        
        <!-- Active Room Header -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center gap-3 min-w-0">
            <span class="text-4xl flex-shrink-0">${activeGroupSession.groupAvatar || '📚'}</span>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black border border-emerald-300/40 flex items-center gap-1">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  Synchronized Group Sprint Live
                </span>
                <span class="text-xs font-bold text-slate-400">${escapeHtml(activeGroupSession.groupName)}</span>
              </div>
              <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">${escapeHtml(activeGroupSession.title)}</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 font-semibold truncate">Host: ${escapeHtml(activeGroupSession.host?.name || 'Scholar')} • Course: ${escapeHtml(activeGroupSession.subject)}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 self-stretch md:self-auto justify-end">
            <button id="btn-leave-group-session" class="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 text-slate-600 dark:text-slate-300 text-xs font-black transition">
              👋 Leave Session
            </button>
            <button id="btn-finish-group-session" class="px-5 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition flex items-center gap-1.5">
              <span>🎉 Finish Sprint Together</span>
              <span class="text-[10px] opacity-80">(+75 XP)</span>
            </button>
          </div>
        </div>

        <!-- Room 2-Column Layout -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Left 2 Cols: Synchronized Timer, Personal Status, & Embedded Study Music -->
          <div class="lg:col-span-2 space-y-6">
            
            <!-- Central Synchronized Timer Box -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center space-y-6">
              
              <!-- Live Synchronized SVG Ring -->
              <div class="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                <svg class="w-full h-full transform -rotate-90" viewBox="0 0 220 220">
                  <circle cx="110" cy="110" r="100" class="text-slate-100 dark:text-slate-800" stroke-width="10" stroke="currentColor" fill="transparent" />
                  <circle id="group-progress-ring" cx="110" cy="110" r="100" class="text-red-600 dark:text-red-500 transition-all duration-1000" stroke-width="10" stroke-dasharray="628" stroke-dashoffset="${groupStrokeDashoffset}" stroke-linecap="round" stroke="currentColor" fill="transparent" />
                </svg>

                <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span id="group-timer-display" class="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-mono">
                    ${groupFormattedTime}
                  </span>
                  <span class="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mt-1 flex items-center gap-1">
                    <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    Synchronized Focus Sprint
                  </span>
                </div>
              </div>

              <!-- Session Subject & Milestone Banner -->
              <div class="w-full max-w-md p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 text-left space-y-1">
                <div class="flex items-center justify-between text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase">
                  <span>🎯 Target Milestone</span>
                  <span class="text-red-600 dark:text-red-400 font-mono">${activeGroupSession.durationMins}m Sprint</span>
                </div>
                <p class="text-xs font-bold text-slate-800 dark:text-slate-100 italic">"${escapeHtml(activeGroupSession.goal)}"</p>
              </div>

              <!-- Personal Study Focus Card with Quick Presets -->
              <div class="w-full max-w-md p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-left space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-black text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
                    <span>✍️</span>
                    <span>Your Current Focus Status</span>
                  </span>
                  <span class="text-[10px] text-amber-600 dark:text-amber-400 font-bold">Visible to Squad</span>
                </div>
                
                <p id="label-my-current-status" class="text-xs font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-amber-200 dark:border-amber-800">
                  ${escapeHtml(myParticipant?.status || '🔥 Deep Focus')}
                </p>

                <div class="flex flex-wrap gap-1.5 pt-1">
                  <span class="text-[10px] font-bold text-slate-400 w-full mb-1">Quick Switch Focus:</span>
                  ${[
                    '✍️ Writing Assignment',
                    '📖 Reviewing Notes',
                    '🎯 Past-Year Questions',
                    '🧠 Flashcards & Recall',
                    '☕ 1-Min Water Break'
                  ].map(st => `
                    <button type="button" class="btn-quick-set-status px-2.5 py-1 rounded-xl text-[10px] font-black transition ${myParticipant?.status === st ? 'bg-amber-500 text-white shadow-sm' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-amber-400'}" data-status="${escapeHtml(st)}">
                      ${st}
                    </button>
                  `).join('')}
                </div>
              </div>

            </div>

            <!-- Embedded Study Music & Soundscapes in Active Room -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🎵</span>
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">Shared Study Music & Soundscapes</h3>
                </div>
                <span class="text-[10px] font-bold text-slate-400">${currentTrack.genreName}</span>
              </div>

              <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-xl card-gradient text-white flex items-center justify-center text-lg flex-shrink-0">
                    ${currentTrack.icon}
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${escapeHtml(currentTrack.title)}</h4>
                    <p class="text-[10px] text-slate-400 truncate">${escapeHtml(currentTrack.artist)}</p>
                  </div>
                </div>

                <div class="flex items-center gap-2 flex-shrink-0">
                  <button id="btn-group-room-prev" class="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100">⏮️</button>
                  <button id="btn-group-room-play" class="w-10 h-10 rounded-xl card-gradient text-white flex items-center justify-center text-sm shadow-md hover:scale-105 active:scale-95 transition">${timerState.isPlayingMusic ? '⏸️' : '▶️'}</button>
                  <button id="btn-group-room-next" class="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100">⏭️</button>
                </div>
              </div>
            </div>

          </div>

          <!-- Right Col: Who's Studying With You & Group Cheers Wall -->
          <div class="space-y-6">
            
            <!-- Who's Studying With You Box -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-xl">👥</span>
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">Studying With You (${activeGroupSession.participants.length})</h3>
                </div>
                <span class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  All In Focus
                </span>
              </div>

              <div class="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                ${activeGroupSession.participants.map(p => `
                  <div class="p-3 rounded-2xl ${p.isUser ? 'bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50' : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60'} flex items-start gap-3">
                    <div class="relative flex-shrink-0">
                      <div class="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-base shadow-sm">
                        ${p.avatar || '👨‍🎓'}
                      </div>
                      <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center justify-between gap-1">
                        <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">
                          ${escapeHtml(p.name)} ${p.isUser ? '<span class="text-red-600 dark:text-red-400">(You)</span>' : ''}
                        </h4>
                        <span class="text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${p.role === 'Host' ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">
                          ${p.role || 'Member'}
                        </span>
                      </div>
                      <p class="text-[11px] text-slate-600 dark:text-slate-300 font-medium truncate mt-0.5">
                        ${escapeHtml(p.status || 'Deep Focus')}
                      </p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Real-Time Cheers & Encouragement Wall -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col h-[380px]">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🔥</span>
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">Peer Cheers & Energy</h3>
                </div>
                <span class="text-[10px] text-slate-400 font-bold">Live Stream</span>
              </div>

              <!-- Cheers List -->
              <div id="group-cheers-box" class="flex-1 overflow-y-auto space-y-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800">
                ${(activeGroupSession.cheers || []).map(ch => `
                  <div class="text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 space-y-0.5 shadow-xs">
                    <div class="flex items-center justify-between text-[10px]">
                      <strong class="text-slate-900 dark:text-white">${escapeHtml(ch.sender)}</strong>
                      <span class="text-slate-400">${escapeHtml(ch.time || '')}</span>
                    </div>
                    <p class="text-slate-700 dark:text-slate-300 font-medium">${escapeHtml(ch.text)}</p>
                  </div>
                `).join('')}
              </div>

              <!-- 1-Tap Quick Cheers -->
              <div class="flex flex-wrap gap-1.5">
                ${[
                  '🔥 Keep going!',
                  '💪 Almost there!',
                  '☕ Stay hydrated!',
                  '🙌 Great focus!'
                ].map(c => `
                  <button type="button" class="btn-send-quick-cheer px-2.5 py-1 rounded-xl text-[10px] font-black bg-slate-100 dark:bg-slate-800 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 text-slate-700 dark:text-slate-300 transition">
                    ${c}
                  </button>
                `).join('')}
              </div>

              <!-- Cheer Input Form -->
              <form id="form-send-group-cheer" class="flex gap-2">
                <input
                  type="text"
                  id="input-group-cheer-text"
                  required
                  maxlength="100"
                  placeholder="Send cheer to squad..."
                  class="flex-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                />
                <button type="submit" class="px-4 py-2.5 rounded-xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition">
                  Send 🔥
                </button>
              </form>
            </div>

          </div>

        </div>

      </div>
    `;
  }

  function attachEvents() {
    // Mode Navigation (Solo vs Group tabs)
    container.querySelectorAll('.pomo-subtab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        activePomoTab = e.currentTarget.dataset.tab;
        render();
      });
    });

    container.querySelector('#btn-switch-to-group-sprint')?.addEventListener('click', () => {
      sound.playClick();
      activePomoTab = 'group';
      render();
    });

    // Handle Active Group Session Timer Ticking
    const activeGroupSession = state.getActiveGroupStudySession();
    if (activePomoTab === 'group' && activeGroupSession && activeGroupSession.status === 'active') {
      if (!groupTimerIntervalId) {
        groupTimerIntervalId = setInterval(() => {
          const cur = state.getActiveGroupStudySession();
          if (cur && cur.status === 'active') {
            if (cur.secondsRemaining > 0) {
              cur.secondsRemaining--;
              const disp = container.querySelector('#group-timer-display');
              if (disp) {
                const m = Math.floor(cur.secondsRemaining / 60);
                const s = cur.secondsRemaining % 60;
                disp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
              }
              const ring = container.querySelector('#group-progress-ring');
              if (ring && cur.totalSeconds > 0) {
                const p = (cur.totalSeconds - cur.secondsRemaining) / cur.totalSeconds;
                ring.setAttribute('stroke-dashoffset', String(628 - (p * 628)));
              }
            } else {
              clearInterval(groupTimerIntervalId);
              groupTimerIntervalId = null;
              sound.playTimerEnd();
              const summary = state.completeGroupStudySession(cur.id);
              showGroupCelebration(summary);
            }
          } else {
            clearInterval(groupTimerIntervalId);
            groupTimerIntervalId = null;
          }
        }, 1000);
      }
    } else {
      if (groupTimerIntervalId) {
        clearInterval(groupTimerIntervalId);
        groupTimerIntervalId = null;
      }
    }

    if (activePomoTab === 'group') {
      attachGroupEvents(activeGroupSession);
    } else {
      attachSoloEvents();
    }
  }

  function attachGroupEvents(activeGroupSession) {
    // Host modal trigger
    container.querySelector('#btn-top-host-session')?.addEventListener('click', () => {
      sound.playClick();
      openHostGroupSessionModal();
    });

    container.querySelector('#btn-hero-host-session')?.addEventListener('click', () => {
      sound.playClick();
      openHostGroupSessionModal();
    });

    container.querySelector('#btn-empty-host-session')?.addEventListener('click', () => {
      sound.playClick();
      openHostGroupSessionModal();
    });

    // Squad filters
    container.querySelectorAll('.filter-squad-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        groupSquadFilter = e.currentTarget.dataset.group;
        render();
      });
    });

    // Join session buttons
    container.querySelectorAll('.btn-join-session-card').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        const sessionId = e.currentTarget.dataset.sessionId;
        const session = (state.data?.groupStudySessions || []).find(s => s.id === sessionId);
        if (session) {
          openJoinGroupSessionModal(session);
        }
      });
    });

    // Inside Active Room
    if (activeGroupSession) {
      // Leave Session
      container.querySelector('#btn-leave-group-session')?.addEventListener('click', () => {
        sound.playClick();
        if (confirm("Are you sure you want to leave this synchronized study session?")) {
          state.leaveGroupStudySession(activeGroupSession.id);
          render();
        }
      });

      // Finish Sprint Early
      container.querySelector('#btn-finish-group-session')?.addEventListener('click', () => {
        sound.playClick();
        const summary = state.completeGroupStudySession(activeGroupSession.id);
        showGroupCelebration(summary);
      });

      // Quick Switch Focus Status Pills
      container.querySelectorAll('.btn-quick-set-status').forEach(btn => {
        btn.addEventListener('click', (e) => {
          sound.playClick();
          const newStatus = e.currentTarget.dataset.status;
          state.updateMySessionStatus(activeGroupSession.id, newStatus);
          render();
        });
      });

      // Send Quick Cheers
      container.querySelectorAll('.btn-send-quick-cheer').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const text = e.currentTarget.textContent.trim();
          state.sendSessionCheer(activeGroupSession.id, text);
          render();
          const cheersBox = container.querySelector('#group-cheers-box');
          if (cheersBox) cheersBox.scrollTop = cheersBox.scrollHeight;
        });
      });

      // Send Custom Cheer Form
      container.querySelector('#form-send-group-cheer')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = container.querySelector('#input-group-cheer-text');
        if (input && input.value.trim()) {
          state.sendSessionCheer(activeGroupSession.id, input.value.trim());
          input.value = '';
          render();
          const cheersBox = container.querySelector('#group-cheers-box');
          if (cheersBox) cheersBox.scrollTop = cheersBox.scrollHeight;
        }
      });

      // Room embedded audio controls
      const curTrack = STUDY_MUSIC_LIBRARY.find(tr => tr.id === timerState.activeTrackId) || STUDY_MUSIC_LIBRARY[0];
      const filtered = getFilteredTracks();

      container.querySelector('#btn-group-room-play')?.addEventListener('click', () => {
        togglePlayPauseMusic(curTrack);
        render();
      });

      container.querySelector('#btn-group-room-prev')?.addEventListener('click', () => {
        const curIdx = filtered.findIndex(tr => tr.id === timerState.activeTrackId);
        const prevIdx = curIdx >= 0 ? (curIdx - 1 + filtered.length) % filtered.length : 0;
        const newTrack = filtered[prevIdx];
        timerState.activeTrackId = newTrack.id;
        if (timerState.isPlayingMusic) startMusicTrack(newTrack);
        render();
      });

      container.querySelector('#btn-group-room-next')?.addEventListener('click', () => {
        const curIdx = filtered.findIndex(tr => tr.id === timerState.activeTrackId);
        const nextIdx = curIdx >= 0 ? (curIdx + 1) % filtered.length : 0;
        const newTrack = filtered[nextIdx];
        timerState.activeTrackId = newTrack.id;
        if (timerState.isPlayingMusic) startMusicTrack(newTrack);
        render();
      });
    }
  }

  function attachSoloEvents() {
    // Hero & Card Minigame Launchers
    container.querySelector('#btn-hero-open-minigames')?.addEventListener('click', () => {
      sound.playClick();
      openMinigamesModal(timerState.selectedBreakMins);
    });

    container.querySelectorAll('.break-dur-select').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        timerState.selectedBreakMins = parseInt(btn.dataset.mins, 10) === 10 ? 10 : 5;
        render();
      });
    });

    container.querySelectorAll('.launch-minigame-card').forEach(card => {
      card.addEventListener('click', () => {
        sound.playClick();
        openMinigamesModal(timerState.selectedBreakMins, card.dataset.game);
      });
    });

    // Mode switcher buttons
    container.querySelectorAll('.pomo-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        clearInterval(timerState.intervalId);
        timerState.isRunning = false;
        timerState.mode = btn.dataset.mode;
        const dur = parseInt(btn.dataset.duration, 10) || 1500;
        timerState.timeLeft = dur;
        timerState.totalTime = dur;
        if (timerState.mode === 'shortBreak') timerState.selectedBreakMins = 5;
        if (timerState.mode === 'tenBreak') timerState.selectedBreakMins = 10;
        sound.playClick();
        render();
      });
    });

    // Custom Subject input box listener
    const subInput = container.querySelector('#pomo-subject-input');
    if (subInput) {
      subInput.addEventListener('input', (e) => {
        timerState.customSubject = e.target.value;
      });
    }

    // Genre filter buttons
    container.querySelectorAll('.music-genre-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        timerState.activeGenre = btn.dataset.genre;
        render();
      });
    });

    // Track selection click
    container.querySelectorAll('.music-track-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const trackObj = STUDY_MUSIC_LIBRARY.find(tr => tr.id === btn.dataset.trackId);
        if (trackObj) {
          if (timerState.activeTrackId === trackObj.id && timerState.isPlayingMusic) {
            stopMusicTrack();
          } else {
            startMusicTrack(trackObj);
          }
        }
        render();
      });
    });

    // Seek Bar Scrubbing
    const seekSlider = container.querySelector('#pomo-track-seek');
    if (seekSlider) {
      seekSlider.addEventListener('mousedown', () => { seekSlider.dataset.dragging = '1'; });
      seekSlider.addEventListener('touchstart', () => { seekSlider.dataset.dragging = '1'; }, { passive: true });
      seekSlider.addEventListener('input', (e) => {
        if (timerState.audioEl && timerState.durationSec > 0) {
          const pct = parseFloat(e.target.value) || 0;
          const targetTime = (pct / 100) * timerState.durationSec;
          timerState.currentTimeSec = targetTime;
          const timeLabel = container.querySelector('#pomo-track-time');
          if (timeLabel) {
            timeLabel.textContent = `${formatAudioTime(targetTime)} / ${formatAudioTime(timerState.durationSec)}`;
          }
        }
      });
      seekSlider.addEventListener('change', (e) => {
        delete seekSlider.dataset.dragging;
        if (timerState.audioEl && timerState.durationSec > 0) {
          const pct = parseFloat(e.target.value) || 0;
          timerState.audioEl.currentTime = (pct / 100) * timerState.durationSec;
        }
      });
    }

    // Volume Slider & Mute Button
    const volSlider = container.querySelector('#pomo-volume-slider');
    const volPct = container.querySelector('#pomo-volume-pct');
    const muteBtn = container.querySelector('#btn-mute-music');

    if (volSlider) {
      volSlider.addEventListener('input', (e) => {
        const vol = Math.max(0, Math.min(1, parseFloat(e.target.value) || 0));
        timerState.musicVolume = vol;
        if (timerState.audioEl) {
          timerState.audioEl.volume = vol;
        }
        if (volPct) volPct.textContent = `${Math.round(vol * 100)}%`;
        if (muteBtn) muteBtn.textContent = vol === 0 ? '🔇' : '🔉';
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (timerState.musicVolume > 0) {
          timerState._prevVol = timerState.musicVolume;
          timerState.musicVolume = 0;
        } else {
          timerState.musicVolume = timerState._prevVol || 0.65;
        }
        if (timerState.audioEl) {
          timerState.audioEl.volume = timerState.musicVolume;
        }
        render();
      });
    }

    // Loop Single vs Auto-Next Toggle
    const loopBtn = container.querySelector('#btn-loop-music');
    if (loopBtn) {
      loopBtn.addEventListener('click', () => {
        sound.playClick();
        timerState.loopSingleTrack = !timerState.loopSingleTrack;
        if (timerState.audioEl) {
          timerState.audioEl.loop = timerState.loopSingleTrack;
        }
        render();
      });
    }

    // Timer Start / Pause
    const btnToggle = container.querySelector('#btn-toggle-pomo');
    if (btnToggle) {
      btnToggle.addEventListener('click', () => {
        sound.playClick();
        if (timerState.isRunning) {
          clearInterval(timerState.intervalId);
          timerState.isRunning = false;
          render();
        } else {
          timerState.isRunning = true;
          timerState.intervalId = setInterval(() => {
            if (timerState.timeLeft > 0) {
              timerState.timeLeft--;
              const disp = container.querySelector('#pomo-timer-display');
              if (disp) {
                const m = Math.floor(timerState.timeLeft / 60);
                const s = timerState.timeLeft % 60;
                disp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
              }
              const ring = container.querySelector('#pomo-progress-ring');
              if (ring && timerState.totalTime > 0) {
                const p = (timerState.totalTime - timerState.timeLeft) / timerState.totalTime;
                ring.setAttribute('stroke-dashoffset', String(628 - (p * 628)));
              }
            } else {
              clearInterval(timerState.intervalId);
              timerState.isRunning = false;
              sound.playTimerEnd();

              if (timerState.mode === 'focus') {
                const sessionMins = Math.round(timerState.totalTime / 60);
                state.logPomodoroSession(sessionMins, timerState.customSubject || 'Academic Focus');
                showQuizModal();
              } else {
                render();
              }
            }
          }, 1000);
          render();
        }
      });
    }

    // Timer Reset
    const btnReset = container.querySelector('#btn-reset-pomo');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        clearInterval(timerState.intervalId);
        timerState.isRunning = false;
        timerState.timeLeft = timerState.totalTime;
        sound.playClick();
        render();
      });
    }

    // Music Transport Controls
    const btnPlayMusic = container.querySelector('#btn-play-music');
    const btnPrevMusic = container.querySelector('#btn-prev-music');
    const btnNextMusic = container.querySelector('#btn-next-music');
    const currentTrack = STUDY_MUSIC_LIBRARY.find(tr => tr.id === timerState.activeTrackId) || STUDY_MUSIC_LIBRARY[0];
    const filtered = getFilteredTracks();

    if (btnPlayMusic) {
      btnPlayMusic.addEventListener('click', () => {
        togglePlayPauseMusic(currentTrack);
        render();
      });
    }

    if (btnPrevMusic) {
      btnPrevMusic.addEventListener('click', () => {
        const curIdx = filtered.findIndex(tr => tr.id === timerState.activeTrackId);
        const prevIdx = curIdx >= 0 ? (curIdx - 1 + filtered.length) % filtered.length : 0;
        const newTrack = filtered[prevIdx];
        timerState.activeTrackId = newTrack.id;
        if (timerState.isPlayingMusic) {
          startMusicTrack(newTrack);
        }
        render();
      });
    }

    if (btnNextMusic) {
      btnNextMusic.addEventListener('click', () => {
        const curIdx = filtered.findIndex(tr => tr.id === timerState.activeTrackId);
        const nextIdx = curIdx >= 0 ? (curIdx + 1) % filtered.length : 0;
        const newTrack = filtered[nextIdx];
        timerState.activeTrackId = newTrack.id;
        if (timerState.isPlayingMusic) {
          startMusicTrack(newTrack);
        }
        render();
      });
    }

    // Ambient Soundscape Buttons
    container.querySelectorAll('.ambient-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const amb = btn.dataset.ambient;
        if (timerState.activeAmbient === amb) {
          timerState.activeAmbient = 'none';
          sound.stopAmbient();
        } else {
          timerState.activeAmbient = amb;
          sound.playAmbient(amb);
        }
        render();
      });
    });
  }

  // MODAL: JOIN GROUP STUDY SESSION
  function openJoinGroupSessionModal(session) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
    modal.id = 'modal-join-group-session';

    let chosenStatus = '✍️ Writing Assignment';

    modal.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-scaleUp">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="text-3xl">${session.groupAvatar || '📚'}</span>
            <div>
              <span class="text-[10px] font-black uppercase text-red-600 dark:text-red-400">Join Synchronized Sprint</span>
              <h3 class="text-base font-black text-slate-900 dark:text-white">${escapeHtml(session.title)}</h3>
            </div>
          </div>
          <button type="button" class="btn-close-modal text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
        </div>

        <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-1.5 text-xs">
          <div class="flex justify-between font-bold text-slate-500 dark:text-slate-400">
            <span>Squad: <strong>${escapeHtml(session.groupName)}</strong></span>
            <span>Duration: <strong>${session.durationMins}m</strong></span>
          </div>
          <p class="font-medium text-slate-700 dark:text-slate-300 italic">🎯 Goal: "${escapeHtml(session.goal)}"</p>
          <div class="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <span>👥 <strong>${session.participants.length} peers currently in focus</strong>:</span>
            <span class="truncate">${session.participants.map(p => p.name).join(', ')}</span>
          </div>
        </div>

        <div class="space-y-2">
          <label class="block text-xs font-black text-slate-800 dark:text-white">What will you work on during this sprint?</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${[
              '✍️ Writing Assignment',
              '📖 Reviewing Notes',
              '🎯 Past-Year Questions',
              '🧠 Flashcards & Recall',
              '💻 Code & Tech Project',
              '🔬 Literature Review'
            ].map(st => `
              <button type="button" class="btn-select-preset-status p-2.5 rounded-xl text-xs font-bold text-left transition border ${chosenStatus === st ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'}" data-status="${escapeHtml(st)}">
                ${st}
              </button>
            `).join('')}
          </div>
          <input
            type="text"
            id="input-custom-join-status"
            placeholder="Or type a custom focus goal..."
            class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-red-500 mt-2"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button type="button" class="btn-close-modal px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 transition">
            Cancel
          </button>
          <button type="button" id="btn-confirm-join-session" class="px-6 py-2.5 rounded-xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition">
            Confirm & Join Sprint ⚡
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => {
      modal.remove();
    };

    modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', closeModal));

    modal.querySelectorAll('.btn-select-preset-status').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        chosenStatus = e.currentTarget.dataset.status;
        modal.querySelectorAll('.btn-select-preset-status').forEach(b => {
          b.className = 'btn-select-preset-status p-2.5 rounded-xl text-xs font-bold text-left transition border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100';
        });
        e.currentTarget.className = 'btn-select-preset-status p-2.5 rounded-xl text-xs font-bold text-left transition border border-red-500 bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300';
      });
    });

    modal.querySelector('#btn-confirm-join-session')?.addEventListener('click', () => {
      sound.playSuccess();
      const customInput = modal.querySelector('#input-custom-join-status');
      const finalStatus = (customInput && customInput.value.trim()) ? customInput.value.trim() : chosenStatus;
      state.joinGroupStudySession(session.id, finalStatus);
      closeModal();
      render();
    });
  }

  // MODAL: HOST NEW GROUP STUDY SESSION
  function openHostGroupSessionModal() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
    modal.id = 'modal-host-group-session';

    const groups = state.data?.groups || [];

    modal.innerHTML = `
      <form id="form-host-group-session" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scaleUp">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="text-2xl">⚡</span>
            <h3 class="text-base font-black text-slate-900 dark:text-white">Host New Group Study Session</h3>
          </div>
          <button type="button" class="btn-close-modal text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Create a synchronized focus room for your squad. Classmates can join your sprint live and study together!
        </p>

        <div>
          <label class="block text-xs font-bold text-slate-500 mb-1">Select Squad / Community</label>
          <select id="host-session-group-id" required class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none">
            ${groups.map(g => `
              <option value="${g.id}">${g.avatar} ${escapeHtml(g.name)} (${escapeHtml(g.category)})</option>
            `).join('')}
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-500 mb-1">Session Title</label>
          <input 
            type="text" 
            id="host-session-title" 
            required 
            maxlength="70" 
            placeholder="e.g. KPD3016 Final Pedagogy Sprint, TESL Academic Writing Marathon" 
            class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-red-500" 
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Course Code / Subject</label>
            <input 
              type="text" 
              id="host-session-subject" 
              required 
              maxlength="40" 
              placeholder="e.g. KPD3016, EDU3033, BBI3013" 
              class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none" 
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Sprint Duration</label>
            <select id="host-session-duration" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none">
              <option value="15">15 Minutes (Micro Sprint)</option>
              <option value="25" selected>25 Minutes (Standard Pomodoro)</option>
              <option value="30">30 Minutes (Deep Work)</option>
              <option value="45">45 Minutes (Extended Sprint)</option>
              <option value="50">50 Minutes (Ultra Marathon)</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-500 mb-1">Session Milestone & Objective</label>
          <textarea 
            id="host-session-goal" 
            required 
            rows="2" 
            maxlength="160" 
            placeholder="What will everyone accomplish together? (e.g. Review past year 2024 Section B and draft intro)" 
            class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
          ></textarea>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button type="button" class="btn-close-modal px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 transition">
            Cancel
          </button>
          <button type="submit" class="px-6 py-2.5 rounded-xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition">
            Launch Study Room 🚀
          </button>
        </div>
      </form>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', closeModal));

    modal.querySelector('#form-host-group-session')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const groupId = modal.querySelector('#host-session-group-id').value;
      const title = modal.querySelector('#host-session-title').value.trim();
      const subject = modal.querySelector('#host-session-subject').value.trim();
      const durationMins = parseInt(modal.querySelector('#host-session-duration').value, 10) || 25;
      const goal = modal.querySelector('#host-session-goal').value.trim();

      sound.playSuccess();
      state.createGroupStudySession({ groupId, title, subject, goal, durationMins });
      closeModal();
      render();
    });
  }

  // MODAL: GROUP CELEBRATION MODAL ON SPRINT COMPLETION
  function showGroupCelebration(summary) {
    if (!summary || !summary.session) return;
    const session = summary.session;

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
    modal.id = 'modal-group-study-celebration';

    modal.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-5 animate-scaleUp">
        <span class="text-5xl block animate-bounce">🎉</span>
        <div>
          <span class="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase tracking-wider">
            Group Sprint Completed!
          </span>
          <h3 class="text-xl font-black text-slate-900 dark:text-white mt-2">${escapeHtml(session.title)}</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
            You and ${session.participants.length} peers conquered ${summary.minutes} minutes of synchronized deep work!
          </p>
        </div>

        <div class="grid grid-cols-3 gap-2.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
          <div>
            <span class="text-[10px] font-bold text-slate-400 block uppercase">Bonus XP</span>
            <span class="text-base font-black text-amber-500">+${summary.xpEarned} XP</span>
          </div>
          <div>
            <span class="text-[10px] font-bold text-slate-400 block uppercase">Squad XP</span>
            <span class="text-base font-black text-red-600 dark:text-red-400">+${summary.squadXpEarned} XP</span>
          </div>
          <div>
            <span class="text-[10px] font-bold text-slate-400 block uppercase">UPSI Coins</span>
            <span class="text-base font-black text-yellow-500">+${summary.coinsEarned} 🪙</span>
          </div>
        </div>

        <button type="button" id="btn-close-group-celebration" class="w-full py-3.5 rounded-2xl card-gradient text-white text-xs font-black shadow-lg hover:opacity-95 transition">
          Return to Study Hub 🚀
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector('#btn-close-group-celebration')?.addEventListener('click', () => {
      sound.playClick();
      modal.remove();
      render();
    });
  }

  // MODAL: SOLO POMODORO RECALL QUIZ
  function showQuizModal() {
    const quizModal = container.querySelector('#pomo-quiz-modal');
    const quizBody = container.querySelector('#pomo-quiz-questions-body');
    const feedbackEl = container.querySelector('#pomo-quiz-feedback');
    if (!quizModal || !quizBody) return;

    quizModal.classList.remove('hidden');
    if (feedbackEl) feedbackEl.classList.add('hidden');
    const questions = getQuizForSubject(timerState.customSubject || 'general');

    quizBody.innerHTML = questions.map((q, idx) => `
      <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2 text-left">
        <p class="text-xs font-black text-slate-800 dark:text-slate-100">${idx + 1}. ${q.question}</p>
        <div class="space-y-1.5 pt-1">
          ${q.options.map((opt, optIdx) => `
            <label class="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer">
              <input type="radio" name="pomo_q_${idx}" value="${optIdx}" />
              <span>${opt}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');

    container.querySelector('#btn-quiz-open-break-5')?.addEventListener('click', () => {
      openMinigamesModal(5);
    });

    container.querySelector('#btn-quiz-open-break-10')?.addEventListener('click', () => {
      openMinigamesModal(10);
    });

    const btnSubmit = container.querySelector('#btn-submit-pomo-quiz');
    if (btnSubmit) {
      btnSubmit.onclick = () => {
        let correctCount = 0;
        questions.forEach((q, idx) => {
          const selected = quizBody.querySelector(`input[name="pomo_q_${idx}"]:checked`);
          if (selected && parseInt(selected.value, 10) === q.correct) {
            correctCount++;
          }
        });

        sound.playSuccess();
        if (correctCount > 0) {
          state.addXP(correctCount * 20, `Pomodoro Recall Quiz (${correctCount}/${questions.length})`, correctCount * 10);
        }
        if (correctCount === questions.length && questions.length > 0) {
          state.progressQuest('mq_quiz_ace', 1);
        }

        if (feedbackEl) {
          feedbackEl.className = `p-4 rounded-2xl text-center text-xs sm:text-sm font-bold ${correctCount === questions.length ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300' : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border border-indigo-300'}`;
          feedbackEl.innerHTML = `✅ You scored <strong>${correctCount}/${questions.length}</strong>! Earned <strong>+${correctCount * 20} Bonus XP</strong> & <strong>+${correctCount * 10} Coins</strong>. Enjoy your 5 or 10-minute interval break!`;
          feedbackEl.classList.remove('hidden');
        }
        btnSubmit.classList.add('hidden');
      };
    }
  }

  render();
}
