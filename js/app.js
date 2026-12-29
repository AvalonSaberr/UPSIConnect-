/**
 * UPSIConnect+ Main Application Controller
 * Handles SPA navigation across all 13 modules, authentication state routing,
 * daily login reward check-in modal, header state synchronization,
 * language switching, notifications, and responsive navigation.
 */

import { state } from './state.js';
import { sound } from './audio.js';
import { t, getLang, setLang } from './data/i18n.js';
import { DAILY_LOGIN_REWARDS } from './data/initialData.js';
import { renderDashboard } from './modules/dashboard.js';
import { renderPomodoro } from './modules/pomodoro.js';
import { renderEisenhower } from './modules/eisenhower.js';
import { renderChecklists } from './modules/checklists.js';
import { renderLibrary } from './modules/library.js';
import { renderTimetable } from './modules/timetable.js';
import { renderMentalHealth } from './modules/mentalhealth.js';
import { renderQuests } from './modules/quests.js';
import { renderGamification } from './modules/gamification.js';
import { renderShop } from './modules/shop.js';
import { renderCalendar } from './modules/calendar.js';
import { renderChatbot } from './modules/chatbot.js';
import { renderReports } from './modules/reports.js';
import { renderProfile } from './modules/profile.js';
import { renderSettings } from './modules/settings.js';
import { renderAuth } from './modules/auth.js';

let currentTab = state.currentUser ? 'dashboard' : 'auth';

// Global tab navigation accessible anywhere
window.navigateToTab = function(tabName) {
  // Allow access to auth, settings, and profile freely; other tabs require a student or guest session
  if (!state.currentUser && tabName !== 'auth' && tabName !== 'settings' && tabName !== 'profile') {
    currentTab = 'auth';
    showToast('🔐 Please Sign In or tap "Guest Mode (Quick Explore)" to access the Dashboard!', 'info');
  } else {
    currentTab = tabName;
  }

  // Restore equipped theme when navigating away
  state.applyThemePalette();

  sound.playClick();
  updateNavigationUI();
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

document.addEventListener('DOMContentLoaded', () => {
  state.applyAccessibility();
  initTheme();
  initLanguage();
  initHeader();
  initDailyRewardModal();
  initInstallAppModal();
  initNotificationsDropdown();
  initAccessibilityDropdown();
  initNavigation();
  initSidebarAuth();
  initSessionActivityTracker();

  // If user is not logged in initially, route to auth tab
  if (!state.currentUser) {
    currentTab = 'auth';
  }

  updateNavigationUI();
  renderCurrentView();

  // Subscribe to central state changes to refresh UI components
  state.subscribe((data, event) => {
    updateHeaderUI();
    updateDailyRewardIndicator();

    if (event) {
      if (event.type === 'XP_GAINED' && event.leveledUp) {
        showToast(`🎉 LEVEL UP! You reached Student Level ${event.level}!`, 'level');
      } else if (event.type === 'FITNESS_XP_GAINED' && event.leveledUp) {
        showToast(`💪 FITNESS LEVEL UP! You reached Fitness Level ${event.fitnessLevel}!`, 'level');
      } else if (event.type === 'DATA_PURGED') {
        showToast("⚠️ All personal activity data has been purged successfully.", "info");
        renderCurrentView();
      } else if (event.type === 'ACCOUNT_DEACTIVATED') {
        currentTab = 'auth';
        updateNavigationUI();
        renderCurrentView();
        showToast("🚫 Your account has been permanently deactivated and removed.", "info");
      } else if (event.type === 'AUTH_LOGOUT') {
        currentTab = 'auth';
        updateNavigationUI();
        renderCurrentView();
        showToast("Signed out successfully. See you soon!", "info");
      } else if (event.type === 'AUTH_LOGIN') {
        currentTab = 'dashboard';
        updateNavigationUI();
        renderCurrentView();
        showToast(`Welcome back, ${state.data?.profile?.name || 'Scholar'}! ✨`, "level");
      }
    }
  });
});

export function applyTheme(themeMode) {
  const isDark = themeMode === 'dark';
  const root = document.documentElement;

  if (isDark) {
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
    root.style.colorScheme = 'light';
  }

  localStorage.setItem('UPSICONNECT_THEME', isDark ? 'dark' : 'light');

  // Update header toggle button
  const themeToggleBtn = document.getElementById('btn-theme-toggle');
  if (themeToggleBtn) {
    const iconEl = themeToggleBtn.querySelector('.theme-icon');
    if (iconEl) iconEl.textContent = isDark ? '☀️' : '🌙';
    themeToggleBtn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
  }

  // Update browser header color for Chrome / Android UI
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', isDark ? '#090D16' : '#7A1315');
  }

  // Sync active theme background palette
  if (state && typeof state.applyThemePalette === 'function') {
    state.applyThemePalette();
  }
}

