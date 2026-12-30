/**
 * UPSIConnect+ Main Dashboard View
 * Features rich UPSI branding (White, Red, Black, Yellow),
 * Steam-style Character Profile Showcase, Daily Login Check-in banner,
 * quick action tiles, timetable snapshot, active quests, and priority tasks.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';
import { SHOP_ITEMS, calculateRankInfo } from '../data/initialData.js';
import { escapeHtml } from '../utils/crypto.js';

export function renderDashboard(container) {
  const { profile, quests, tasks, timetable, todayLogs } = state.data;
  
  // Calculate Student Level & Fitness Level math + Default Rank
  const nextLevelXp = state.getXpForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / nextLevelXp) * 100));
  const fitLvl = profile.fitnessLevel || 1;
  const fitXp = profile.fitnessXp || 0;
  const nextFitXp = state.getFitnessXpForNextLevel(fitLvl);
  const fitPct = Math.min(100, Math.round((fitXp / nextFitXp) * 100));
  const rankInfo = calculateRankInfo(profile.level || 1, fitLvl);

  // Equipped aesthetics
  const equippedBorderItem = SHOP_ITEMS.find(i => i.id === profile.equipped?.border);
  const equippedFrameItem = SHOP_ITEMS.find(i => i.id === profile.equipped?.frame);
  const equippedTitleItem = SHOP_ITEMS.find(i => i.id === profile.equipped?.title);
  const equippedThemeItem = SHOP_ITEMS.find(i => i.id === (profile.equipped?.theme || 'theme_upsi_royal'));

  const borderClass = equippedBorderItem?.previewClass || "border-2 border-red-500/30";
  const frameClass = equippedFrameItem?.previewClass || "ring-2 ring-red-500/50";
  const bgClass = equippedThemeItem?.previewClass ? `${equippedThemeItem.previewClass} text-white` : "card-gradient text-white";

  // Filter urgent tasks, checklists & active quests
  const urgentTasks = (tasks || []).filter(t => t.quadrant === 'do_first' && !t.completed).slice(0, 3);
  const activeChecklists = (state.data.checklists || []).slice(0, 3);
  const recentLibraryFiles = (state.data.libraryFiles || []).slice(0, 3);
  const activeDailyQuests = (quests || []).filter(q => q.type === 'daily' && !q.claimed).slice(0, 3);
  const activeGroupSessions = (state.data.groupStudySessions || []).filter(s => s.status === 'active');

  // Today's classes
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = daysOfWeek[new Date().getDay()];
  const todayClasses = (timetable || []).filter(c => c.day.toLowerCase() === currentDayName.toLowerCase());

  // Daily Check-in status
  const { canClaim, day } = state.checkDailyLoginReward();

  container.innerHTML = `
    <div class="space-y-6 sm:space-y-8 animate-scaleUp">
      
      <!-- ============================================================== -->
      <!-- 0. DAILY LOGIN REWARD CHECK-IN BANNER (IF UNCLAIMED)           -->
      <!-- ============================================================== -->
      ${canClaim ? `
        <div class="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500 via-red-600 to-upsi-maroon text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 border border-yellow-400/40 animate-pulse">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner flex-shrink-0">
              🎁
            </div>
            <div>
              <h3 class="text-sm sm:text-base font-black flex items-center gap-2">
                <span>Daily UPSI Coins Check-In Ready!</span>
                <span class="text-xs px-2 py-0.5 rounded-full bg-yellow-400 text-black font-black uppercase">Day ${day}</span>
              </h3>
              <p class="text-xs text-rose-100 font-semibold mt-0.5">
                Claim your daily streak reward now to earn UPSI coins and level up faster!
              </p>
            </div>
          </div>
          <button id="btn-dash-claim-reward" class="py-2.5 px-6 rounded-2xl bg-white text-red-700 hover:bg-yellow-50 text-xs font-black shadow-md hover:scale-105 transition flex-shrink-0">
            ✨ Claim Day ${day} Coins
          </button>
        </div>
      ` : ''}

      <!-- ============================================================== -->
      <!-- 1. STEAM-STYLE CHARACTER PROFILE SPOTLIGHT & HERO BANNER       -->
      <!-- ============================================================== -->
      <section class="relative rounded-3xl p-6 sm:p-8 overflow-hidden shadow-2xl ${borderClass} ${bgClass}">
        
        <!-- Subtle Ambient University Glow Overlay -->
        <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-red-600/30 blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-yellow-400/20 blur-3xl pointer-events-none"></div>

        <div class="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          
          <!-- Left: Avatar with Equipped Frame & Student Identity -->
          <div class="flex items-center gap-5 sm:gap-6">
            
            <!-- Avatar Frame Container -->
            <div class="relative flex-shrink-0 cursor-pointer" onclick="window.navigateToTab('profile')">
              <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-slate-900/90 flex items-center justify-center text-4xl sm:text-5xl shadow-2xl overflow-hidden border border-white/20 ${frameClass}">
                ${profile.photoUrl ? `<img src="${profile.photoUrl}" class="w-full h-full object-cover" />` : profile.avatar || "👩‍🎓"}
              </div>
              <div class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[10px] text-white font-black" title="Active Student">
                ✓
              </div>
            </div>

            <!-- Identity Info -->
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  ${profile.name || profile.username}
                </h2>
                <!-- Default Composite Rank Badge -->
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-black/40 text-amber-300 border border-amber-400/50 inline-flex items-center gap-1" title="Default Profile Rank (Student Level + Fitness Level)">
                  <span>${rankInfo.icon}</span>
                  <span>${rankInfo.shortTitle}</span>
                </span>
                <!-- Equipped Title Badge -->
                <span class="px-3 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${equippedTitleItem?.tagColor || 'bg-amber-400/20 text-yellow-300 border border-yellow-400/50'}">
                  ${equippedTitleItem?.name || profile.title || "Freshman Explorer"}
                </span>
              </div>

              <p class="text-xs text-slate-200 font-bold flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span class="inline-flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/20">
                  <img src="assets/logo.png" alt="UPSI Logo" class="w-4 h-4 object-contain">
                  <span>${profile.campus || 'Kampus Sultan Abdul Jalil (KSAJ)'}</span>
                </span>
                <span>•</span>
                <span>🏛️ ${profile.college || 'Ungku Omar College (KUO)'}</span>
                <span>•</span>
                <span>🎓 ${profile.faculty || 'FBK'}</span>
              </p>

              <p class="text-[11px] text-slate-400 line-clamp-1 italic">
                "${profile.bio || 'Excited to embark on my academic and wellness journey at UPSI!'}"
              </p>
            </div>

          </div>

          <!-- Right: Student Level, Fitness Level, XP Bars, Coins & Streaks -->
          <div class="w-full md:w-auto flex flex-col gap-2.5 min-w-[260px] bg-black/50 backdrop-blur-md p-4 rounded-2xl border border-white/15">
            
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2.5 py-1 rounded-xl bg-gradient-to-r from-yellow-500 to-red-600 text-white font-black text-[11px] shadow-md">
                  🎓 ${t('level')} ${profile.level}
                </span>
                <span class="px-2.5 py-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-[11px] shadow-md">
                  💪 Fit ${t('level')} ${fitLvl}
                </span>
              </div>

              <!-- UPSI Coins Balance -->
              <button class="flex items-center gap-1.5 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-400/60 px-3 py-1 rounded-xl text-xs font-black text-yellow-300 transition" onclick="window.navigateToTab('shop')">
                <span>🪙</span>
                <span>${profile.coins}</span>
              </button>
            </div>

            <!-- Academic & Fitness XP Progress Bars -->
            <div class="space-y-1.5">
              <div>
                <div class="flex justify-between text-[10px] font-bold text-slate-300 mb-0.5">
                  <span>Study XP</span>
                  <span>${profile.xp} / ${nextLevelXp}</span>
                </div>
                <div class="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-white/10">
                  <div class="bg-gradient-to-r from-yellow-400 via-amber-500 to-red-500 h-full rounded-full transition-all duration-700" style="width: ${xpPct}%"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-[10px] font-bold text-emerald-300 mb-0.5">
                  <span>Fitness XP</span>
                  <span>${fitXp} / ${nextFitXp}</span>
                </div>
                <div class="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-white/10">
                  <div class="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-700" style="width: ${fitPct}%"></div>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between text-[11px] text-slate-300 pt-0.5">
              <span class="flex items-center gap-1 font-black text-orange-400">
                🔥 ${profile.streak} ${t('streakDays')} Streak
              </span>
              <button class="text-yellow-300 hover:text-white font-black transition hover:underline" onclick="window.navigateToTab('profile')">
                ${t('profileTitle')} →
              </button>
            </div>

          </div>

        </div>

      </section>

      <!-- ============================================================== -->
      <!-- 2. INTERACTIVE FEATURE OUTLINE NAVIGATOR (QUICK ACTIONS)       -->
      <!-- ============================================================== -->
      <section class="space-y-3">
        <h3 class="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
          ⚡ ${t('quickActions')} & Features
        </h3>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          
          <button class="flex flex-col items-center text-center p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500 hover:shadow-lg transition group" onclick="window.navigateToTab('pomodoro')">
            <div class="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition border border-red-200/40 dark:border-red-900/40">
              ⏱️
            </div>
            <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${t('navPomodoro')}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 font-semibold">Music & Minigames</span>
          </button>

          <button class="flex flex-col items-center text-center p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:shadow-lg transition group" onclick="window.navigateToTab('health')">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition border border-amber-200/40 dark:border-amber-900/40">
              🌿
            </div>
            <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${t('navMentalHealth')}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 font-semibold">Mood, Fitness & Calm</span>
          </button>

          <button class="flex flex-col items-center text-center p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-yellow-500 hover:shadow-lg transition group" onclick="window.navigateToTab('shop')">
            <div class="w-12 h-12 rounded-2xl bg-yellow-50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition border border-yellow-200/40 dark:border-yellow-900/40">
              🛒
            </div>
            <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${t('navShop')}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 font-semibold">Namecards & Borders</span>
          </button>

          <button class="flex flex-col items-center text-center p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500 hover:shadow-lg transition group" onclick="window.navigateToTab('timetable')">
            <div class="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition border border-red-200/40 dark:border-red-900/40">
              📅
            </div>
            <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${t('navTimetable')}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 font-semibold">DIY Schedule</span>
          </button>

          <button class="flex flex-col items-center text-center p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:shadow-lg transition group" onclick="window.navigateToTab('quests')">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition border border-amber-200/40 dark:border-amber-900/40">
              🎯
            </div>
            <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${t('navQuests')}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 font-semibold">XP & Missions</span>
          </button>

          <button class="flex flex-col items-center text-center p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-yellow-500 hover:shadow-lg transition group" onclick="window.navigateToTab('gamification')">
            <div class="w-12 h-12 rounded-2xl bg-yellow-50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition border border-yellow-200/40 dark:border-yellow-900/40">
              🏆
            </div>
            <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${t('navGamification')}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 font-semibold">Groups, Forums & Blogs</span>
          </button>

        </div>
      </section>

      <!-- Live Campus Group Study Sessions Banner -->
      ${activeGroupSessions.length > 0 ? `
        <div class="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-indigo-600 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-scaleUp">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl flex-shrink-0 border border-white/25 shadow-sm">
              👥
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-full bg-white/25 text-[10px] font-black uppercase tracking-wider backdrop-blur-sm">
                  Live Campus Focus
                </span>
                <span class="text-xs font-black text-amber-200">
                  ● ${activeGroupSessions.length} Group Study Sessions Active
                </span>
              </div>
              <h4 class="text-sm sm:text-base font-black truncate mt-0.5">${escapeHtml(activeGroupSessions[0].title)}</h4>
              <p class="text-xs text-rose-100 font-medium truncate">${escapeHtml(activeGroupSessions[0].groupName)} • ${activeGroupSessions[0].participants.length} peers in synchronized sprint (+75 XP)</p>
            </div>
          </div>
          <button type="button" class="px-5 py-3 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-black shadow-md transition self-start sm:self-auto flex-shrink-0 flex items-center gap-1.5" onclick="window.openGroupStudySession('${activeGroupSessions[0].id}')">
            <span>Join Study Sprint</span>
            <span>⚡</span>
          </button>
        </div>
      ` : ''}

      <!-- ============================================================== -->
      <!-- 2.5 OFFICIAL UPSI PORTALS & SERVICES (HORIZONTAL SCROLL BAR)    -->
      <!-- ============================================================== -->
      <section class="space-y-2.5">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            🌐 ${t('upsiOfficialPortals') || 'Official UPSI Portals & Services'}
          </h3>
          <span class="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-2.5 py-0.5 rounded-full border border-red-200/50 dark:border-red-900/50">
            Fixed Direct Redirection
          </span>
        </div>

        <div class="horizontal-scrollbar flex items-center gap-3 pb-2">
          <!-- 1. MyGURU Portal -->
          <a href="https://myguru.upsi.edu.my/users/auth/login" target="_blank" rel="noopener noreferrer"
            class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-red-500 hover:shadow-md transition group flex items-center gap-3 min-w-[220px] flex-shrink-0">
            <div class="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center text-xl group-hover:scale-110 transition flex-shrink-0">
              🎓
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <span class="text-xs font-black text-slate-900 dark:text-white truncate">MyGURU</span>
                <span class="text-[10px] text-red-500 font-bold">↗</span>
              </div>
              <p class="text-[10px] text-slate-400 truncate">LMS & Assignment Portal</p>
              <span class="text-[9px] font-mono text-red-600/70 dark:text-red-400/70 block mt-0.5 truncate">myguru.upsi.edu.my</span>
            </div>
          </a>

          <!-- 2. MyUPSIStudent Portal -->
          <a href="https://myguru.upsi.edu.my/users/auth/login" target="_blank" rel="noopener noreferrer"
            class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500 hover:shadow-md transition group flex items-center gap-3 min-w-[220px] flex-shrink-0">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl group-hover:scale-110 transition flex-shrink-0">
              👨‍🎓
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <span class="text-xs font-black text-slate-900 dark:text-white truncate">MyUPSIStudent</span>
                <span class="text-[10px] text-indigo-500 font-bold">↗</span>
              </div>
              <p class="text-[10px] text-slate-400 truncate">Student Portal & Records</p>
              <span class="text-[9px] font-mono text-indigo-600/70 dark:text-indigo-400/70 block mt-0.5 truncate">myguru.upsi.edu.my</span>
            </div>
          </a>

          <!-- 3. Unit Kaunseling UPSI -->
          <a href="https://kaunseling.upsi.edu.my" target="_blank" rel="noopener noreferrer"
            class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-500 hover:shadow-md transition group flex items-center gap-3 min-w-[220px] flex-shrink-0">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl group-hover:scale-110 transition flex-shrink-0">
              💚
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <span class="text-xs font-black text-slate-900 dark:text-white truncate">Unit Kaunseling</span>
                <span class="text-[10px] text-emerald-500 font-bold">↗</span>
              </div>
              <p class="text-[10px] text-slate-400 truncate">Confidential Support</p>
              <span class="text-[9px] font-mono text-emerald-600/70 dark:text-emerald-400/70 block mt-0.5 truncate">kaunseling.upsi.edu.my</span>
            </div>
          </a>

          <!-- 4. UPSI Main Portal -->
          <a href="https://upsi.edu.my" target="_blank" rel="noopener noreferrer"
            class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-amber-500 hover:shadow-md transition group flex items-center gap-3 min-w-[220px] flex-shrink-0">
            <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xl group-hover:scale-110 transition flex-shrink-0">
              🏛️
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <span class="text-xs font-black text-slate-900 dark:text-white truncate">UPSI Portal</span>
                <span class="text-[10px] text-amber-500 font-bold">↗</span>
              </div>
              <p class="text-[10px] text-slate-400 truncate">News & Announcements</p>
              <span class="text-[9px] font-mono text-amber-600/70 dark:text-amber-400/70 block mt-0.5 truncate">upsi.edu.my</span>
            </div>
          </a>

          <!-- 5. Pusat Kesihatan PKU -->
          <a href="https://pku.upsi.edu.my" target="_blank" rel="noopener noreferrer"
            class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-teal-500 hover:shadow-md transition group flex items-center gap-3 min-w-[220px] flex-shrink-0">
            <div class="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center text-xl group-hover:scale-110 transition flex-shrink-0">
              🏥
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <span class="text-xs font-black text-slate-900 dark:text-white truncate">Kesihatan PKU</span>
                <span class="text-[10px] text-teal-500 font-bold">↗</span>
              </div>
              <p class="text-[10px] text-slate-400 truncate">Campus Medical Care</p>
              <span class="text-[9px] font-mono text-teal-600/70 dark:text-teal-400/70 block mt-0.5 truncate">pku.upsi.edu.my</span>
            </div>
          </a>
        </div>
      </section>

      <!-- ============================================================== -->
      <!-- 3. MAIN DASHBOARD CONTENT GRID (TIMETABLE, MOOD, QUESTS, TASKS)-->
      <!-- ============================================================== -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        <!-- Left 2 Cols: Schedule & Mental Health Pulse -->
        <div class="lg:col-span-2 space-y-6 sm:space-y-8">
          
          <!-- Today's Class Schedule (Synced from Timetable) -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <span class="text-xl">📅</span>
                <div>
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('todaySchedule')}</h3>
                  <span class="text-[11px] font-bold text-red-600 dark:text-red-400">${currentDayName}</span>
                </div>
              </div>
              <button class="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-red-600 transition" onclick="window.navigateToTab('timetable')">
                ${t('viewAll')} →
              </button>
            </div>

            <div class="space-y-2.5">
              ${todayClasses.length > 0 ? todayClasses.map(c => `
                <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-4">
                  <div class="flex items-center gap-3">
                    <div class="w-2.5 h-10 rounded-full" style="background-color: ${c.color || '#DC2626'}"></div>
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="text-xs font-black text-slate-800 dark:text-white">${c.code || 'FBK'}</span>
                        <span class="text-xs font-medium text-slate-600 dark:text-slate-300 truncate max-w-[200px]">${c.name || c.subject || 'Course Session'}</span>
                      </div>
                      <div class="text-[11px] text-slate-400 flex items-center gap-3 mt-0.5">
                        <span>📍 ${c.venue || 'KSAJ Campus'}</span>
                        <span>👨‍🏫 ${c.lecturer || 'Lecturer'}</span>
                      </div>
                    </div>
                  </div>
                  <div class="text-right flex-shrink-0">
                    <span class="px-2.5 py-1 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 text-xs font-bold">
                      ${c.timeStart || '08:00'} - ${c.timeEnd || '10:00'}
                    </span>
                  </div>
                </div>
              `).join('') : `
                <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-700">
                  <span class="text-3xl">☕</span>
                  <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">No classes scheduled for today.</p>
                  <div class="flex justify-center gap-2 pt-1">
                    <button class="py-1.5 px-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-100 transition" onclick="window.navigateToTab('timetable')">
                      ➕ Add Class or Upload PDF
                    </button>
                  </div>
                </div>
              `}
            </div>
          </div>

          <!-- Daily Mental Health & Mood Pulse -->
          <div class="bg-gradient-to-br from-amber-500/10 via-red-500/5 to-transparent bg-white dark:bg-slate-900 rounded-3xl p-6 border border-amber-200 dark:border-amber-900/60 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <span class="text-xl">🌿</span>
                <div>
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('mentalHealthCheckin')}</h3>
                  <span class="text-[11px] text-slate-400">${t('howAreYouFeeling')}</span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                ${(todayLogs.exerciseMinutes || 0) > 0 ? `
                  <span class="px-2.5 py-1 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-black cursor-pointer hover:bg-teal-500/20 transition" onclick="window.navigateToTab('health')">
                    🏃‍♂️ ${todayLogs.exerciseMinutes}m (${todayLogs.caloriesBurned || 0} kcal)
                  </span>
                ` : ''}
                <button class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline" onclick="window.navigateToTab('health')">
                  ${t('tabMood')} →
                </button>
              </div>
            </div>

            <!-- Mood Buttons -->
            <div class="grid grid-cols-5 gap-2 pt-2">
              <button class="mood-check-btn flex flex-col items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/50 border border-slate-200 dark:border-slate-700 transition ${todayLogs.mood === 'happy' ? 'ring-2 ring-yellow-500 font-bold bg-yellow-50 dark:bg-yellow-950/40' : ''}" data-mood="happy">
                <span class="text-2xl mb-1">😊</span>
                <span class="text-[10px] font-bold text-slate-700 dark:text-slate-200">${t('moodHappy')}</span>
              </button>

              <button class="mood-check-btn flex flex-col items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 border border-slate-200 dark:border-slate-700 transition ${todayLogs.mood === 'calm' ? 'ring-2 ring-amber-500 font-bold bg-amber-50 dark:bg-amber-950/40' : ''}" data-mood="calm">
                <span class="text-2xl mb-1">😌</span>
                <span class="text-[10px] font-bold text-slate-700 dark:text-slate-200">${t('moodCalm')}</span>
              </button>

              <button class="mood-check-btn flex flex-col items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition ${todayLogs.mood === 'neutral' ? 'ring-2 ring-slate-500 font-bold bg-slate-100' : ''}" data-mood="neutral">
                <span class="text-2xl mb-1">😐</span>
                <span class="text-[10px] font-bold text-slate-700 dark:text-slate-200">${t('moodNeutral')}</span>
              </button>

              <button class="mood-check-btn flex flex-col items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/50 border border-slate-200 dark:border-slate-700 transition ${todayLogs.mood === 'anxious' ? 'ring-2 ring-orange-500 font-bold bg-orange-50' : ''}" data-mood="anxious">
                <span class="text-2xl mb-1">😟</span>
                <span class="text-[10px] font-bold text-slate-700 dark:text-slate-200">${t('moodAnxious')}</span>
              </button>

              <button class="mood-check-btn flex flex-col items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/50 border border-slate-200 dark:border-slate-700 transition ${todayLogs.mood === 'sad' ? 'ring-2 ring-red-500 font-bold bg-red-50' : ''}" data-mood="sad">
                <span class="text-2xl mb-1">😢</span>
                <span class="text-[10px] font-bold text-slate-700 dark:text-slate-200">${t('moodSad')}</span>
              </button>
            </div>
          </div>

        </div>

        <!-- Right 1 Col: Active Quests & Priority Tasks -->
        <div class="space-y-6 sm:space-y-8">
          
          <!-- Active Quests Mini Tracker -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">🎯</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('activeQuests')}</h3>
              </div>
              <button class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline" onclick="window.navigateToTab('quests')">
                ${t('viewAll')} →
              </button>
            </div>

            <div class="space-y-3">
              ${activeDailyQuests.length > 0 ? activeDailyQuests.map(q => {
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                return `
                  <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2">
                    <div class="flex items-start justify-between gap-2">
                      <div class="flex items-center gap-2">
                        <span class="text-lg">${q.icon}</span>
                        <div>
                          <h4 class="text-xs font-bold text-slate-800 dark:text-white">${q.title}</h4>
                          <span class="text-[10px] text-slate-400">${q.progress}/${q.target} ${q.unit}</span>
                        </div>
                      </div>
                      <span class="text-xs font-black text-yellow-500">+${q.xp} XP</span>
                    </div>

                    <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div class="bg-gradient-to-r from-yellow-400 to-red-600 h-full rounded-full transition-all duration-500" style="width: ${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('') : `
                <div class="p-4 text-center text-xs text-slate-400">All daily quests claimed!</div>
              `}
            </div>
          </div>

          <!-- Priority Tasks (Eisenhower Do First) -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">⚡</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('urgentTasks')}</h3>
              </div>
              <button class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline" onclick="window.navigateToTab('eisenhower')">
                ${t('navEisenhower')} →
              </button>
            </div>

            <div class="space-y-2.5">
              ${urgentTasks.length > 0 ? urgentTasks.map(t => `
                <div class="p-3 rounded-2xl bg-red-50/50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5">
                    <button class="btn-toggle-dash-task w-5 h-5 rounded-lg border-2 border-red-400 hover:bg-red-500 transition flex items-center justify-center text-[10px] text-white" data-task-id="${t.id}">
                      ${t.completed ? '✓' : ''}
                    </button>
                    <div>
                      <p class="text-xs font-bold text-slate-800 dark:text-white leading-snug line-clamp-1">${t.title}</p>
                      <span class="text-[10px] text-slate-400">${t.dueDate}</span>
                    </div>
                  </div>
                  <span class="text-[10px] font-black text-red-600 dark:text-red-400 px-2 py-0.5 rounded-lg bg-red-100 dark:bg-red-900/50">
                    +${t.xpReward} XP
                  </span>
                </div>
              `).join('') : `
                <div class="p-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                  <p>No urgent tasks pending.</p>
                  <button class="py-1 px-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-100 transition" onclick="window.navigateToTab('eisenhower')">
                    ➕ Add Eisenhower Task
                  </button>
                </div>
              `}
            </div>
          </div>

          <!-- Custom Checklists & Deadlines Mini Tracker -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">☑️</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('navChecklists')}</h3>
              </div>
              <button class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline" onclick="window.navigateToTab('checklists')">
                ${t('viewAll')} →
              </button>
            </div>

            <div class="space-y-2.5">
              ${activeChecklists.length > 0 ? activeChecklists.map(cl => {
                const items = cl.items || [];
                const done = items.filter(i => i.completed).length;
                const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
                return `
                  <div
                    class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 hover:border-red-300 cursor-pointer transition space-y-2"
                    onclick="window.navigateToTab('checklists')"
                  >
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <p class="text-xs font-bold text-slate-800 dark:text-white leading-snug line-clamp-1">${cl.title}</p>
                        <span class="text-[10px] text-slate-400">${cl.courseCode ? `${cl.courseCode} • ` : ''}${cl.dueDate ? `📅 ${cl.dueDate}` : 'Flexible'}</span>
                      </div>
                      <span class="text-[10px] font-black ${pct === 100 && items.length > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">
                        ${done}/${items.length}
                      </span>
                    </div>
                    <div class="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div class="${pct === 100 && items.length > 0 ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-400 to-red-600'} h-full rounded-full transition-all duration-500" style="width: ${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('') : `
                <div class="p-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                  <p>No custom checklists created yet.</p>
                  <button class="py-1 px-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-100 transition" onclick="window.navigateToTab('checklists')">
                    ➕ Create Custom Checklist
                  </button>
                </div>
              `}
            </div>
          </div>

          <!-- Student Library Mini Tracker -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">📚</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('navLibrary') || 'Student Library'}</h3>
              </div>
              <button class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline" onclick="window.navigateToTab('library')">
                ${t('viewAll')} →
              </button>
            </div>

            <div class="space-y-2">
              ${recentLibraryFiles.length > 0 ? recentLibraryFiles.map(doc => `
                <div
                  class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 hover:border-red-300 cursor-pointer transition flex items-center justify-between gap-3"
                  onclick="window.navigateToTab('library')"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="text-xl">${doc.category === 'slide' ? '📊' : doc.category === 'sheet' ? '📈' : doc.category === 'note' ? '📝' : doc.category === 'image' ? '🖼️' : '📄'}</span>
                    <div class="min-w-0">
                      <p class="text-xs font-bold text-slate-800 dark:text-white truncate">${escapeHtml(doc.name)}</p>
                      <span class="text-[10px] text-slate-400">${doc.courseCode || 'General'} • ${doc.fileSizeFormatted || '250 KB'}</span>
                    </div>
                  </div>
                  <span class="text-xs text-slate-400">➔</span>
                </div>
              `).join('') : `
                <div class="p-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                  <p>No study materials stored yet.</p>
                  <button class="py-1 px-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-100 transition" onclick="window.navigateToTab('library')">
                    📁 Open Student Library
                  </button>
                </div>
              `}
            </div>
          </div>

        </div>

      </div>

    </div>
  `;

  // Attach interactive listeners
  const btnDashReward = container.querySelector('#btn-dash-claim-reward');
  if (btnDashReward) {
    btnDashReward.addEventListener('click', () => {
      state.claimDailyLoginReward();
      renderDashboard(container);
    });
  }

  container.querySelectorAll('.mood-check-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mood = btn.dataset.mood;
      sound.playClick();
      state.logMood(mood);
      renderDashboard(container);
    });
  });

  container.querySelectorAll('.btn-toggle-dash-task').forEach(btn => {
    btn.addEventListener('click', () => {
      const taskId = btn.dataset.taskId;
      sound.playSuccess();
      state.toggleTaskCompleted(taskId);
      renderDashboard(container);
    });
  });
}
