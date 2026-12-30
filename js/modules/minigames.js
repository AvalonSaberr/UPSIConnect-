/**
 * UPSIConnect+ Pomodoro Interval Break Minigames Hub
 * Features 5-minute or 10-minute break countdown timer alongside:
 * 1. Wordle (Academic & Wellness Edition)
 * 2. Tetris (Classic Arcade Canvas)
 * 3. Sudoku (9x9 Logic Mind Sharpening)
 */

import { state } from '../state.js';
import { sound } from '../audio.js';

let activeBreakDuration = 5 * 60; // 5 mins default (300s) or 10 mins (600s)
let breakTimeLeft = 5 * 60;
let breakInterval = null;
let isBreakTimerRunning = false;
let breakEnded = false;
let activeMinigame = 'wordle'; // 'wordle' | 'tetris' | 'sudoku'
let activeKeyHandler = null;
const playedGameTypes = new Set();

function setMinigameKeyHandler(handler) {
  if (activeKeyHandler) {
    window.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = null;
  }
  if (typeof handler === 'function') {
    activeKeyHandler = handler;
    window.addEventListener('keydown', activeKeyHandler);
  }
}

function recordMinigameEngagement(gameType) {
  state.progressQuest('dq_break_minigame', 1);
  if (!playedGameTypes.has(gameType)) {
    playedGameTypes.add(gameType);
    state.progressQuest('wq_break_trio', 1);
  }
}

// --- Wordle State & Words Bank ---
const WORDLE_WORDS = [
  'FOCUS', 'STUDY', 'BRAIN', 'WATER', 'SLEEP', 'RELAX',
  'SMART', 'PEACE', 'VIGOR', 'TIMER', 'RESET', 'HABIT',
  'LEARN', 'SHINE', 'YOUTH', 'SMILE', 'FRESH', 'CHILL',
  'LOGIC', 'NOTES', 'GOALS', 'HEART', 'DREAM', 'GRADE',
  'THINK', 'POWER', 'QUEST', 'SQUAD', 'MUSIC', 'PIANO',
  'TRACK', 'TRAIN', 'PULSE', 'AWAKE', 'CLEAR', 'BRAVE'
];

let wordleState = {
  secretWord: '',
  guesses: [],
  currentGuess: '',
  isGameOver: false,
  won: false,
  stats: { played: 0, won: 0 }
};