export function toggleTheme() {
  const isCurrentlyDark = document.documentElement.classList.contains('dark');
  const nextTheme = isCurrentlyDark ? 'light' : 'dark';
  applyTheme(nextTheme);
  renderCurrentView(); // re-render charts and themed components
  return !isCurrentlyDark;
}

// Make accessible globally on window
window.applyTheme = applyTheme;
window.toggleTheme = toggleTheme;

function initTheme() {
  const savedTheme = localStorage.getItem('UPSICONNECT_THEME');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'light');
  
  applyTheme(initialTheme);

  const themeToggleBtn = document.getElementById('btn-theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      sound.playClick();
      toggleTheme();
    });
  }
}

function initLanguage() {
  const currentLang = getLang();
  const langLabel = document.getElementById('lang-label');
  if (langLabel) langLabel.textContent = currentLang === 'ms' ? 'BM' : currentLang.toUpperCase();

  const btnLangToggle = document.getElementById('btn-lang-toggle');
  if (btnLangToggle) {
    btnLangToggle.addEventListener('click', () => {
      sound.playClick();
      const newLang = getLang() === 'en' ? 'ms' : 'en';
      setLang(newLang);
      if (langLabel) langLabel.textContent = newLang === 'ms' ? 'BM' : newLang.toUpperCase();
      renderCurrentView();
      updateNavigationLabels();
    });
  }
}

function initHeader() {
  updateHeaderUI();
  updateDailyRewardIndicator();
}

function updateHeaderUI() {
  if (!state.data || !state.data.profile) return;
  const { profile } = state.data;
  const nextLevelXp = state.getXpForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / nextLevelXp) * 100));

  const levelBadge = document.getElementById('header-level-badge');
  const fitnessBadge = document.getElementById('header-fitness-badge');
  const rankBadge = document.getElementById('header-rank-badge');
  const rankText = document.getElementById('header-rank-text');
  const streakBadge = document.getElementById('header-streak-badge');
  const coinsBadge = document.getElementById('header-coins-badge');
  const xpBar = document.getElementById('header-xp-bar');
  const avatarEl = document.getElementById('header-avatar');
  const nameEl = document.getElementById('header-user-name');
  const notifBadge = document.getElementById('notif-unread-count');

  if (levelBadge) levelBadge.textContent = `Lvl ${profile.level}`;
  if (fitnessBadge) fitnessBadge.textContent = `Lvl ${profile.fitnessLevel || 1}`;
  if (streakBadge) streakBadge.textContent = `${profile.streak} ${t('streakDays')}`;
  if (coinsBadge) coinsBadge.textContent = `${profile.coins}`;
  if (xpBar) xpBar.style.width = `${xpPct}%`;

  if (rankBadge && rankText) {
    const rankInfo = state.getRankInfo();
    rankText.textContent = `${rankInfo.icon} ${rankInfo.shortTitle}`;
    rankBadge.className = `hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-black transition border ${rankInfo.badgeClass}`;
  }
  
  if (avatarEl) {
    if (profile.photoUrl) {
      avatarEl.innerHTML = `<img src="${profile.photoUrl}" class="w-full h-full object-cover rounded-xl" />`;
    } else {
      avatarEl.textContent = profile.avatar || "👩‍🎓";
    }
  }
  
  if (nameEl) nameEl.textContent = profile.name || profile.username;

  const unreadCount = (state.data.notifications || []).filter(n => !n.read).length;
  if (notifBadge) {
    if (unreadCount > 0) {
      notifBadge.textContent = unreadCount;
      notifBadge.classList.remove('hidden');
    } else {
      notifBadge.classList.add('hidden');
    }
  }
}

// --- Daily Login Reward Modal & Claim Engine ---

function updateDailyRewardIndicator() {
  const btnReward = document.getElementById('btn-header-daily-reward');
  if (!btnReward) return;

  const rewardStatus = state.checkDailyLoginReward();
  if (rewardStatus.canClaim) {
    btnReward.classList.add('animate-pulse');
  } else {
    btnReward.classList.remove('animate-pulse');
  }
}

