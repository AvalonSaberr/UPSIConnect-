/**
 * UPSIConnect+ Profile Customization & Public Showcase Module
 * Features Character Showcase, Unlocked Badges, Friends List Showcase,
 * Illustrated PFP Presets, Custom Photo Uploads, Emoji Avatars,
 * Edit Profile with dynamic programme input, and Guest Mode Preview support.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';
import { UPSI_COLLEGES_DETAILS, UPSI_FACULTIES, AVATARS_LIST, SHOP_ITEMS, calculateRankInfo, getAllRanksProgress } from '../data/initialData.js';
import { openStudentProfileModal } from './gamification.js';

let activeProfileTab = 'showcase'; // 'showcase' or 'edit'

// Preset Illustrated Student Profile Pictures (1-Click Presets)
const PRESET_PFPS = [
  {
    id: "pfp_scholar_blue",
    name: "Scholar Blue",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g1' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231E3A8A'/><stop offset='100%' stop-color='%233B82F6'/></linearGradient></defs><rect width='100' height='100' rx='28' fill='url(%23g1)'/><circle cx='50' cy='40' r='18' fill='%23FDE047'/><path d='M22 84 C22 64 34 58 50 58 C66 58 78 64 78 84 Z' fill='%23FFFFFF'/><polygon points='50,16 28,26 50,36 72,26' fill='%231E293B'/><rect x='47' y='24' width='6' height='5' fill='%231E293B'/><circle cx='70' cy='34' r='3' fill='%23F59E0B'/></svg>"
  },
  {
    id: "pfp_tech_violet",
    name: "Tech Prodigy",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g2' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%234C1D95'/><stop offset='100%' stop-color='%238B5CF6'/></linearGradient></defs><rect width='100' height='100' rx='28' fill='url(%23g2)'/><circle cx='50' cy='42' r='18' fill='%23FED7AA'/><path d='M24 86 C24 66 35 60 50 60 C65 60 76 66 76 86 Z' fill='%2306B6D4'/><path d='M36 28 Q50 18 64 28 Q50 32 36 28 Z' fill='%23312E81'/><rect x='36' y='38' width='28' height='8' rx='4' fill='%231E1B4B'/></svg>"
  },
  {
    id: "pfp_eco_emerald",
    name: "Green Leader",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g3' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%23064E3B'/><stop offset='100%' stop-color='%2310B981'/></linearGradient></defs><rect width='100' height='100' rx='28' fill='url(%23g3)'/><circle cx='50' cy='40' r='18' fill='%23FEF08A'/><path d='M22 84 C22 64 34 58 50 58 C66 58 78 64 78 84 Z' fill='%23F1F5F9'/><circle cx='68' cy='24' r='8' fill='%2334D399'/><path d='M68 18 Q74 24 68 30 Q62 24 68 18 Z' fill='%23065F46'/></svg>"
  },
  {
    id: "pfp_royal_crimson",
    name: "Royal Budiman",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g4' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%237A1315'/><stop offset='100%' stop-color='%23DC2626'/></linearGradient></defs><rect width='100' height='100' rx='28' fill='url(%23g4)'/><circle cx='50' cy='42' r='18' fill='%23FED7AA'/><path d='M22 86 C22 66 34 60 50 60 C66 60 78 66 78 86 Z' fill='%23FBBF24'/><polygon points='40,24 50,14 60,24 56,26 50,22 44,26' fill='%23F59E0B'/><circle cx='50' cy='14' r='2.5' fill='%23FEF08A'/></svg>"
  }
];

export function renderProfile(container) {
  const isGuest = state.isGuest();
  const isUnauthenticated = !state.currentUser;

  function render() {
    const profile = state.data?.profile || {};
    const achievements = state.data?.achievements || [];
    const myFriends = state.getFriendsList ? state.getFriendsList() : [];

    // Aesthetics
    const equippedBorderItem = SHOP_ITEMS.find(i => i.id === profile.equipped?.border);
    const equippedFrameItem = SHOP_ITEMS.find(i => i.id === profile.equipped?.frame);
    const equippedTitleItem = SHOP_ITEMS.find(i => i.id === profile.equipped?.title);
    const equippedThemeItem = SHOP_ITEMS.find(i => i.id === (profile.equipped?.theme || 'theme_upsi_royal'));

    const borderClass = equippedBorderItem?.previewClass || "border-2 border-red-500/40";
    const frameClass = equippedFrameItem?.previewClass || "ring-2 ring-red-500/50";
    const bgClass = equippedThemeItem?.previewClass ? `${equippedThemeItem.previewClass} text-white` : "card-gradient text-white";

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp max-w-5xl mx-auto">
        
        <!-- Header Banner -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div class="space-y-2 max-w-xl">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              🎓 Student Identity & Showcase
            </span>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('profileTitle')}</h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
              Customize your student identity, upload custom profile pictures (PFP), and showcase your achievements.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="flex p-1 rounded-2xl bg-black/40 border border-white/20">
              <button id="tab-btn-showcase" class="py-2 px-5 rounded-xl text-xs font-black transition ${activeProfileTab === 'showcase' ? 'bg-white text-red-700 shadow-md' : 'text-white/80 hover:text-white'}">
                🏆 ${t('showcaseTitle')}
              </button>
              <button id="tab-btn-edit" class="py-2 px-5 rounded-xl text-xs font-black transition ${activeProfileTab === 'edit' ? 'bg-white text-red-700 shadow-md' : 'text-white/80 hover:text-white'}">
                ✏️ ${t('editProfile')} & PFP
              </button>
            </div>

            <button id="btn-profile-signout" class="py-2 px-4 rounded-2xl bg-black/40 hover:bg-black/60 text-yellow-300 text-xs font-black border border-yellow-400/40 transition flex items-center gap-1.5">
              <span>🚪</span>
              <span>${isGuest ? 'Exit Guest' : 'Sign Out'}</span>
            </button>
          </div>
        </div>

        <!-- Guest Mode / Visitor Live Banner -->
        ${isGuest ? `
          <div class="bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-transparent border-2 border-amber-500/30 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center text-2xl flex-shrink-0">
                🚀
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">Guest Mode Showcase & PFP Customizer</h3>
                  <span class="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase">Preview Active</span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  You can upload custom profile pictures (PFPs), switch avatar emojis, change student details, and test real-time profile appearances.
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <button class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black transition shadow-md" onclick="window.navigateToTab('shop')">
                🛒 Equip Namecards in Shop
              </button>
            </div>
          </div>
        ` : (isUnauthenticated ? `
          <div class="bg-gradient-to-r from-red-500/10 via-rose-500/10 to-transparent border-2 border-red-500/30 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-red-500/20 text-red-500 flex items-center justify-center text-2xl flex-shrink-0">
                👩‍🎓
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-black text-slate-900 dark:text-white">Visitor Profile Showcase Preview</h3>
                  <span class="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-black uppercase">Visitor Demo</span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Explore how students at UPSI showcase their character profile, badges, and academic credentials.
                </p>
              </div>
            </div>
            <button class="px-4 py-2 rounded-xl card-gradient text-white text-xs font-black shadow-md transition flex-shrink-0" onclick="state.continueAsGuest(); window.navigateToTab('profile');">
              🚀 Explore as Guest Scholar
            </button>
          </div>
        ` : '')}

        ${activeProfileTab === 'showcase' 
          ? renderShowcaseView(profile, achievements, borderClass, frameClass, bgClass, equippedTitleItem, myFriends) 
          : renderEditView(profile, borderClass, frameClass, bgClass, equippedTitleItem)}

      </div>
    `;

    attachEvents();
  }

  function renderShowcaseView(profile, achievements, borderClass, frameClass, bgClass, equippedTitleItem, myFriends) {
    const unlockedAch = achievements.filter(a => a.unlocked);
    const sLvl = profile.level || 1;
    const fLvl = profile.fitnessLevel || 1;
    const rankInfo = calculateRankInfo(sLvl, fLvl);
    const ranksProg = getAllRanksProgress(sLvl, fLvl);
    const unlockedRanksCount = ranksProg.tiers.filter(r => r.isUnlocked).length;

    const nextAcademicXp = state.getXpForNextLevel(sLvl);
    const academicPct = Math.min(100, Math.round(((profile.xp || 0) / nextAcademicXp) * 100));

    const nextFitnessXp = state.getFitnessXpForNextLevel ? state.getFitnessXpForNextLevel(fLvl) : fLvl * 150;
    const fitnessPct = Math.min(100, Math.round(((profile.fitnessXp || 0) / nextFitnessXp) * 100));

    return `
      <div class="space-y-6 sm:space-y-8">
        
        <!-- Character Card Showcase -->
        <div class="rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden ${borderClass} ${bgClass}">
          <div class="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-900/90 flex items-center justify-center text-5xl shadow-2xl overflow-hidden border border-white/20 ${frameClass} flex-shrink-0">
                ${profile.photoUrl ? `<img src="${profile.photoUrl}" class="w-full h-full object-cover" />` : (profile.avatar || "👩‍🎓")}
              </div>

              <div class="space-y-2.5">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-2xl sm:text-3xl font-black text-white">${profile.name || profile.username}</h3>
                  <span class="px-3 py-1 rounded-full text-xs font-black uppercase ${equippedTitleItem?.tagColor || 'bg-amber-400/20 text-yellow-300 border border-yellow-400/50'}">
                    ${equippedTitleItem?.name || profile.title || "Dean's Pride"}
                  </span>
                </div>

                <!-- Prominent Official Rank Showcase Badge (Shown by Default) -->
                <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl ${rankInfo.badgeClass} shadow-md border border-white/30">
                  <span class="text-lg">${rankInfo.icon}</span>
                  <div>
                    <span class="text-xs font-black uppercase tracking-wider block leading-none">${rankInfo.title}</span>
                    <span class="text-[9px] opacity-90 font-bold block">${rankInfo.tier} • Determined by Academic Lvl ${sLvl} & Fitness Lvl ${fLvl}</span>
                  </div>
                </div>

                <p class="text-xs text-slate-300 font-bold">@${profile.username || 'scholar'} • ${t('matricNo')}: ${profile.matricNo || 'D20241099999'}</p>
                <p class="text-xs text-slate-200 font-bold flex items-center gap-1.5 mt-0.5">
                  <img src="assets/logo.png" alt="UPSI" class="w-3.5 h-3.5 object-contain">
                  <span>${profile.campus || 'Kampus Sultan Abdul Jalil (KSAJ)'} • 🏛️ ${profile.college || 'KUO'} • 🎓 ${profile.faculty || 'FBK'}</span>
                </p>
                <p class="text-xs text-slate-300 font-semibold">📚 ${profile.programme || 'Bachelor Of Education (Teaching English As A Second Language) With Honours'}</p>
                <p class="text-[11px] text-slate-400 italic max-w-lg">"${profile.bio || 'Continuous learning, mental balance, and academic excellence.'}"</p>
              </div>
            </div>

            <!-- Showcase Stats Badges (Student Level + Fitness Level + Rank Tier) -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 min-w-[240px] w-full md:w-auto bg-black/50 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-center">
              <div class="p-2 rounded-xl bg-white/5 border border-white/10">
                <span class="text-[10px] font-bold text-yellow-300 block uppercase">Student Lvl</span>
                <span class="text-lg font-black text-yellow-400">📖 Lvl ${sLvl}</span>
              </div>
              <div class="p-2 rounded-xl bg-white/5 border border-white/10">
                <span class="text-[10px] font-bold text-emerald-300 block uppercase">Fitness Lvl</span>
                <span class="text-lg font-black text-emerald-400">💪 Lvl ${fLvl}</span>
              </div>
              <div class="p-2 rounded-xl bg-white/5 border border-white/10">
                <span class="text-[10px] font-bold text-cyan-300 block uppercase">Rank Status</span>
                <span class="text-xs font-black text-cyan-200 truncate block mt-1">${rankInfo.shortTitle}</span>
              </div>
              <div class="p-2 rounded-xl bg-white/5 border border-white/10">
                <span class="text-[10px] font-bold text-orange-300 block uppercase">Streak</span>
                <span class="text-lg font-black text-orange-400">🔥 ${profile.streak || 1}d</span>
              </div>
              <div class="p-2 rounded-xl bg-white/5 border border-white/10">
                <span class="text-[10px] font-bold text-amber-300 block uppercase">UPSI Coins</span>
                <span class="text-lg font-black text-yellow-300">🪙 ${profile.coins || 0}</span>
              </div>
              <div class="p-2 rounded-xl bg-white/5 border border-white/10">
                <span class="text-[10px] font-bold text-teal-300 block uppercase">Friends</span>
                <span class="text-lg font-black text-teal-300">🤝 ${myFriends.length}</span>
              </div>
            </div>

          </div>

          <!-- Dual Progress Bars: Academic XP & Fitness XP -->
          <div class="relative z-10 mt-6 pt-5 border-t border-white/15 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <div class="flex justify-between items-center text-xs font-bold text-yellow-200">
                <span class="flex items-center gap-1.5"><span>📚</span><span>Academic Level Progress (Lvl ${sLvl})</span></span>
                <span>${profile.xp || 0} / ${nextAcademicXp} XP (${academicPct}%)</span>
              </div>
              <div class="w-full bg-black/40 rounded-full h-2.5 overflow-hidden border border-white/10">
                <div class="bg-gradient-to-r from-yellow-400 to-amber-500 h-full rounded-full transition-all duration-500" style="width: ${academicPct}%"></div>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between items-center text-xs font-bold text-emerald-200">
                <span class="flex items-center gap-1.5"><span>💪</span><span>Fitness Level Progress (Lvl ${fLvl})</span></span>
                <span>${profile.fitnessXp || 0} / ${nextFitnessXp} XP (${fitnessPct}%)</span>
              </div>
              <div class="w-full bg-black/40 rounded-full h-2.5 overflow-hidden border border-white/10">
                <div class="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-500" style="width: ${fitnessPct}%"></div>
              </div>
            </div>
          </div>

        </div>

        <!-- All Available Student Ranks Showcase (6 Tiers) -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>👑</span>
                <span>All Available Student Ranks (${ranksProg.tiers.length} Tiers)</span>
              </h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Composite Score = <span class="font-bold text-slate-700 dark:text-slate-300">(Academic Lvl × 1.0) + (Fitness Lvl × 1.5)</span> • Currently <span class="font-black text-indigo-600 dark:text-indigo-400">⚡ ${ranksProg.score} pts</span>
              </p>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-xs font-black text-amber-600 dark:text-amber-400">${unlockedRanksCount} of ${ranksProg.tiers.length} Unlocked</span>
              <button type="button" class="text-xs font-black text-red-600 dark:text-red-400 hover:underline" onclick="window.navigateToTab('gamification')">
                🏆 Campus Standings →
              </button>
            </div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span class="text-slate-700 dark:text-slate-200">
                ${ranksProg.nextRank
                  ? `Next Rank: <span class="font-black text-indigo-600 dark:text-indigo-400">${ranksProg.nextRank.icon} ${ranksProg.nextRank.title}</span> (${ranksProg.nextRank.minScore}+ pts)`
                  : `💎 Maximum Tier Reached — <span class="font-black text-cyan-600 dark:text-cyan-400">${ranksProg.currentRank.title}</span>!`}
              </span>
              <span class="text-[11px] font-black text-slate-500 dark:text-slate-400">
                ${ranksProg.nextRank ? `+${ranksProg.pointsToNext} pts needed (${ranksProg.progressPct}%)` : '100% Complete'}
              </span>
            </div>
            <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
              <div class="bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500 h-full rounded-full transition-all duration-500" style="width: ${ranksProg.progressPct}%"></div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${ranksProg.tiers.map(rk => `
              <div class="p-4 rounded-2xl border transition relative overflow-hidden flex flex-col justify-between gap-3 ${
                rk.isCurrent
                  ? 'bg-gradient-to-br from-indigo-50/90 to-amber-50/70 dark:from-indigo-950/40 dark:to-amber-950/20 border-2 border-indigo-500 shadow-md'
                  : rk.isUnlocked
                    ? 'bg-slate-50 dark:bg-slate-800/60 border-emerald-300 dark:border-emerald-800/70'
                    : 'bg-slate-50/60 dark:bg-slate-800/25 border-slate-200 dark:border-slate-800 opacity-80'
              }">
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${rk.badgeClass}">
                      ${rk.icon} ${rk.tier}
                    </span>
                    ${rk.isCurrent
                      ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-600 text-white uppercase">⭐ Current Rank</span>`
                      : rk.isUnlocked
                        ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">✓ Unlocked</span>`
                        : `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400">🔒 Need +${rk.pointsNeeded} pts</span>`
                    }
                  </div>
                  <div>
                    <h4 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>${rk.icon}</span>
                      <span>${rk.title}</span>
                    </h4>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-1">${rk.desc}</p>
                  </div>
                </div>

                <div class="pt-2.5 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  <span>Req: <strong class="text-slate-800 dark:text-slate-200">${rk.minScore}+ pts</strong></span>
                  <span>${rk.exampleLevels}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Friends List Showcase on Profile -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>🤝</span>
              <span>Friends Network (${myFriends.length})</span>
            </h3>
            <button class="text-xs font-black text-red-600 dark:text-red-400 hover:underline" onclick="window.navigateToTab('gamification')">
              ➕ Add More Friends →
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${myFriends.length > 0 ? myFriends.map(f => `
              <button type="button" class="btn-profile-view-friend p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-red-400 flex items-center justify-between gap-3 text-left transition" data-friend-id="${f.id}">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-2xl border border-slate-200 dark:border-slate-700 flex-shrink-0">
                    ${f.avatar}
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${f.name}</h4>
                    <p class="text-[10px] text-slate-400 truncate">📖 Lv.${f.level || 1} • 💪 Lv.${f.fitnessLevel || 1}</p>
                  </div>
                </div>
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0" title="View Profile"></span>
              </button>
            `).join('') : `
              <div class="col-span-full p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                No friends added yet. Go to <button class="font-bold text-red-600 underline" onclick="window.navigateToTab('gamification')">Ranks & Social</button> to search and connect!
              </div>
            `}
          </div>
        </div>

        <!-- Unlocked Trophies & Achievements Showcase Grid -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>🏆</span>
              <span>Unlocked Medals & Milestones</span>
            </h3>
            <span class="text-xs font-bold text-amber-500">${unlockedAch.length} of ${achievements.length} Unlocked</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${achievements.map(a => `
              <div class="p-4 rounded-2xl border transition flex items-start gap-3 ${a.unlocked ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700' : 'opacity-40 bg-slate-50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800'}">
                <span class="text-3xl">${a.icon}</span>
                <div>
                  <h4 class="text-xs font-black text-slate-800 dark:text-white">${a.title}</h4>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">${a.description}</p>
                  ${a.unlocked ? `
                    <span class="text-[10px] font-black text-emerald-600 dark:text-emerald-400 mt-1 block">Unlocked: ${a.unlockedAt || 'Active'}</span>
                  ` : `
                    <span class="text-[10px] font-bold text-slate-400 mt-1 block">Locked</span>
                  `}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    `;
  }

  function renderEditView(profile, borderClass, frameClass, bgClass, equippedTitleItem) {
    const selectedFacultyObj = UPSI_FACULTIES.find(f => f.name === profile.faculty) || UPSI_FACULTIES[0];
    const availableProgrammes = selectedFacultyObj?.programmes || [];

    return `
      <div class="space-y-6 max-w-4xl mx-auto">

        <!-- Live Real-Time Showcase Card Preview -->
        <div class="rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden ${borderClass} ${bgClass}">
          <div class="text-[10px] font-black tracking-wider uppercase text-yellow-300 mb-2 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Live Character Card Preview
          </div>
          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div id="edit-live-avatar" class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-900/90 flex items-center justify-center text-3xl sm:text-4xl shadow-xl overflow-hidden border border-white/20 ${frameClass} flex-shrink-0">
              ${profile.photoUrl ? `<img src="${profile.photoUrl}" class="w-full h-full object-cover" />` : (profile.avatar || "👩‍🎓")}
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h4 id="edit-live-name" class="text-lg sm:text-xl font-black text-white">${profile.name || profile.username}</h4>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${equippedTitleItem?.tagColor || 'bg-amber-400/20 text-yellow-300 border border-yellow-400/50'}">
                  ${equippedTitleItem?.name || profile.title || "Dean's Pride"}
                </span>
              </div>
              <p id="edit-live-matric" class="text-xs text-slate-300 font-bold mt-0.5">@${profile.username || 'scholar'} • ${t('matricNo')}: ${profile.matricNo || 'D20241099999'}</p>
              <p id="edit-live-dept" class="text-xs text-slate-200 mt-0.5">${profile.college || 'KUO'} • ${profile.faculty || 'FBK'}</p>
            </div>
          </div>
        </div>

        <form id="form-edit-profile" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          
          <!-- 1. PROFILE PICTURE & AVATAR CUSTOMIZATION -->
          <div class="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div class="flex items-center justify-between">
              <label class="block text-xs font-black text-slate-800 dark:text-slate-200">
                🖼️ ${t('uploadAvatar')} / Custom PFP & Avatars
              </label>
              <button type="button" id="btn-clear-photo" class="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline">
                🔄 Revert to Emoji Avatar
              </button>
            </div>

            <!-- Custom Photo Upload Row -->
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div class="flex-1 space-y-1">
                <span class="text-xs font-black text-slate-800 dark:text-white block">Upload Device Photo (PNG / JPG / WEBP)</span>
                <p class="text-[11px] text-slate-400">Choose a photo from your computer or phone to display as your custom PFP.</p>
              </div>
              <input type="file" id="edit-photo-input" accept="image/*" class="text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-red-50 file:text-red-700 dark:file:bg-red-950 dark:file:text-red-300 hover:file:bg-red-100 cursor-pointer" />
            </div>

            <!-- 1-Click Illustrated PFP Presets -->
            <div class="space-y-2 pt-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-300 block">✨ 1-Click Illustrated PFP Presets</span>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                ${PRESET_PFPS.map(pfp => `
                  <button type="button" class="btn-pfp-preset p-2.5 rounded-2xl border-2 text-center transition flex items-center gap-3 bg-slate-50 dark:bg-slate-800/80 hover:border-red-500 border-slate-200 dark:border-slate-700 group" data-pfp-url="${pfp.dataUrl}">
                    <div class="w-10 h-10 rounded-xl overflow-hidden shadow-sm flex-shrink-0">
                      <img src="${pfp.dataUrl}" class="w-full h-full object-cover" alt="${pfp.name}" />
                    </div>
                    <span class="text-xs font-bold text-slate-800 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 truncate">${pfp.name}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- 24 Emoji Avatars Picker Grid -->
            <div class="space-y-2 pt-2">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-300 block">🎭 Academic & Character Emoji Avatars</span>
              <div class="grid grid-cols-6 sm:grid-cols-12 gap-2">
                ${AVATARS_LIST.map(av => `
                  <button type="button" class="btn-avatar-pick w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-red-100 hover:scale-110 text-xl flex items-center justify-center transition border border-slate-200 dark:border-slate-700" data-avatar="${av}">
                    ${av}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- 2. STUDENT DETAILS -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('username')} / Full Name</label>
              <input type="text" id="edit-name" value="${profile.name || ''}" required class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('matricNo')}</label>
              <input type="text" id="edit-matric" value="${profile.matricNo || 'D20241099999'}" class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <!-- College Selection -->
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('college')}</label>
            <select id="edit-college" class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100">
              ${UPSI_COLLEGES_DETAILS.map(c => `<option value="${c.name}" ${profile.college === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
            <p id="edit-college-desc" class="text-[10px] text-amber-600 dark:text-amber-400 mt-1 italic">
              ${(UPSI_COLLEGES_DETAILS.find(c => c.name === profile.college) || UPSI_COLLEGES_DETAILS[0])?.description || ''}
            </p>
          </div>

          <!-- Faculty Selection -->
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('faculty')}</label>
            <select id="edit-faculty" class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100">
              ${UPSI_FACULTIES.map(f => `<option value="${f.name}" ${profile.faculty === f.name ? 'selected' : ''}>${f.name}</option>`).join('')}
            </select>
          </div>

          <!-- Programme / Course: Select from List OR Type Custom Name -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Academic Programme (${t('programme')})
              </label>
              <span class="text-[10px] font-bold text-amber-600 dark:text-amber-400">Select from list or type your custom programme</span>
            </div>

            <select id="edit-programme-preset" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100">
              <option value="">-- Select from Faculty Programmes (or type below) --</option>
              ${availableProgrammes.map(p => `<option value="${p}">${p}</option>`).join('')}
            </select>

            <input type="text" id="edit-programme" value="${profile.programme || ''}" required placeholder="e.g. Bachelor Of Education (Teaching English As A Second Language) With Honours"
              class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-red-500 outline-none transition" />
          </div>

          <!-- Bio / Motto -->
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Bio / Student Motto</label>
            <textarea id="edit-bio" rows="2" class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100">${profile.bio || ''}</textarea>
          </div>

          <button type="submit" class="w-full py-3.5 px-6 rounded-2xl card-gradient text-white text-xs font-black shadow-lg shadow-red-600/30 hover:opacity-95 transition">
            💾 ${t('saveChanges')} & Update Profile
          </button>
        </form>
      </div>
    `;
  }

  function attachEvents() {
    const profile = state.data?.profile || {};
    const btnShowcase = container.querySelector('#tab-btn-showcase');
    const btnEdit = container.querySelector('#tab-btn-edit');
    const btnSignOut = container.querySelector('#btn-profile-signout');

    if (btnSignOut) {
      btnSignOut.addEventListener('click', () => {
        sound.playClick();
        state.signOut();
        window.navigateToTab('auth');
      });
    }

    if (btnShowcase && btnEdit) {
      btnShowcase.addEventListener('click', () => {
        sound.playClick();
        activeProfileTab = 'showcase';
        render();
      });
      btnEdit.addEventListener('click', () => {
        sound.playClick();
        activeProfileTab = 'edit';
        render();
      });
    }

    container.querySelectorAll('.btn-profile-view-friend').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        openStudentProfileModal(btn.dataset.friendId, render);
      });
    });

    // Dynamic College Description Update
    const collegeSelect = container.querySelector('#edit-college');
    const collegeDesc = container.querySelector('#edit-college-desc');
    const liveDept = container.querySelector('#edit-live-dept');
    const facultySelect = container.querySelector('#edit-faculty');

    const updateLiveDept = () => {
      if (liveDept && collegeSelect && facultySelect) {
        liveDept.textContent = `${collegeSelect.value} • ${facultySelect.value}`;
      }
    };

    if (collegeSelect && collegeDesc) {
      collegeSelect.addEventListener('change', (e) => {
        const found = UPSI_COLLEGES_DETAILS.find(c => c.name === e.target.value);
        if (found) collegeDesc.textContent = found.description;
        updateLiveDept();
      });
    }

    // Dynamic Faculty -> Programme Sync
    const programmePresetSelect = container.querySelector('#edit-programme-preset');
    const programmeInput = container.querySelector('#edit-programme');

    if (facultySelect && programmePresetSelect && programmeInput) {
      facultySelect.addEventListener('change', (e) => {
        const selectedFacultyName = e.target.value;
        const facultyObj = UPSI_FACULTIES.find(f => f.name === selectedFacultyName) || UPSI_FACULTIES[0];
        const progs = facultyObj.programmes || [];
        
        programmePresetSelect.innerHTML = `
          <option value="">-- Select from Faculty Programmes (or type below) --</option>
          ${progs.map(p => `<option value="${p}">${p}</option>`).join('')}
        `;
        updateLiveDept();
      });

      programmePresetSelect.addEventListener('change', (e) => {
        if (e.target.value) {
          programmeInput.value = e.target.value;
        }
      });
    }

    // Live Name & Matric input bindings
    const editNameInput = container.querySelector('#edit-name');
    const liveName = container.querySelector('#edit-live-name');
    if (editNameInput && liveName) {
      editNameInput.addEventListener('input', (e) => {
        liveName.textContent = e.target.value || 'Student';
      });
    }

    const editMatricInput = container.querySelector('#edit-matric');
    const liveMatric = container.querySelector('#edit-live-matric');
    if (editMatricInput && liveMatric) {
      editMatricInput.addEventListener('input', (e) => {
        liveMatric.textContent = `@${profile.username || 'scholar'} • ${t('matricNo')}: ${e.target.value}`;
      });
    }

    // Photo input & Avatars
    let newPhotoBase64 = profile.photoUrl;
    let newAvatar = profile.avatar || "👩‍🎓";

    const updateLiveAvatarDisplay = () => {
      const liveAvatar = container.querySelector('#edit-live-avatar');
      if (liveAvatar) {
        if (newPhotoBase64) {
          liveAvatar.innerHTML = `<img src="${newPhotoBase64}" class="w-full h-full object-cover" />`;
        } else {
          liveAvatar.textContent = newAvatar;
        }
      }
    };

    // File Upload
    const photoInput = container.querySelector('#edit-photo-input');
    if (photoInput) {
      photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (loadEvt) => {
            newPhotoBase64 = loadEvt.target.result;
            updateLiveAvatarDisplay();
          };
          reader.readAsDataURL(file);
        }
      });
    }

    // 1-Click Illustrated PFP Presets
    container.querySelectorAll('.btn-pfp-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        newPhotoBase64 = btn.dataset.pfpUrl;
        updateLiveAvatarDisplay();
      });
    });

    // Emoji Avatars
    container.querySelectorAll('.btn-avatar-pick').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        newAvatar = btn.dataset.avatar;
        newPhotoBase64 = null;
        updateLiveAvatarDisplay();
      });
    });

    // Revert / Clear Photo Button
    const btnClearPhoto = container.querySelector('#btn-clear-photo');
    if (btnClearPhoto) {
      btnClearPhoto.addEventListener('click', () => {
        sound.playClick();
        newPhotoBase64 = null;
        updateLiveAvatarDisplay();
      });
    }

    // Save Form Submission
    const formEdit = container.querySelector('#form-edit-profile');
    if (formEdit) {
      formEdit.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#edit-name').value;
        const matric = container.querySelector('#edit-matric').value;
        const college = container.querySelector('#edit-college').value;
        const faculty = container.querySelector('#edit-faculty').value;
        const programme = container.querySelector('#edit-programme').value;
        const bio = container.querySelector('#edit-bio').value;

        state.updateProfile({
          name,
          matricNo: matric,
          college,
          faculty,
          programme,
          bio,
          avatar: newAvatar,
          photoUrl: newPhotoBase64
        });

        sound.playSuccess();
        activeProfileTab = 'showcase';
        render();
      });
    }
  }

  render();
}