function evaluateWordleGuess(guess, secret) {
  const result = Array(5).fill('absent'); // 'correct' | 'present' | 'absent'
  const remainingCounts = {};

  for (let i = 0; i < 5; i++) {
    if (guess[i] === secret[i]) {
      result[i] = 'correct';
    } else {
      remainingCounts[secret[i]] = (remainingCounts[secret[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < 5; i++) {
    if (result[i] !== 'correct') {
      const ch = guess[i];
      if (remainingCounts[ch] > 0) {
        result[i] = 'present';
        remainingCounts[ch]--;
      }
    }
  }
  return result;
}

// --- Sudoku Presets ---
const SUDOKU_PUZZLES = [
  {
    name: 'Campus Warmup',
    initial: [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ],
    solution: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9]
    ]
  },
  {
    name: 'Suluh Logic',
    initial: [
      [0, 0, 0, 2, 6, 0, 7, 0, 1],
      [6, 8, 0, 0, 7, 0, 0, 9, 0],
      [1, 9, 0, 0, 0, 4, 5, 0, 0],
      [8, 2, 0, 1, 0, 0, 0, 4, 0],
      [0, 0, 4, 6, 0, 2, 9, 0, 0],
      [0, 5, 0, 0, 0, 3, 0, 2, 8],
      [0, 0, 9, 3, 0, 0, 0, 7, 4],
      [0, 4, 0, 0, 5, 0, 0, 3, 6],
      [7, 0, 3, 0, 1, 8, 0, 0, 0]
    ],
    solution: [
      [4, 3, 5, 2, 6, 9, 7, 8, 1],
      [6, 8, 2, 5, 7, 1, 4, 9, 3],
      [1, 9, 7, 8, 3, 4, 5, 6, 2],
      [8, 2, 6, 1, 9, 5, 3, 4, 7],
      [3, 7, 4, 6, 8, 2, 9, 1, 5],
      [9, 5, 1, 7, 4, 3, 6, 2, 8],
      [5, 1, 9, 3, 2, 6, 8, 7, 4],
      [2, 4, 8, 9, 5, 7, 1, 3, 6],
      [7, 6, 3, 4, 1, 8, 2, 5, 9]
    ]
  },
  {
    name: 'Scholar Sprint',
    initial: [
      [0, 2, 0, 6, 0, 8, 0, 0, 0],
      [5, 8, 0, 0, 0, 9, 7, 0, 0],
      [0, 0, 0, 0, 4, 0, 0, 0, 0],
      [3, 7, 0, 0, 0, 0, 5, 0, 0],
      [6, 0, 0, 0, 0, 0, 0, 0, 4],
      [0, 0, 8, 0, 0, 0, 0, 1, 3],
      [0, 0, 0, 0, 2, 0, 0, 0, 0],
      [0, 0, 9, 8, 0, 0, 0, 3, 6],
      [0, 0, 0, 3, 0, 6, 0, 9, 0]
    ],
    solution: [
      [1, 2, 3, 6, 7, 8, 9, 4, 5],
      [5, 8, 4, 2, 3, 9, 7, 6, 1],
      [9, 6, 7, 1, 4, 5, 3, 2, 8],
      [3, 7, 2, 4, 6, 1, 5, 8, 9],
      [6, 9, 1, 5, 8, 3, 2, 7, 4],
      [4, 5, 8, 7, 9, 2, 6, 1, 3],
      [8, 3, 6, 9, 2, 4, 1, 5, 7],
      [2, 1, 9, 8, 5, 7, 4, 3, 6],
      [7, 4, 5, 3, 1, 6, 8, 9, 2]
    ]
  }
];

let sudokuState = {
  puzzleIndex: 0,
  board: [],
  selectedRow: null,
  selectedCol: null,
  isComplete: false
};

// --- Tetris Global Loop Reference ---
let tetrisLoop = null;

function stopTetrisLoop() {
  if (tetrisLoop) {
    cancelAnimationFrame(tetrisLoop);
    tetrisLoop = null;
  }
}

export function openMinigamesModal(durationMinutes = 5, initialGame = null) {
  const mins = durationMinutes === 10 ? 10 : 5;
  activeBreakDuration = mins * 60;
  breakTimeLeft = activeBreakDuration;
  isBreakTimerRunning = true;
  breakEnded = false;

  if (initialGame && ['wordle', 'tetris', 'sudoku'].includes(initialGame)) {
    activeMinigame = initialGame;
  }

  startBreakCountdown();
  renderMinigamesModal();
}

function startBreakCountdown() {
  if (breakInterval) clearInterval(breakInterval);
  breakInterval = setInterval(() => {
    if (!isBreakTimerRunning) return;
    if (breakTimeLeft > 0) {
      breakTimeLeft--;
      updateTimerBar();
    } else {
      clearInterval(breakInterval);
      breakInterval = null;
      isBreakTimerRunning = false;
      breakEnded = true;
      sound.playTimerEnd();
      showBreakEndedBanner();
    }
  }, 1000);
}

function showBreakEndedBanner() {
  const banner = document.getElementById('break-ended-banner');
  if (banner) {
    banner.classList.remove('hidden');
  }
  const toggleBtn = document.getElementById('btn-toggle-break-timer');
  if (toggleBtn) {
    toggleBtn.textContent = '▶️';
  }
}

function updateTimerBar() {
  const disp = document.getElementById('break-timer-digits');
  const bar = document.getElementById('break-timer-progress-bar');
  if (disp) {
    const m = Math.floor(breakTimeLeft / 60);
    const s = breakTimeLeft % 60;
    disp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  if (bar) {
    const pct = Math.max(0, Math.min(100, (breakTimeLeft / activeBreakDuration) * 100));
    bar.style.width = `${pct}%`;
  }
}

export function closeMinigamesModal() {
  if (breakInterval) {
    clearInterval(breakInterval);
    breakInterval = null;
  }
  stopTetrisLoop();
  setMinigameKeyHandler(null);
  const modal = document.getElementById('break-minigames-modal');
  if (modal) modal.remove();
}

function renderMinigamesModal() {
  stopTetrisLoop();
  setMinigameKeyHandler(null);

  let modal = document.getElementById('break-minigames-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'break-minigames-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto';
    document.body.appendChild(modal);
  }

  const m = Math.floor(breakTimeLeft / 60);
  const s = breakTimeLeft % 60;
  const timeStr = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const pct = Math.max(0, Math.min(100, (breakTimeLeft / activeBreakDuration) * 100));

  modal.innerHTML = `
    <div class="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[94vh] animate-scaleUp">
      
      <!-- Top Break Timer & Header Bar -->
      <div class="p-4 sm:p-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner border border-white/30">
            🎮
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h3 class="text-base sm:text-lg font-black leading-none">Pomodoro Interval Break Hub</h3>
              <span class="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase tracking-wider">
                ${activeBreakDuration === 600 ? '10-Min Break' : '5-Min Break'}
              </span>
            </div>
            <p class="text-xs text-purple-100 font-medium mt-1">
              Refresh cognitive focus with built-in Wordle, Tetris, or Sudoku during your study interval break.
            </p>
          </div>
        </div>

        <!-- Break Duration Selectors (5 or 10 mins) & Live Countdown -->
        <div class="flex items-center gap-2.5 self-stretch sm:self-auto justify-between sm:justify-end flex-wrap">
          
          <div class="flex p-1 rounded-xl bg-black/30 border border-white/20" role="group" aria-label="Break timer duration">
            <button id="btn-set-break-5" class="px-3 py-1.5 rounded-lg text-xs font-black transition ${activeBreakDuration === 300 ? 'bg-white text-indigo-700 shadow-sm' : 'text-white/85 hover:text-white'}">
              5 Mins
            </button>
            <button id="btn-set-break-10" class="px-3 py-1.5 rounded-lg text-xs font-black transition ${activeBreakDuration === 600 ? 'bg-white text-indigo-700 shadow-sm' : 'text-white/85 hover:text-white'}">
              10 Mins
            </button>
          </div>

          <div class="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/20">
            <span class="text-sm">⏳</span>
            <span id="break-timer-digits" class="text-base sm:text-lg font-black font-mono tracking-wider">${timeStr}</span>
            <button id="btn-toggle-break-timer" class="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-xs flex items-center justify-center transition" title="Pause / Resume Break Timer">
              ${isBreakTimerRunning ? '⏸️' : '▶️'}
            </button>
          </div>

          <button id="btn-close-minigame-modal" class="w-9 h-9 rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold text-lg transition" title="Return to Focus Room">
            ✕
          </button>
        </div>

      </div>

      <!-- Live Countdown Progress Bar -->
      <div class="w-full bg-slate-200 dark:bg-slate-800 h-1.5 overflow-hidden">
        <div id="break-timer-progress-bar" class="bg-gradient-to-r from-emerald-400 to-cyan-400 h-full transition-all duration-1000" style="width: ${pct}%"></div>
      </div>

      <!-- Non-Blocking Break Finished Notification Banner -->
      <div id="break-ended-banner" class="${breakEnded ? '' : 'hidden'} px-4 py-3 bg-amber-500 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-between gap-3">
        <span>⏰ Your Pomodoro interval break timer has finished! Ready to jump back into deep focus?</span>
        <button id="btn-return-focus-now" class="px-3.5 py-1.5 rounded-xl bg-slate-950 text-white text-xs font-black hover:opacity-90 transition flex-shrink-0">
          Return to Focus Room
        </button>
      </div>

      <!-- Game Tab Switcher -->
      <div class="p-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-2">
        <button class="minigame-tab-btn px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${activeMinigame === 'wordle' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'}" data-game="wordle">
          <span>🟩</span> <span>Wordle</span>
        </button>
        <button class="minigame-tab-btn px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${activeMinigame === 'tetris' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'}" data-game="tetris">
          <span>🧱</span> <span>Tetris</span>
        </button>
        <button class="minigame-tab-btn px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${activeMinigame === 'sudoku' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'}" data-game="sudoku">
          <span>🔢</span> <span>Sudoku</span>
        </button>
      </div>

      <!-- Main Game Canvas / Playground Container -->
      <div id="minigame-playground" class="flex-1 p-4 sm:p-6 overflow-y-auto flex items-center justify-center bg-slate-50/50 dark:bg-slate-950/40 min-h-[450px]">
        <!-- Injected according to activeMinigame -->
      </div>

    </div>
  `;

  attachMinigameModalEvents(modal);
  renderActiveGameContent();
}

function attachMinigameModalEvents(modal) {
  modal.querySelector('#btn-close-minigame-modal')?.addEventListener('click', () => {
    sound.playClick();
    closeMinigamesModal();
  });

  modal.querySelector('#btn-return-focus-now')?.addEventListener('click', () => {
    sound.playClick();
    closeMinigamesModal();
  });

  modal.querySelector('#btn-set-break-5')?.addEventListener('click', () => {
    sound.playClick();
    activeBreakDuration = 5 * 60;
    breakTimeLeft = activeBreakDuration;
    isBreakTimerRunning = true;
    breakEnded = false;
    startBreakCountdown();
    renderMinigamesModal();
  });

  modal.querySelector('#btn-set-break-10')?.addEventListener('click', () => {
    sound.playClick();
    activeBreakDuration = 10 * 60;
    breakTimeLeft = activeBreakDuration;
    isBreakTimerRunning = true;
    breakEnded = false;
    startBreakCountdown();
    renderMinigamesModal();
  });

  modal.querySelector('#btn-toggle-break-timer')?.addEventListener('click', (e) => {
    sound.playClick();
    if (breakTimeLeft <= 0) {
      breakTimeLeft = activeBreakDuration;
      breakEnded = false;
      isBreakTimerRunning = true;
      startBreakCountdown();
      renderMinigamesModal();
      return;
    }
    isBreakTimerRunning = !isBreakTimerRunning;
    e.currentTarget.textContent = isBreakTimerRunning ? '⏸️' : '▶️';
  });

  modal.querySelectorAll('.minigame-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      sound.playClick();
      activeMinigame = e.currentTarget.dataset.game;
      renderMinigamesModal();
    });
  });
}