function initDailyRewardModal() {
  const btnHeaderReward = document.getElementById('btn-header-daily-reward');
  const modal = document.getElementById('daily-reward-modal');
  const btnClaim = document.getElementById('btn-claim-daily-modal');
  const btnClose = document.getElementById('btn-close-daily-modal');

  const openModal = () => {
    sound.playClick();
    renderDailyRewardCalendar();
    if (modal) modal.classList.remove('hidden');
  };

  const closeModal = () => {
    sound.playClick();
    if (modal) modal.classList.add('hidden');
  };

  if (btnHeaderReward) btnHeaderReward.addEventListener('click', openModal);
  if (btnClose) btnClose.addEventListener('click', closeModal);

  if (btnClaim) {
    btnClaim.addEventListener('click', () => {
      const reward = state.claimDailyLoginReward();
      if (reward) {
        renderDailyRewardCalendar();
        updateDailyRewardIndicator();
        updateHeaderUI();
      } else {
        showToast("You have already checked in and claimed today's reward! Come back tomorrow!", 'info');
      }
    });
  }
}

function renderDailyRewardCalendar() {
  const grid = document.getElementById('daily-reward-calendar-grid');
  const btnClaim = document.getElementById('btn-claim-daily-modal');
  if (!grid) return;

  const { canClaim, day: currentStreakDay } = state.checkDailyLoginReward();

  if (btnClaim) {
    if (canClaim) {
      btnClaim.disabled = false;
      btnClaim.classList.remove('opacity-50', 'cursor-not-allowed');
      btnClaim.innerHTML = `✨ Claim Day ${currentStreakDay} (+${DAILY_LOGIN_REWARDS[currentStreakDay - 1]?.coins || 20} Coins)`;
    } else {
      btnClaim.disabled = true;
      btnClaim.classList.add('opacity-50', 'cursor-not-allowed');
      btnClaim.innerHTML = `✅ Claimed Today (Streak Day ${currentStreakDay})`;
    }
  }

  grid.innerHTML = DAILY_LOGIN_REWARDS.map(r => {
    const isToday = r.day === currentStreakDay;
    const isPast = r.day < currentStreakDay || (!canClaim && isToday);
    
    return `
      <div class="p-2 sm:p-2.5 rounded-2xl border text-center transition ${
        isToday && canClaim 
          ? 'bg-gradient-to-b from-amber-400/20 to-red-600/20 border-yellow-400 ring-2 ring-yellow-400 shadow-md scale-105' 
          : isPast 
            ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60' 
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }">
        <span class="text-[9px] font-black uppercase text-slate-400 block">D${r.day}</span>
        <span class="text-lg sm:text-xl block my-1">${r.icon}</span>
        <span class="text-[10px] font-black text-amber-600 dark:text-amber-400 block">+${r.coins}🪙</span>
        <span class="text-[8px] font-bold text-slate-400 block">+${r.xp}XP</span>
      </div>
    `;
  }).join('');
}

// --- Desktop App & Self-Hosting Modal ---

function initInstallAppModal() {
  const btnHeaderInstall = document.getElementById('btn-header-install');
  const modal = document.getElementById('install-app-modal');
  const btnClose = document.getElementById('btn-close-install-modal');

  const openModal = () => {
    sound.playClick();
    if (modal) modal.classList.remove('hidden');
  };

  const closeModal = () => {
    sound.playClick();
    if (modal) modal.classList.add('hidden');
  };

  if (btnHeaderInstall) btnHeaderInstall.addEventListener('click', openModal);
  if (btnClose) btnClose.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
}

// --- Notifications Dropdown ---

function initNotificationsDropdown() {
  const btn = document.getElementById('btn-notifications');
  const dropdown = document.getElementById('notifications-dropdown');
  const btnMarkRead = document.getElementById('btn-mark-notifs-read');

  if (btn && dropdown) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      dropdown.classList.toggle('hidden');
      renderNotificationsList();
    });

    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
        dropdown.classList.add('hidden');
      }
    });
  }

  if (btnMarkRead) {
    btnMarkRead.addEventListener('click', () => {
      state.markNotificationsAsRead();
      renderNotificationsList();
      updateHeaderUI();
    });
  }
}

function initAccessibilityDropdown() {
  const btn = document.getElementById('btn-header-accessibility');
  const dropdown = document.getElementById('accessibility-dropdown');
  if (!btn || !dropdown) return;

  function renderA11yMenu() {
    const cfg = state.getAccessibility();
    dropdown.innerHTML = `
      <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
        <span class="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">♿ Accessibility Mode</span>
        <button id="a11y-pop-reset" class="text-[10px] font-bold text-red-600 dark:text-red-400 hover:underline">Reset</button>
      </div>

      <div class="space-y-1.5">
        <span class="text-[10px] font-bold uppercase text-slate-400 block">Text Size</span>
        <div class="grid grid-cols-4 gap-1">
          ${[
            { id: 'small', label: 'A-' },
            { id: 'normal', label: 'A' },
            { id: 'large', label: 'A+' },
            { id: 'xlarge', label: 'A++' }
          ].map(opt => `
            <button class="a11y-pop-font py-1.5 rounded-xl text-xs font-black transition ${cfg.fontSize === opt.id ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200'}" data-size="${opt.id}">
              ${opt.label}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="space-y-1.5">
        <div class="flex justify-between text-[10px] font-bold uppercase text-slate-400">
          <span>Screen Zoom</span>
          <span class="text-slate-700 dark:text-slate-200">${cfg.zoom}%</span>
        </div>
        <div class="grid grid-cols-4 gap-1">
          ${[90, 100, 110, 120].map(z => `
            <button class="a11y-pop-zoom py-1.5 rounded-xl text-[11px] font-black transition ${Number(cfg.zoom) === z ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200'}" data-zoom="${z}">
              ${z}%
            </button>
          `).join('')}
        </div>
      </div>

      <div class="space-y-1.5 pt-1">
        ${[
          { key: 'highContrast', label: '🌓 High Contrast' },
          { key: 'readableFont', label: '📖 Readable Spacing' },
          { key: 'reduceMotion', label: '🛑 Reduce Motion' },
          { key: 'largeTargets', label: '👆 Larger Buttons' }
        ].map(tItem => `
          <button class="a11y-pop-toggle w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between border transition ${cfg[tItem.key] ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-700 dark:text-emerald-300' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}" data-key="${tItem.key}">
            <span>${tItem.label}</span>
            <span>${cfg[tItem.key] ? 'ON' : 'OFF'}</span>
          </button>
        `).join('')}
      </div>

      <button id="a11y-pop-open-settings" class="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-black text-slate-700 dark:text-slate-200 transition">
        ⚙️ Full Accessibility Settings →
      </button>
    `;

    dropdown.querySelector('#a11y-pop-reset')?.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      state.resetAccessibility();
      renderA11yMenu();
    });

    dropdown.querySelectorAll('.a11y-pop-font').forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        state.updateAccessibility({ fontSize: b.dataset.size });
        renderA11yMenu();
      });
    });

    dropdown.querySelectorAll('.a11y-pop-zoom').forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        state.updateAccessibility({ zoom: parseInt(b.dataset.zoom, 10) });
        renderA11yMenu();
      });
    });

    dropdown.querySelectorAll('.a11y-pop-toggle').forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        const k = b.dataset.key;
        const curr = state.getAccessibility();
        state.updateAccessibility({ [k]: !curr[k] });
        renderA11yMenu();
      });
    });

    dropdown.querySelector('#a11y-pop-open-settings')?.addEventListener('click', () => {
      dropdown.classList.add('hidden');
      window.navigateToTab('settings');
    });
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    dropdown.classList.toggle('hidden');
    if (!dropdown.classList.contains('hidden')) {
      renderA11yMenu();
    }
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
      dropdown.classList.add('hidden');
    }
  });
}

function renderNotificationsList() {
  const list = document.getElementById('notifications-list');
  if (!list) return;

  const notifs = state.data?.notifications || [];
  if (notifs.length === 0) {
    list.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">${t('noNotifications')}</div>`;
    return;
  }

  list.innerHTML = notifs.map(n => `
    <div class="p-3 border-b border-slate-100 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition flex items-start gap-2.5 ${!n.read ? 'bg-red-50/40 dark:bg-red-950/20' : ''}">
      <span class="text-base">${n.type === 'level' ? '🎉' : n.type === 'achievement' ? '🏆' : n.type === 'welcome' ? '✨' : '🔔'}</span>
      <div class="flex-1">
        <p class="text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug">${n.text}</p>
        <span class="text-[10px] text-slate-400 mt-1 block">${n.time}</span>
      </div>
    </div>
  `).join('');
}