function renderActiveGameContent() {
  const container = document.getElementById('minigame-playground');
  if (!container) return;

  recordMinigameEngagement(activeMinigame);

  if (activeMinigame === 'wordle') {
    initWordleGame(container);
  } else if (activeMinigame === 'tetris') {
    initTetrisGame(container);
  } else if (activeMinigame === 'sudoku') {
    initSudokuGame(container);
  }
}

// ==========================================
// 1. WORDLE GAME ENGINE
// ==========================================

function initWordleGame(container) {
  if (!wordleState.secretWord) {
    wordleState.secretWord = WORDLE_WORDS[Math.floor(Math.random() * WORDLE_WORDS.length)];
    wordleState.guesses = [];
    wordleState.currentGuess = '';
    wordleState.isGameOver = false;
    wordleState.won = false;
  }

  function resetWordleRound() {
    wordleState.secretWord = WORDLE_WORDS[Math.floor(Math.random() * WORDLE_WORDS.length)];
    wordleState.guesses = [];
    wordleState.currentGuess = '';
    wordleState.isGameOver = false;
    wordleState.won = false;
    renderWordle();
  }

  function renderWordle() {
    const rows = 6;
    const cols = 5;
    const keyStatus = {}; // letter -> 'correct' | 'present' | 'absent'

    const evaluations = wordleState.guesses.map(g => {
      const ev = evaluateWordleGuess(g, wordleState.secretWord);
      for (let i = 0; i < 5; i++) {
        const ch = g[i];
        const status = ev[i];
        if (status === 'correct') {
          keyStatus[ch] = 'correct';
        } else if (status === 'present' && keyStatus[ch] !== 'correct') {
          keyStatus[ch] = 'present';
        } else if (status === 'absent' && !keyStatus[ch]) {
          keyStatus[ch] = 'absent';
        }
      }
      return ev;
    });

    let gridHtml = '';
    for (let r = 0; r < rows; r++) {
      gridHtml += '<div class="flex gap-2 justify-center">';
      const guess = wordleState.guesses[r];
      const evalRow = evaluations[r];
      const isCurrentRow = r === wordleState.guesses.length && !wordleState.isGameOver;

      for (let c = 0; c < cols; c++) {
        let char = '';
        let colorClass = 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white';

        if (guess && evalRow) {
          char = guess[c] || '';
          if (evalRow[c] === 'correct') {
            colorClass = 'bg-emerald-500 text-white border-emerald-600 shadow-sm';
          } else if (evalRow[c] === 'present') {
            colorClass = 'bg-amber-500 text-white border-amber-600 shadow-sm';
          } else {
            colorClass = 'bg-slate-500 dark:bg-slate-700 text-white border-slate-600';
          }
        } else if (isCurrentRow) {
          char = wordleState.currentGuess[c] || '';
          if (char) {
            colorClass = 'bg-white dark:bg-slate-800 border-indigo-500 dark:border-indigo-400 text-slate-900 dark:text-white scale-105';
          }
        }

        gridHtml += `
          <div class="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl border-2 flex items-center justify-center text-lg sm:text-xl font-black uppercase transition-all duration-150 select-none ${colorClass}">
            ${char}
          </div>
        `;
      }
      gridHtml += '</div>';
    }

    const keyboardRows = [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL']
    ];

    const keyboardHtml = keyboardRows.map(row => `
      <div class="flex gap-1 sm:gap-1.5 justify-center">
        ${row.map(k => {
          let btnCls = 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700';
          if (keyStatus[k] === 'correct') {
            btnCls = 'bg-emerald-500 text-white hover:bg-emerald-600';
          } else if (keyStatus[k] === 'present') {
            btnCls = 'bg-amber-500 text-white hover:bg-amber-600';
          } else if (keyStatus[k] === 'absent') {
            btnCls = 'bg-slate-500 dark:bg-slate-700/80 text-white/80';
          }
          return `
            <button class="wordle-key-btn py-2.5 px-2 sm:px-3 text-xs sm:text-sm font-black rounded-xl active:scale-95 transition select-none shadow-sm ${btnCls}" data-key="${k}">
              ${k}
            </button>
          `;
        }).join('')}
      </div>
    `).join('');

    container.innerHTML = `
      <div class="flex flex-col items-center max-w-md w-full space-y-4">
        
        <div class="flex items-center justify-between w-full px-2">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">
            Guess the 5-Letter Study & Wellness Word (${wordleState.stats.won}/${wordleState.stats.played} Won)
          </span>
          <button id="btn-restart-wordle" class="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline">
            🔄 New Word
          </button>
        </div>

        <div class="space-y-2">
          ${gridHtml}
        </div>

        ${wordleState.isGameOver ? `
          <div class="p-3 px-5 rounded-2xl text-center font-bold text-xs sm:text-sm ${wordleState.won ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700' : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700'} animate-scaleUp flex items-center gap-3">
            <span>${wordleState.won ? '🎉 Brilliant! You solved the word (+25 XP)!' : `The word was <strong>${wordleState.secretWord}</strong>. Try another!`}</span>
            <button id="btn-play-again-wordle" class="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-black hover:bg-indigo-700 transition">Play Again</button>
          </div>
        ` : ''}

        <div class="w-full space-y-1.5 pt-1">
          ${keyboardHtml}
        </div>

      </div>
    `;

    container.querySelectorAll('.wordle-key-btn').forEach(btn => {
      btn.addEventListener('click', () => handleWordleInput(btn.dataset.key));
    });

    container.querySelector('#btn-restart-wordle')?.addEventListener('click', () => {
      sound.playClick();
      resetWordleRound();
    });

    container.querySelector('#btn-play-again-wordle')?.addEventListener('click', () => {
      sound.playClick();
      resetWordleRound();
    });
  }

  function handleWordleInput(key) {
    if (wordleState.isGameOver) return;

    if (key === 'ENTER') {
      if (wordleState.currentGuess.length === 5) {
        sound.playClick();
        wordleState.guesses.push(wordleState.currentGuess);
        if (wordleState.currentGuess === wordleState.secretWord) {
          wordleState.isGameOver = true;
          wordleState.won = true;
          wordleState.stats.played++;
          wordleState.stats.won++;
          sound.playSuccess();
          state.addXP(25, "Solved Pomodoro Break Wordle");
        } else if (wordleState.guesses.length >= 6) {
          wordleState.isGameOver = true;
          wordleState.won = false;
          wordleState.stats.played++;
        }
        wordleState.currentGuess = '';
        renderWordle();
      }
    } else if (key === 'DEL' || key === 'BACKSPACE') {
      if (wordleState.currentGuess.length > 0) {
        sound.playClick();
        wordleState.currentGuess = wordleState.currentGuess.slice(0, -1);
        renderWordle();
      }
    } else if (/^[A-Z]$/.test(key)) {
      if (wordleState.currentGuess.length < 5) {
        sound.playClick();
        wordleState.currentGuess += key;
        renderWordle();
      }
    }
  }

  setMinigameKeyHandler((e) => {
    if (activeMinigame !== 'wordle') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toUpperCase();
    if (key === 'ENTER' || key === 'BACKSPACE' || /^[A-Z]$/.test(key)) {
      e.preventDefault();
      handleWordleInput(key);
    }
  });

  renderWordle();
}

// ==========================================
// 2. TETRIS GAME ENGINE (Canvas)
// ==========================================

function initTetrisGame(container) {
  container.innerHTML = `
    <div class="flex flex-col sm:flex-row items-center justify-center gap-6 max-w-xl w-full select-none">
      
      <div class="relative bg-slate-900 p-2.5 rounded-3xl border-4 border-slate-700 shadow-2xl">
        <canvas id="tetris-canvas" width="220" height="440" class="rounded-2xl bg-slate-950 block"></canvas>
      </div>

      <div class="flex flex-col items-center sm:items-start space-y-3.5">
        
        <div class="grid grid-cols-2 sm:grid-cols-1 gap-3 w-full sm:w-44">
          <div class="bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-center shadow-sm">
            <span class="text-[10px] uppercase font-bold text-slate-400 block">Score</span>
            <span id="tetris-score" class="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono">0</span>
          </div>

          <div class="bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-center shadow-sm">
            <span class="text-[10px] uppercase font-bold text-slate-400 block">Lines Cleared</span>
            <span id="tetris-lines" class="text-2xl font-black text-emerald-500 font-mono">0</span>
          </div>
        </div>

        <button id="btn-restart-tetris" class="w-44 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition">
          🔄 Restart Tetris
        </button>

        <!-- On-Screen Controls for Touch & Mouse -->
        <div class="grid grid-cols-3 gap-1.5 w-44 pt-1">
          <div></div>
          <button id="ctrl-tetris-up" class="p-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl text-xs font-black shadow-sm" title="Rotate (Up Arrow)">🔄</button>
          <button id="ctrl-tetris-drop" class="p-3 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-700 dark:text-amber-300 rounded-xl text-xs font-black shadow-sm" title="Hard Drop (Space)">⏬</button>
          <button id="ctrl-tetris-left" class="p-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl text-xs font-black shadow-sm" title="Left">⬅️</button>
          <button id="ctrl-tetris-down" class="p-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl text-xs font-black shadow-sm" title="Soft Drop">⬇️</button>
          <button id="ctrl-tetris-right" class="p-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl text-xs font-black shadow-sm" title="Right">➡️</button>
        </div>

        <p class="text-[10px] text-slate-400 font-semibold text-center sm:text-left">
          Keys: ⬅️ ➡️ Move • ⬆️ Rotate • Space Drop
        </p>

      </div>

    </div>
  `;

  const canvas = container.querySelector('#tetris-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const COLS = 10;
  const ROWS = 20;
  const BLOCK_SIZE = 22;

  const SHAPES = [
    [[1, 1, 1, 1]],
    [[1, 1], [1, 1]],
    [[0, 1, 0], [1, 1, 1]],
    [[1, 0, 0], [1, 1, 1]],
    [[0, 0, 1], [1, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1, 0], [0, 1, 1]]
  ];

  const COLORS = [
    '#06B6D4', '#F59E0B', '#A855F7', '#3B82F6', '#F97316', '#10B981', '#EF4444'
  ];

  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let score = 0;
  let lines = 0;
  let currentPiece = null;
  let currentX = 0;
  let currentY = 0;
  let currentColor = '';
  let dropCounter = 0;
  let lastTime = 0;
  let isGameOver = false;

  function updateHud() {
    const scoreEl = container.querySelector('#tetris-score');
    const linesEl = container.querySelector('#tetris-lines');
    if (scoreEl) scoreEl.textContent = score;
    if (linesEl) linesEl.textContent = lines;
  }

  function spawnPiece() {
    const idx = Math.floor(Math.random() * SHAPES.length);
    currentPiece = SHAPES[idx].map(r => [...r]);
    currentColor = COLORS[idx];
    currentX = Math.floor(COLS / 2) - Math.floor(currentPiece[0].length / 2);
    currentY = 0;

    if (collide(currentX, currentY, currentPiece)) {
      isGameOver = true;
    }
  }

  function collide(x, y, piece) {
    for (let r = 0; r < piece.length; r++) {
      for (let c = 0; c < piece[r].length; c++) {
        if (piece[r][c]) {
          const newX = x + c;
          const newY = y + r;
          if (newX < 0 || newX >= COLS || newY >= ROWS) return true;
          if (newY >= 0 && board[newY][newX]) return true;
        }
      }
    }
    return false;
  }

  function merge() {
    for (let r = 0; r < currentPiece.length; r++) {
      for (let c = 0; c < currentPiece[r].length; c++) {
        if (currentPiece[r][c] && currentY + r >= 0) {
          board[currentY + r][currentX + c] = currentColor;
        }
      }
    }
  }

  function clearLines() {
    let rowCount = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(cell => cell !== 0)) {
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(0));
        rowCount++;
        r++;
      }
    }
    if (rowCount > 0) {
      lines += rowCount;
      score += rowCount * 100 * rowCount;
      sound.playSuccess();
      state.addXP(rowCount * 10, "Cleared Tetris Lines");
      updateHud();
    }
  }

  function drop() {
    if (!collide(currentX, currentY + 1, currentPiece)) {
      currentY++;
    } else {
      merge();
      clearLines();
      spawnPiece();
    }
    dropCounter = 0;
  }

  function hardDrop() {
    if (isGameOver || !currentPiece) return;
    while (!collide(currentX, currentY + 1, currentPiece)) {
      currentY++;
      score += 2;
    }
    sound.playClick();
    merge();
    clearLines();
    updateHud();
    spawnPiece();
    dropCounter = 0;
    draw();
  }

  function rotate() {
    if (!currentPiece) return;
    const rotated = currentPiece[0].map((_, i) => currentPiece.map(row => row[i]).reverse());
    if (!collide(currentX, currentY, rotated)) {
      currentPiece = rotated;
      sound.playClick();
    } else if (!collide(currentX - 1, currentY, rotated)) {
      currentX -= 1;
      currentPiece = rotated;
      sound.playClick();
    } else if (!collide(currentX + 1, currentY, rotated)) {
      currentX += 1;
      currentPiece = rotated;
      sound.playClick();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c]) {
          ctx.fillStyle = board[r][c];
          ctx.fillRect(c * BLOCK_SIZE + 1, r * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
        } else {
          ctx.strokeStyle = '#1E293B';
          ctx.strokeRect(c * BLOCK_SIZE, r * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
      }
    }

    if (currentPiece && !isGameOver) {
      // Ghost landing preview
      let ghostY = currentY;
      while (!collide(currentX, ghostY + 1, currentPiece)) {
        ghostY++;
      }
      if (ghostY > currentY) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        for (let r = 0; r < currentPiece.length; r++) {
          for (let c = 0; c < currentPiece[r].length; c++) {
            if (currentPiece[r][c]) {
              ctx.strokeRect((currentX + c) * BLOCK_SIZE + 2, (ghostY + r) * BLOCK_SIZE + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4);
            }
          }
        }
      }

      ctx.fillStyle = currentColor;
      for (let r = 0; r < currentPiece.length; r++) {
        for (let c = 0; c < currentPiece[r].length; c++) {
          if (currentPiece[r][c]) {
            ctx.fillRect((currentX + c) * BLOCK_SIZE + 1, (currentY + r) * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
          }
        }
      }
    }

    if (isGameOver) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#F43F5E';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 12);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '12px sans-serif';
      ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 12);
      ctx.fillText('Click Restart to play again', canvas.width / 2, canvas.height / 2 + 32);
    }
  }

  function gameUpdate(time = 0) {
    if (activeMinigame !== 'tetris') return;
    const deltaTime = lastTime ? (time - lastTime) : 0;
    lastTime = time;
    dropCounter += deltaTime;

    const speedMs = Math.max(220, 650 - Math.floor(lines / 5) * 45);
    if (!isGameOver && dropCounter > speedMs) {
      drop();
    }

    draw();
    if (!isGameOver) {
      tetrisLoop = requestAnimationFrame(gameUpdate);
    }
  }

  setMinigameKeyHandler((e) => {
    if (activeMinigame !== 'tetris' || isGameOver) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') {
        if (!collide(currentX - 1, currentY, currentPiece)) currentX--;
      } else if (e.key === 'ArrowRight') {
        if (!collide(currentX + 1, currentY, currentPiece)) currentX++;
      } else if (e.key === 'ArrowDown') {
        drop();
      } else if (e.key === 'ArrowUp') {
        rotate();
      } else if (e.key === ' ') {
        hardDrop();
      }
      draw();
    }
  });

  container.querySelector('#ctrl-tetris-left')?.addEventListener('click', () => {
    if (!isGameOver && !collide(currentX - 1, currentY, currentPiece)) { currentX--; draw(); }
  });
  container.querySelector('#ctrl-tetris-right')?.addEventListener('click', () => {
    if (!isGameOver && !collide(currentX + 1, currentY, currentPiece)) { currentX++; draw(); }
  });
  container.querySelector('#ctrl-tetris-down')?.addEventListener('click', () => {
    if (!isGameOver) { drop(); draw(); }
  });
  container.querySelector('#ctrl-tetris-up')?.addEventListener('click', () => {
    if (!isGameOver) { rotate(); draw(); }
  });
  container.querySelector('#ctrl-tetris-drop')?.addEventListener('click', () => {
    hardDrop();
  });

  container.querySelector('#btn-restart-tetris')?.addEventListener('click', () => {
    sound.playClick();
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    score = 0;
    lines = 0;
    lastTime = 0;
    dropCounter = 0;
    isGameOver = false;
    updateHud();
    spawnPiece();
    stopTetrisLoop();
    tetrisLoop = requestAnimationFrame(gameUpdate);
  });

  spawnPiece();
  stopTetrisLoop();
  tetrisLoop = requestAnimationFrame(gameUpdate);
}