// --- Cybersecurity: Session Inactivity & Auto-Lock Engine ---

function initSessionActivityTracker() {
  const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
  let lastTouch = 0;
  events.forEach(evt => {
    window.addEventListener(evt, () => {
      const now = Date.now();
      if (now - lastTouch > 15000) { // throttle update every 15s
        lastTouch = now;
        state.touchSessionActivity();
      }
    }, { passive: true });
  });

  // Check inactivity every 60 seconds
  setInterval(() => {
    if (state.checkSessionInactivity()) {
      showToast('🛡️ Session expired due to inactivity. Signed out for security.', 'info');
      window.navigateToTab('auth');
    }
  }, 60000);

  // Smooth mouse-wheel horizontal scrolling for horizontal scroll containers
  window.addEventListener('wheel', (e) => {
    const scrollContainer = e.target.closest?.('.horizontal-scrollbar, .custom-scroll-x');
    if (scrollContainer && scrollContainer.scrollWidth > scrollContainer.clientWidth) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        scrollContainer.scrollLeft += e.deltaY;
      }
    }
  }, { passive: false });
}

// --- Sidebar Authentication & Navigation Controls ---

function initSidebarAuth() {
  const btnSignOut = document.getElementById('btn-sidebar-signout');
  if (btnSignOut) {
    btnSignOut.addEventListener('click', () => {
      sound.playClick();
      state.signOut();
    });
  }
}

function initNavigation() {
  document.querySelectorAll('[data-nav-target]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.dataset.navTarget;
      window.navigateToTab(target);
    });
  });
}

function updateNavigationUI() {
  document.querySelectorAll('[data-nav-target]').forEach(btn => {
    const target = btn.dataset.navTarget;
    if (target === currentTab) {
      btn.classList.add('nav-active');
      btn.classList.remove('nav-inactive');
    } else {
      btn.classList.remove('nav-active');
      btn.classList.add('nav-inactive');
    }
  });
}

function updateNavigationLabels() {
  updateHeaderUI();
}

function renderCurrentView() {
  const mainContainer = document.getElementById('main-view-container');
  if (!mainContainer) return;

  mainContainer.innerHTML = '';

  // If user is unauthenticated and not viewing settings or profile, render Auth view
  if ((!state.currentUser && currentTab !== 'settings' && currentTab !== 'profile') || currentTab === 'auth') {
    renderAuth(mainContainer);
    return;
  }

  switch (currentTab) {
    case 'dashboard':
      renderDashboard(mainContainer);
      break;
    case 'pomodoro':
      renderPomodoro(mainContainer);
      break;
    case 'eisenhower':
      renderEisenhower(mainContainer);
      break;
    case 'checklists':
      renderChecklists(mainContainer);
      break;
    case 'library':
      renderLibrary(mainContainer);
      break;
    case 'timetable':
      renderTimetable(mainContainer);
      break;
    case 'health':
      renderMentalHealth(mainContainer);
      break;
    case 'quests':
      renderQuests(mainContainer);
      break;
    case 'gamification':
      renderGamification(mainContainer);
      break;
    case 'shop':
      renderShop(mainContainer);
      break;
    case 'calendar':
      renderCalendar(mainContainer);
      break;
    case 'chatbot':
      renderChatbot(mainContainer);
      break;
    case 'reports':
      renderReports(mainContainer);
      break;
    case 'profile':
      renderProfile(mainContainer);
      break;
    case 'settings':
      renderSettings(mainContainer);
      break;
    case 'auth':
      renderAuth(mainContainer);
      break;
    default:
      renderDashboard(mainContainer);
  }
}

// Global Toast notification helper
function showToast(message, type = 'info') {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return;

  const toast = document.createElement('div');
  toast.className = `p-3 px-4 rounded-2xl shadow-xl border text-xs font-bold text-white flex items-center gap-2 transform transition-all duration-300 translate-y-4 opacity-0 ${
    type === 'level' ? 'bg-gradient-to-r from-yellow-500 to-red-600 border-yellow-300' :
    type === 'xp' ? 'bg-gradient-to-r from-slate-900 to-slate-800 border-yellow-400 text-yellow-300' :
    'bg-slate-900 border-slate-700'
  }`;

  toast.innerHTML = `
    <span>${type === 'level' ? '🎉' : type === 'xp' ? '⚡' : '✨'}</span>
    <span>${message}</span>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  }, 50);

  setTimeout(() => {
    toast.classList.add('translate-y-4', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