// ==========================================
// 3. SUDOKU GAME ENGINE
// ==========================================

function hasSudokuConflict(board, r, c, val) {
  if (!val) return false;
  for (let i = 0; i < 9; i++) {
    if (i !== c && board[r][i] === val) return true;
    if (i !== r && board[i][c] === val) return true;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let rr = br; rr < br + 3; rr++) {
    for (let cc = bc; cc < bc + 3; cc++) {
      if ((rr !== r || cc !== c) && board[rr][cc] === val) return true;
    }
  }
  return false;
}

function initSudokuGame(container) {
  const getCurrentPuzzle = () => SUDOKU_PUZZLES[sudokuState.puzzleIndex % SUDOKU_PUZZLES.length];

  if (!sudokuState.board || sudokuState.board.length !== 9) {
    sudokuState.board = JSON.parse(JSON.stringify(getCurrentPuzzle().initial));
    sudokuState.isComplete = false;
  }

  function renderSudoku() {
    const currentPuzzle = getCurrentPuzzle();
    let gridHtml = '';

    for (let r = 0; r < 9; r++) {
      gridHtml += '<div class="flex justify-center">';
      for (let c = 0; c < 9; c++) {
        const val = sudokuState.board[r][c];
        const isInitial = currentPuzzle.initial[r][c] !== 0;
        const isSelected = sudokuState.selectedRow === r && sudokuState.selectedCol === c;
        const isSameNumber = val !== 0 && sudokuState.selectedRow !== null && sudokuState.selectedCol !== null && sudokuState.board[sudokuState.selectedRow][sudokuState.selectedCol] === val;
        const isConflict = !isInitial && val !== 0 && hasSudokuConflict(sudokuState.board, r, c, val);

        let borderClasses = 'border border-slate-300 dark:border-slate-700';
        if (r % 3 === 2 && r !== 8) borderClasses += ' border-b-2 border-b-slate-900 dark:border-b-slate-300';
        if (c % 3 === 2 && c !== 8) borderClasses += ' border-r-2 border-r-slate-900 dark:border-r-slate-300';

        let bgClass = 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300';
        if (isSelected) {
          bgClass = isConflict ? 'bg-rose-600 text-white font-black' : 'bg-indigo-600 text-white font-black';
        } else if (isConflict) {
          bgClass = 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 font-black';
        } else if (isSameNumber) {
          bgClass = 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300';
        } else if (isInitial) {
          bgClass = 'bg-slate-100 dark:bg-slate-800/90 font-black text-slate-900 dark:text-white';
        }

        gridHtml += `
          <button class="sudoku-cell w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-sm sm:text-base font-bold transition select-none ${borderClasses} ${bgClass}" data-r="${r}" data-c="${c}">
            ${val !== 0 ? val : ''}
          </button>
        `;
      }
      gridHtml += '</div>';
    }

    container.innerHTML = `
      <div class="flex flex-col items-center max-w-md w-full space-y-3.5">
        
        <div class="flex items-center justify-between w-full px-2">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">
            #${(sudokuState.puzzleIndex % SUDOKU_PUZZLES.length) + 1} ${currentPuzzle.name} • Fill 1-9
          </span>
          <div class="flex items-center gap-3">
            <button id="btn-hint-sudoku" class="text-xs font-black text-amber-600 dark:text-amber-400 hover:underline">
              💡 Hint
            </button>
            <button id="btn-next-sudoku" class="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline">
              🔄 Next Puzzle
            </button>
          </div>
        </div>

        <!-- 9x9 Board -->
        <div class="border-2 border-slate-900 dark:border-slate-300 rounded-2xl overflow-hidden shadow-lg bg-white dark:bg-slate-900">
          ${gridHtml}
        </div>

        ${sudokuState.isComplete ? `
          <div class="p-3 px-6 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-center font-bold text-xs sm:text-sm animate-scaleUp">
            🎉 Sudoku Solved! Sharp analytical focus (+30 XP)!
          </div>
        ` : ''}

        <!-- Number Pad 1 - 9 + Eraser -->
        <div class="grid grid-cols-5 gap-2 w-full pt-1">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => `
            <button class="sudoku-numpad-btn py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-black text-base hover:bg-indigo-600 hover:text-white active:scale-95 transition shadow-sm" data-num="${num}">
              ${num}
            </button>
          `).join('')}
          <button id="btn-sudoku-clear" class="py-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 font-black text-xs hover:bg-rose-200 active:scale-95 transition shadow-sm">
            Erase ⌫
          </button>
        </div>

      </div>
    `;

    container.querySelectorAll('.sudoku-cell').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        sudokuState.selectedRow = parseInt(e.currentTarget.dataset.r, 10);
        sudokuState.selectedCol = parseInt(e.currentTarget.dataset.c, 10);
        renderSudoku();
      });
    });

    container.querySelectorAll('.sudoku-numpad-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const num = parseInt(e.currentTarget.dataset.num, 10);
        fillSelectedCell(num);
      });
    });

    container.querySelector('#btn-sudoku-clear')?.addEventListener('click', () => {
      fillSelectedCell(0);
    });

    container.querySelector('#btn-hint-sudoku')?.addEventListener('click', () => {
      if (sudokuState.isComplete) return;
      const puz = getCurrentPuzzle();
      let targetR = sudokuState.selectedRow;
      let targetC = sudokuState.selectedCol;
      if (targetR === null || targetC === null || puz.initial[targetR][targetC] !== 0 || sudokuState.board[targetR][targetC] === puz.solution[targetR][targetC]) {
        // Pick first unfilled or wrong cell
        outer: for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (sudokuState.board[r][c] !== puz.solution[r][c]) {
              targetR = r;
              targetC = c;
              break outer;
            }
          }
        }
      }
      if (targetR !== null && targetC !== null) {
        sudokuState.selectedRow = targetR;
        sudokuState.selectedCol = targetC;
        fillSelectedCell(puz.solution[targetR][targetC]);
      }
    });

    container.querySelector('#btn-next-sudoku')?.addEventListener('click', () => {
      sound.playClick();
      sudokuState.puzzleIndex++;
      const nextPuzzle = getCurrentPuzzle();
      sudokuState.board = JSON.parse(JSON.stringify(nextPuzzle.initial));
      sudokuState.selectedRow = null;
      sudokuState.selectedCol = null;
      sudokuState.isComplete = false;
      renderSudoku();
    });
  }

  function fillSelectedCell(num) {
    if (sudokuState.selectedRow === null || sudokuState.selectedCol === null) return;
    const currentPuzzle = getCurrentPuzzle();
    const isInitial = currentPuzzle.initial[sudokuState.selectedRow][sudokuState.selectedCol] !== 0;
    if (isInitial) return;

    sound.playClick();
    sudokuState.board[sudokuState.selectedRow][sudokuState.selectedCol] = num;

    let isCorrect = true;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (sudokuState.board[r][c] !== currentPuzzle.solution[r][c]) {
          isCorrect = false;
          break;
        }
      }
      if (!isCorrect) break;
    }

    if (isCorrect && !sudokuState.isComplete) {
      sudokuState.isComplete = true;
      sound.playSuccess();
      state.addXP(30, "Completed Pomodoro Break Sudoku");
    }

    renderSudoku();
  }

  setMinigameKeyHandler((e) => {
    if (activeMinigame !== 'sudoku') return;
    if (/^[1-9]$/.test(e.key)) {
      e.preventDefault();
      fillSelectedCell(parseInt(e.key, 10));
    } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      e.preventDefault();
      fillSelectedCell(0);
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      if (sudokuState.selectedRow === null || sudokuState.selectedCol === null) {
        sudokuState.selectedRow = 0;
        sudokuState.selectedCol = 0;
      } else {
        if (e.key === 'ArrowUp') sudokuState.selectedRow = (sudokuState.selectedRow + 8) % 9;
        if (e.key === 'ArrowDown') sudokuState.selectedRow = (sudokuState.selectedRow + 1) % 9;
        if (e.key === 'ArrowLeft') sudokuState.selectedCol = (sudokuState.selectedCol + 8) % 9;
        if (e.key === 'ArrowRight') sudokuState.selectedCol = (sudokuState.selectedCol + 1) % 9;
      }
      renderSudoku();
    }
  });

  renderSudoku();
}
