/**
 * UPSIConnect+ Online Social Hub, Composite Ranks, Social Groups & Group Chats, Public Forums & Blogs
 * Features:
 * - Public Student Profile Viewer (callable anywhere via openStudentProfileModal / window.viewStudentProfile)
 * - Composite Student Ranks (calculated from Student Academic Level + Fitness Level)
 * - Fully Functional Social Groups (Join/Leave, Create Group, Live Group Chat Rooms)
 * - Public Campus Forums (Threads, Category Filters, Likes, Replies)
 * - Student Wellness & Academic Blogs (Read Full Articles, Publish Blog, Applaud/Like)
 * - Friends Network & Achievements Showcase
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import {
  TITLES_LIST,
  calculateRankInfo,
  getAllRanksProgress,
  INITIAL_FORUM_POSTS,
  INITIAL_BLOG_POSTS,
  INITIAL_GROUP_CHATS,
  MOCK_STUDENT_DIRECTORY
} from '../data/initialData.js';
import { openDocumentPreviewModal, downloadFileLocally } from './library.js';

let activeGamifyTab = 'leaderboard'; // 'leaderboard' | 'direct_messages' | 'groups' | 'forums' | 'blogs' | 'friends' | 'achievements' | 'titles'
let friendSearchQuery = '';
let activeGroupChatId = null;
let activeDmConversationId = null;
let dmSearchQuery = '';
let attachedDmDoc = null;
let attachedGroupDoc = null;
let forumCategoryFilter = 'All';
let expandedForumIds = new Set();

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMarkdownLite(text) {
  return escapeHtml(text || '')
    .replace(/^### (.*)$/gm, '<h4 class="text-sm font-black text-slate-900 dark:text-white mt-3 mb-1">$1</h4>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

/**
 * Document Picker Modal for Chat (DMs & Squad Groups)
 * Selects a study material from the student's Library to attach to chat.
 */
export function openPickDocumentModal(onSelected) {
  state.ensureLibrary();
  const libraryFiles = state.data?.libraryFiles || [];

  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
  modal.id = 'modal-pick-document';

  let searchQuery = '';

  function renderPicker() {
    const q = searchQuery.trim().toLowerCase();
    const files = libraryFiles.filter(f => {
      if (!q) return true;
      return (f.name || '').toLowerCase().includes(q) || (f.courseCode || '').toLowerCase().includes(q) || (f.notes || '').toLowerCase().includes(q);
    });

    modal.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>📎</span>
              <span>Share Material from Library</span>
            </h3>
            <p class="text-xs text-slate-400 mt-0.5">
              Select a lecture slide, outline, past year, or note to share in chat.
            </p>
          </div>
          <button type="button" class="btn-close-modal w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold flex items-center justify-center">
            ✕
          </button>
        </div>

        <div class="relative">
          <input
            type="text"
            id="input-picker-search"
            value="${escapeHtml(searchQuery)}"
            placeholder="🔍 Search filename, course code, notes..."
            class="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
          />
          <span class="absolute left-3 top-3 text-xs text-slate-400">🔍</span>
        </div>

        <div class="max-h-[320px] overflow-y-auto space-y-2 pr-1">
          ${files.length > 0 ? files.map(f => {
            const catIcon = f.category === 'slide' ? '📊' : f.category === 'sheet' ? '📈' : f.category === 'note' ? '📝' : f.category === 'image' ? '🖼️' : '📄';
            return `
              <div class="btn-select-doc-item p-3 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-red-400 dark:hover:border-red-500 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-3 cursor-pointer transition" data-file-id="${f.id}">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="text-2xl">${catIcon}</span>
                  <div class="min-w-0">
                    <h5 class="text-xs font-black text-slate-900 dark:text-white truncate">${escapeHtml(f.name)}</h5>
                    <p class="text-[10px] text-slate-400">${f.courseCode || 'General'} • ${f.fileSizeFormatted || '250 KB'}</p>
                  </div>
                </div>
                <button type="button" class="px-3 py-1.5 rounded-xl card-gradient text-white text-[11px] font-black shadow-sm flex-shrink-0">
                  Attach
                </button>
              </div>
            `;
          }).join('') : `
            <div class="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              No materials found in library. Open Student Library to upload or create notes!
            </div>
          `}
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <button type="button" id="btn-picker-go-library" class="text-red-600 dark:text-red-400 font-bold hover:underline">
            📚 Open Full Library →
          </button>
          <button type="button" class="btn-close-modal py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
            Close
          </button>
        </div>
      </div>
    `;

    modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', () => modal.remove()));
    modal.querySelector('#btn-picker-go-library')?.addEventListener('click', () => {
      modal.remove();
      if (window.navigateToTab) window.navigateToTab('library');
    });

    const searchInput = modal.querySelector('#input-picker-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderPicker();
        const nextInput = modal.querySelector('#input-picker-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    modal.querySelectorAll('.btn-select-doc-item').forEach(item => {
      item.addEventListener('click', () => {
        const fileId = item.dataset.fileId;
        const selected = libraryFiles.find(f => f.id === fileId);
        if (selected && typeof onSelected === 'function') {
          onSelected(selected);
        }
        modal.remove();
      });
    });
  }

  renderPicker();
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

/**
 * Global Student Profile Modal — Opens a rich public profile card for any student
 * by ID, username, or display name across Ranks, Friends, Groups, Chats, Forums, and Blogs.
 */
export function openStudentProfileModal(identifier, onAfterChange = null) {
  if (!identifier) return;
  const cleanName = String(identifier).replace(/\s*\(You\)\s*$/i, '').trim();
  const selfName = state.data?.profile?.name || state.data?.profile?.username || '';

  // If the user clicked themselves, open their own Profile showcase or show self card
  let student = state.getStudentById(cleanName);
  let isSelf = false;

  if (!student && (cleanName.toLowerCase() === selfName.toLowerCase() || identifier === state.currentUser?.id)) {
    const p = state.data.profile;
    isSelf = true;
    student = {
      id: state.currentUser?.id || 'self',
      name: p.name || p.username,
      username: p.username || 'scholar',
      matric: p.matricNo || 'D20241098765',
      college: p.college || 'Ungku Omar College (KUO)',
      faculty: p.faculty || 'Faculty of Languages and Communication (FBK)',
      programme: p.programme || 'Bachelor of Education with Honours',
      xp: p.xp || 0,
      level: p.level || 1,
      fitnessLevel: p.fitnessLevel || 1,
      streak: p.streak || 1,
      avatar: p.avatar || '👩‍🎓',
      photoUrl: p.photoUrl || null,
      title: p.title || 'Freshman Explorer',
      bio: p.bio || 'Excited to embark on my academic and wellness journey at UPSI!'
    };
  }

  if (!student) return;

  if (!isSelf) {
    state.progressQuest('dq_profile_visit', 1);
  }

  let modal = document.getElementById('global-student-profile-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'global-student-profile-modal';
    modal.className = 'fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const sLvl = student.level || 1;
  const fLvl = student.fitnessLevel || 1;
  const rankInfo = calculateRankInfo(sLvl, fLvl);
  const isFriend = (state.data?.profile?.friends || []).includes(student.id);

  modal.innerHTML = `
    <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp space-y-5 text-center relative">
      <button id="btn-close-global-profile" class="absolute top-4 right-4 w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 font-bold text-sm flex items-center justify-center transition">
        ✕
      </button>

      <div class="relative w-24 h-24 mx-auto">
        <div class="w-full h-full rounded-3xl bg-slate-100 dark:bg-slate-800 border-2 ${rankInfo.borderClass} flex items-center justify-center text-5xl shadow-xl overflow-hidden">
          ${student.photoUrl ? `<img src="${student.photoUrl}" alt="${escapeHtml(student.name)}" class="w-full h-full object-cover" />` : student.avatar}
        </div>
        <span class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" title="Active UPSI Scholar"></span>
      </div>

      <div class="space-y-1.5">
        <h3 class="text-xl font-black text-slate-900 dark:text-white">${escapeHtml(student.name)}</h3>
        <p class="text-xs text-slate-400 font-bold">@${escapeHtml(student.username || 'upsi_scholar')} • ${escapeHtml(student.matric || 'D2024...')}</p>
        <div class="pt-1 flex flex-wrap items-center justify-center gap-1.5">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${rankInfo.badgeClass}">
            <span>${rankInfo.icon}</span>
            <span>${rankInfo.title}</span>
          </span>
        </div>
        <p class="text-[10px] font-bold text-slate-400">${rankInfo.tier} • ${escapeHtml(student.title || 'Scholar')}</p>
      </div>

      <!-- Dual Levels & Stats Grid -->
      <div class="grid grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-2xl text-center border border-slate-200 dark:border-slate-700">
        <div>
          <span class="text-[10px] text-slate-400 font-bold block">Study Lvl</span>
          <span class="text-sm font-black text-red-600 dark:text-red-400">📖 ${sLvl}</span>
        </div>
        <div>
          <span class="text-[10px] text-slate-400 font-bold block">Fitness Lvl</span>
          <span class="text-sm font-black text-emerald-600 dark:text-emerald-400">💪 ${fLvl}</span>
        </div>
        <div>
          <span class="text-[10px] text-slate-400 font-bold block">Total XP</span>
          <span class="text-sm font-black text-amber-500">${student.xp || 0}</span>
        </div>
        <div>
          <span class="text-[10px] text-slate-400 font-bold block">Streak</span>
          <span class="text-sm font-black text-orange-500">🔥 ${student.streak || 1}d</span>
        </div>
      </div>

      <div class="text-left text-xs text-slate-600 dark:text-slate-300 space-y-1.5 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
        <p><strong>🏛️ College:</strong> ${escapeHtml(student.college || 'UPSI Residential College')}</p>
        <p><strong>🎓 Faculty:</strong> ${escapeHtml(student.faculty || 'UPSI')}</p>
        <p><strong>📚 Programme:</strong> ${escapeHtml(student.programme || 'Bachelor of Education with Honours')}</p>
        <p class="pt-1.5 italic text-slate-500 dark:text-slate-400">"${escapeHtml(student.bio || 'Dedicated to academic growth and balanced well-being at UPSI.')}"</p>
      </div>

      <div class="flex items-center gap-2">
        ${isSelf ? `
          <button id="btn-go-own-profile" class="flex-1 py-3 rounded-2xl card-gradient text-white text-xs font-black shadow-md transition">
            ✏️ Customize My Profile
          </button>
        ` : `
          <button id="btn-global-send-dm" class="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md transition flex items-center justify-center gap-1.5">
            <span>💬</span>
            <span>Send DM</span>
          </button>
          <button id="btn-global-toggle-friend" class="py-3 px-4 rounded-2xl text-xs font-black transition ${
            isFriend ? 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800' : 'card-gradient text-white shadow-md'
          }">
            ${isFriend ? '✓ Friend' : '➕ Add'}
          </button>
        `}
        <button id="btn-close-global-profile-bottom" class="py-3 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition">
          Close
        </button>
      </div>
    </div>
  `;

  const closeModal = () => modal.remove();
  modal.querySelector('#btn-close-global-profile')?.addEventListener('click', closeModal);
  modal.querySelector('#btn-close-global-profile-bottom')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  modal.querySelector('#btn-go-own-profile')?.addEventListener('click', () => {
    closeModal();
    if (window.navigateToTab) window.navigateToTab('profile');
  });

  modal.querySelector('#btn-global-send-dm')?.addEventListener('click', () => {
    closeModal();
    if (window.openDirectMessageWith) {
      window.openDirectMessageWith(student.id);
    }
  });

  modal.querySelector('#btn-global-toggle-friend')?.addEventListener('click', () => {
    sound.playClick();
    if (isFriend) {
      state.removeFriend(student.id);
    } else {
      state.addFriend(student.id);
      state.progressQuest('wq_social_network', 1);
    }
    closeModal();
    if (typeof onAfterChange === 'function') onAfterChange();
  });
}

// Expose globally so Profile, Dashboard, or inline handlers can open any student's profile or initiate DM
if (typeof window !== 'undefined') {
  window.viewStudentProfile = (idOrName) => openStudentProfileModal(idOrName);
  window.openDirectMessageWith = (studentId) => {
    activeGamifyTab = 'direct_messages';
    activeDmConversationId = `conv_${studentId}`;
    if (window.navigateToTab) {
      window.navigateToTab('gamification');
    }
  };
}

export function renderGamification(container) {
  // Ensure social arrays exist for legacy saved profiles
  if (!state.data.forumPosts) {
    state.data.forumPosts = JSON.parse(JSON.stringify(INITIAL_FORUM_POSTS));
  }
  if (!state.data.blogPosts) {
    state.data.blogPosts = JSON.parse(JSON.stringify(INITIAL_BLOG_POSTS));
  }
  if (!state.data.groupChats) {
    state.data.groupChats = JSON.parse(JSON.stringify(INITIAL_GROUP_CHATS));
  }

  function render() {
    const { achievements, leaderboard, groups, profile, forumPosts, blogPosts } = state.data;

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Top Header Banner -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl space-y-5">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="space-y-2 max-w-2xl">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
                  🌐 Online Campus Social & Composite Ranks Hub
                </span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-black">
                  ● Live Community Sync
                </span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight">Ranks, Social Groups, Forums & Blogs</h2>
              <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
                Click any scholar to view their profile & rank, collaborate in live Social Group Chats, discuss in Public Forums, and publish Student Blogs!
              </p>
            </div>

            <button id="btn-sync-online-social" class="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-black text-white backdrop-blur transition flex items-center gap-1.5 flex-shrink-0">
              <span>🔄</span> <span>Sync Online Hub</span>
            </button>
          </div>

          <!-- Sub-Navigation Tabs -->
          <div class="flex flex-wrap items-center gap-1.5 p-1.5 bg-black/35 border border-white/20 rounded-2xl">
            ${[
              { id: 'leaderboard', label: '📊 Ranks' },
              { id: 'direct_messages', label: '💬 Direct Messages' },
              { id: 'groups', label: '👥 Social Groups & Chat' },
              { id: 'forums', label: '💬 Public Forums' },
              { id: 'blogs', label: '📝 Student Blogs' },
              { id: 'friends', label: '🤝 Friends' },
              { id: 'achievements', label: '🏅 Badges' },
              { id: 'titles', label: '👑 Titles' }
            ].map(tabItem => `
              <button class="gamify-tab-btn px-3.5 py-2 rounded-xl text-xs font-black transition ${activeGamifyTab === tabItem.id ? 'bg-white text-red-700 shadow-sm' : 'text-white/85 hover:text-white'}" data-tab="${tabItem.id}">
                ${tabItem.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Main Content Subtab -->
        <div id="gamify-content">
          ${renderActiveGamifyContent(activeGamifyTab, achievements, leaderboard, groups, profile, forumPosts, blogPosts)}
        </div>

      </div>
    `;

    attachGamificationEvents();
  }

  function renderActiveGamifyContent(tab, achievements, leaderboard, groups, profile, forumPosts, blogPosts) {
    // 1. COMPOSITE RANKS / ALL AVAILABLE RANKS / LEADERBOARD
    if (tab === 'leaderboard') {
      const ranksProg = getAllRanksProgress(profile.level || 1, profile.fitnessLevel || 1);
      const myRankInfo = ranksProg.currentRank;
      const unlockedRanksCount = ranksProg.tiers.filter(r => r.isUnlocked).length;

      const userEntry = {
        id: state.currentUser?.id || 'self',
        name: `${profile.name || profile.username} (You)`,
        matric: profile.matricNo || 'D2024...',
        faculty: (profile.faculty || 'FBK').match(/\(([^)]+)\)/)?.[1] || profile.faculty || 'FBK',
        xp: profile.xp || 0,
        level: profile.level || 1,
        fitnessLevel: profile.fitnessLevel || 1,
        avatar: profile.avatar || '👩‍🎓',
        isUser: true
      };

      const onlinePeers = (state.onlineSocialProfiles || [])
        .filter(p => p.id !== userEntry.id && !leaderboard.some(lb => lb.name.toLowerCase() === (p.name || '').toLowerCase()))
        .map(p => ({
          id: p.id,
          name: p.name,
          matric: p.matric || 'D2024...',
          faculty: (p.faculty || 'UPSI').match(/\(([^)]+)\)/)?.[1] || p.faculty || 'UPSI',
          xp: p.xp || 0,
          level: p.level || 1,
          fitnessLevel: p.fitnessLevel || 1,
          avatar: p.avatar || '🎓',
          isUser: false
        }));

      const combinedList = [userEntry, ...leaderboard, ...onlinePeers]
        .map(st => {
          const sLvl = st.level || 1;
          const fLvl = st.fitnessLevel || 1;
          const compositeScore = (sLvl * 100) + (fLvl * 150) + (st.xp || 0);
          return { ...st, sLvl, fLvl, compositeScore, rankInfo: calculateRankInfo(sLvl, fLvl) };
        })
        .sort((a, b) => b.compositeScore - a.compositeScore)
        .map((st, idx) => ({ ...st, rank: idx + 1 }));

      return `
        <div class="space-y-6">
          <!-- User's Current Official Rank Summary + Next Rank Progress Banner -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div class="flex items-center gap-4">
                <div class="w-14 h-14 rounded-2xl ${myRankInfo.badgeClass} flex items-center justify-center text-2xl shadow-md flex-shrink-0">
                  ${myRankInfo.icon}
                </div>
                <div>
                  <span class="text-[10px] font-black uppercase tracking-wider text-slate-400">Your Current Official Rank • ${unlockedRanksCount} of ${ranksProg.tiers.length} Ranks Unlocked</span>
                  <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white">${myRankInfo.title} <span class="text-xs font-bold text-slate-400">(${myRankInfo.tier})</span></h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${myRankInfo.desc}</p>
                </div>
              </div>
              <div class="flex items-center gap-3 self-stretch sm:self-auto justify-around bg-slate-50 dark:bg-slate-800 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div class="text-center">
                  <span class="text-[10px] font-bold text-slate-400 block">Student Lvl</span>
                  <span class="text-sm font-black text-red-600 dark:text-red-400">📖 Lvl ${ranksProg.studentLevel}</span>
                </div>
                <div class="h-6 w-px bg-slate-200 dark:bg-slate-700"></div>
                <div class="text-center">
                  <span class="text-[10px] font-bold text-slate-400 block">Fitness Lvl</span>
                  <span class="text-sm font-black text-emerald-600 dark:text-emerald-400">💪 Lvl ${ranksProg.fitnessLevel}</span>
                </div>
                <div class="h-6 w-px bg-slate-200 dark:bg-slate-700"></div>
                <div class="text-center">
                  <span class="text-[10px] font-bold text-slate-400 block">Rank Score</span>
                  <span class="text-sm font-black text-amber-500">⚡ ${ranksProg.score} pts</span>
                </div>
              </div>
            </div>

            <!-- Next Rank Progression Bar -->
            <div class="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                ${ranksProg.nextRank ? `
                  <span class="text-slate-600 dark:text-slate-300">
                    Next Rank: <strong class="text-slate-900 dark:text-white">${ranksProg.nextRank.icon} ${ranksProg.nextRank.title}</strong> (${ranksProg.nextRank.tier})
                  </span>
                  <span class="text-red-600 dark:text-red-400 font-black">
                    ${ranksProg.score} / ${ranksProg.nextRank.minScore} pts (Need +${ranksProg.pointsToNext} pts)
                  </span>
                ` : `
                  <span class="text-cyan-600 dark:text-cyan-400 font-black">
                    💎 Maximum Supreme Rank Unlocked! You have reached the pinnacle of UPSIConnect+!
                  </span>
                  <span class="text-cyan-600 dark:text-cyan-400 font-black">${ranksProg.score} pts (100%)</span>
                `}
              </div>
              <div class="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-amber-400 via-red-500 to-indigo-600 transition-all duration-500" style="width: ${ranksProg.progressPct}%"></div>
              </div>
              <p class="text-[11px] text-slate-400">
                💡 <strong>Rank Formula:</strong> Composite Score = (<code>Student Level × 1.0</code>) + (<code>Fitness Level × 1.5</code>). Level up your academics and workouts to unlock higher tiers!
              </p>
            </div>
          </div>

          <!-- ALL AVAILABLE RANKS SHOWCASE GRID (TIER I - TIER VI) -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 class="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <span>👑</span>
                  <span>All Available Student Ranks (${ranksProg.tiers.length} Tiers)</span>
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">
                  Explore every official UPSI student rank from Iron Scholar Cadet up to Diamond Suluh Budiman Luminary
                </p>
              </div>
              <span class="px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-xs font-black self-start">
                🏅 ${unlockedRanksCount} / ${ranksProg.tiers.length} Unlocked
              </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              ${ranksProg.tiers.map(r => `
                <div class="rounded-3xl p-5 border-2 transition flex flex-col justify-between gap-4 relative overflow-hidden ${
                  r.isCurrent
                    ? 'bg-red-50/60 dark:bg-red-950/25 border-red-500 dark:border-red-500 shadow-lg ring-2 ring-red-500/20'
                    : r.isUnlocked
                      ? 'bg-slate-50/80 dark:bg-slate-800/60 border-emerald-400/60 dark:border-emerald-700/60 shadow-sm'
                      : 'bg-slate-50/40 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-80'
                }">
                  <div class="space-y-3">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        ${escapeHtml(r.tier)}
                      </span>
                      ${r.isCurrent ? `
                        <span class="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase shadow-sm">
                          ⭐ Current Rank
                        </span>
                      ` : r.isUnlocked ? `
                        <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 text-[10px] font-black uppercase">
                          ✓ Unlocked
                        </span>
                      ` : `
                        <span class="px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase">
                          🔒 Need +${r.pointsNeeded} pts
                        </span>
                      `}
                    </div>

                    <div class="flex items-center gap-3">
                      <div class="w-12 h-12 rounded-2xl ${r.badgeClass} flex items-center justify-center text-xl shadow-md flex-shrink-0">
                        ${r.icon}
                      </div>
                      <div class="min-w-0">
                        <h4 class="font-black text-sm text-slate-900 dark:text-white leading-snug">${escapeHtml(r.title)}</h4>
                        <span class="inline-block mt-1 text-[10px] font-black px-2.5 py-0.5 rounded-full ${r.badgeClass}">
                          ${r.icon} ${escapeHtml(r.shortTitle)}
                        </span>
                      </div>
                    </div>

                    <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      ${escapeHtml(r.desc)}
                    </p>
                  </div>

                  <div class="pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-2 text-[11px]">
                    <span class="font-black text-slate-700 dark:text-slate-200">
                      ⚡ ${r.minScore === 0 ? '0+ pts (Starter)' : `${r.minScore}+ Composite Pts`}
                    </span>
                    <span class="text-[10px] font-semibold text-slate-400 text-right">
                      ${escapeHtml(r.exampleLevels)}
                    </span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-lg font-black text-slate-800 dark:text-white">Campus Composite Rank Standings</h3>
                <p class="text-xs text-slate-400 mt-0.5">Calculated from both Student Academic Level & Physical Fitness Level • Click any student to view profile</p>
              </div>
              <span class="px-3.5 py-1.5 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 text-xs font-black self-start">
                👆 Click Any Scholar to View Profile
              </span>
            </div>

            <div class="space-y-3">
              ${combinedList.map(st => `
                <div class="btn-view-student-trigger flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl transition border cursor-pointer hover:scale-[1.005] hover:border-red-400 ${
                  st.isUser
                    ? 'bg-red-50/80 dark:bg-red-950/40 border-2 border-red-400 dark:border-red-700 shadow-md'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                }" data-student-ref="${escapeHtml(st.id || st.name)}">
                  <div class="flex items-center gap-3.5">
                    <div class="w-8 text-center font-black text-base ${
                      st.rank === 1 ? 'text-yellow-500' :
                      st.rank === 2 ? 'text-slate-400' :
                      st.rank === 3 ? 'text-amber-600' :
                      'text-slate-400'
                    }">
                      ${st.rank === 1 ? '🥇' : st.rank === 2 ? '🥈' : st.rank === 3 ? '🥉' : `#${st.rank}`}
                    </div>
                    <div class="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-2xl border border-slate-200 dark:border-slate-700 flex-shrink-0">
                      ${st.avatar}
                    </div>
                    <div>
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-black text-sm text-slate-800 dark:text-white hover:underline">${escapeHtml(st.name)}</span>
                        ${st.isUser ? '<span class="text-[10px] bg-red-600 text-white font-black px-2 py-0.5 rounded-full">YOU</span>' : ''}
                        <span class="text-[10px] font-black px-2.5 py-0.5 rounded-full ${st.rankInfo.badgeClass}">
                          ${st.rankInfo.icon} ${st.rankInfo.shortTitle}
                        </span>
                      </div>
                      <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span class="font-semibold">${escapeHtml(st.faculty)}</span>
                        <span>•</span>
                        <span>${st.rankInfo.tier}</span>
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center justify-end gap-3 text-right">
                    <span class="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-red-600 dark:text-red-400">
                      📖 Study Lv.${st.sLvl}
                    </span>
                    <span class="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      💪 Fit Lv.${st.fLvl}
                    </span>
                    <div class="min-w-[68px]">
                      <div class="text-sm font-black text-slate-800 dark:text-white">${st.xp} XP</div>
                      <div class="text-[10px] text-indigo-500 font-bold">View Profile →</div>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // DIRECT MESSAGES (1-on-1 Peer Chat & Document Sharing)
    if (tab === 'direct_messages') {
      state.ensureDirectMessages();
      const allDms = state.data?.directMessages || {};
      const conversationKeys = Object.keys(allDms);

      // Collect all available conversation partners from DMs + Friends + Student Directory
      const partnerIds = new Set();
      conversationKeys.forEach(k => partnerIds.add(k.replace(/^conv_/, '')));
      (profile.friends || []).forEach(fId => partnerIds.add(fId));
      MOCK_STUDENT_DIRECTORY.slice(0, 6).forEach(s => partnerIds.add(s.id));

      const partnerList = Array.from(partnerIds)
        .filter(id => id !== state.currentUser?.id && id !== 'self')
        .map(id => {
          const student = state.getStudentById(id) || MOCK_STUDENT_DIRECTORY.find(s => s.id === id) || { id, name: 'UPSI Scholar', username: 'scholar', avatar: '👨‍🎓', level: 1, fitnessLevel: 1 };
          const convKey = `conv_${id}`;
          const msgs = allDms[convKey] || [];
          const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
          return {
            student,
            convKey,
            lastMsg,
            lastTime: lastMsg?.time || 'Recent'
          };
        });

      // Filter partner list by dmSearchQuery
      const q = dmSearchQuery.trim().toLowerCase();
      const filteredPartners = partnerList.filter(p => {
        if (!q) return true;
        return (p.student.name || '').toLowerCase().includes(q) || (p.student.username || '').toLowerCase().includes(q) || (p.student.matric || '').toLowerCase().includes(q);
      });

      // Active conversation selection
      if (!activeDmConversationId || !partnerList.some(p => p.convKey === activeDmConversationId)) {
        activeDmConversationId = partnerList.length > 0 ? partnerList[0].convKey : null;
      }

      const activePartner = partnerList.find(p => p.convKey === activeDmConversationId);
      const activeStudent = activePartner?.student;
      const activeMessages = activeDmConversationId ? (allDms[activeDmConversationId] || []) : [];
      const studentRank = activeStudent ? calculateRankInfo(activeStudent.level || 1, activeStudent.fitnessLevel || 1) : null;

      return `
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col md:flex-row h-[720px]">
          
          <!-- Left Sidebar: Conversations & Contacts List -->
          <div class="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/50">
            
            <!-- Left Header -->
            <div class="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>💬</span>
                  <span>Direct Messages</span>
                </h3>
                <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 text-[10px] font-black">
                  ${partnerList.length} Active
                </span>
              </div>

              <!-- Search Contact -->
              <div class="relative">
                <input
                  type="text"
                  id="input-dm-search"
                  value="${escapeHtml(dmSearchQuery)}"
                  placeholder="Search scholars, coursemates..."
                  class="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                />
                <span class="absolute left-2.5 top-2.5 text-xs text-slate-400">🔍</span>
              </div>
            </div>

            <!-- Conversation List Items -->
            <div class="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
              ${filteredPartners.map(p => {
                const isSelected = p.convKey === activeDmConversationId;
                const isFriend = (profile.friends || []).includes(p.student.id);
                return `
                  <button type="button" class="btn-select-dm-conv w-full p-3.5 text-left flex items-center gap-3 transition ${
                    isSelected ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-l-4 border-indigo-600' : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                  }" data-conv-id="${p.convKey}">
                    <div class="relative flex-shrink-0">
                      <div class="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shadow-sm">
                        ${p.student.avatar || '👨‍🎓'}
                      </div>
                      <span class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" title="Online Scholar"></span>
                    </div>

                    <div class="min-w-0 flex-1">
                      <div class="flex items-center justify-between gap-1">
                        <h4 class="text-xs font-black text-slate-900 dark:text-white truncate flex items-center gap-1">
                          <span>${escapeHtml(p.student.name)}</span>
                          ${isFriend ? '<span class="text-[10px] text-amber-500">★</span>' : ''}
                        </h4>
                        <span class="text-[10px] text-slate-400 font-bold flex-shrink-0">${escapeHtml(p.lastTime)}</span>
                      </div>
                      <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-medium">
                        ${p.lastMsg ? (p.lastMsg.sharedDoc ? `📎 Shared: ${p.lastMsg.sharedDoc.name}` : escapeHtml(p.lastMsg.text)) : 'Start a study discussion...'}
                      </p>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>

          </div>

          <!-- Right Panel: Active DM Chat Room -->
          <div class="flex-1 flex flex-col h-full bg-white dark:bg-slate-900">
            ${activeStudent ? `
              <!-- DM Header -->
              <div class="p-4 bg-slate-900 text-white flex items-center justify-between gap-3 flex-shrink-0">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="relative flex-shrink-0">
                    <div class="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-2xl border border-white/20">
                      ${activeStudent.avatar || '👨‍🎓'}
                    </div>
                    <span class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900"></span>
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <h4 class="text-sm font-black truncate">${escapeHtml(activeStudent.name)}</h4>
                      ${studentRank ? `
                        <span class="px-2 py-0.5 rounded-full text-[9px] font-black ${studentRank.badgeClass}">
                          ${studentRank.icon} ${studentRank.shortTitle}
                        </span>
                      ` : ''}
                    </div>
                    <p class="text-[10px] text-slate-300 font-bold truncate">@${escapeHtml(activeStudent.username || 'scholar')} • ${escapeHtml(activeStudent.matric || 'D2024...')} • Active Scholar</p>
                  </div>
                </div>

                <div class="flex items-center gap-2 flex-shrink-0">
                  <button type="button" class="btn-dm-view-profile px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black transition" data-student-id="${activeStudent.id}">
                    👤 Profile
                  </button>
                  <button type="button" class="btn-dm-top-share px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition flex items-center gap-1">
                    <span>📎</span>
                    <span>Share Doc</span>
                  </button>
                </div>
              </div>

              <!-- DM Messages Feed -->
              <div id="dm-chat-messages-box" class="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3.5 bg-slate-50/70 dark:bg-slate-950/40">
                ${activeMessages.length > 0 ? activeMessages.map(m => {
                  const isMe = m.senderId === 'self' || m.senderName === (profile.name || profile.username);
                  return `
                    <div class="flex items-start gap-3 ${isMe ? 'flex-row-reverse' : ''}">
                      <div class="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg shadow-sm flex-shrink-0">
                        ${m.senderAvatar || (isMe ? (profile.avatar || '👩‍🎓') : (activeStudent.avatar || '👨‍🎓'))}
                      </div>

                      <div class="max-w-[78%] rounded-2xl p-3.5 text-xs sm:text-sm shadow-sm ${
                        isMe ? 'card-gradient text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                      }">
                        <div class="flex items-center gap-2 mb-1">
                          <span class="font-black text-xs ${isMe ? 'text-yellow-200' : 'text-slate-900 dark:text-white'}">
                            ${escapeHtml(m.senderName || (isMe ? 'You' : activeStudent.name))}
                          </span>
                          <span class="text-[10px] opacity-60 ml-auto">${escapeHtml(m.time || '')}</span>
                        </div>

                        ${m.text ? `<p class="leading-relaxed whitespace-pre-wrap">${escapeHtml(m.text)}</p>` : ''}

                        ${m.sharedDoc ? `
                          <div class="mt-2.5 p-3 rounded-2xl ${isMe ? 'bg-black/25 border border-white/20 text-white' : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white'} flex flex-col gap-2">
                            <div class="flex items-center gap-2.5">
                              <span class="text-2xl">${m.sharedDoc.category === 'slide' ? '📊' : m.sharedDoc.category === 'sheet' ? '📈' : m.sharedDoc.category === 'note' ? '📝' : m.sharedDoc.category === 'image' ? '🖼️' : '📄'}</span>
                              <div class="min-w-0">
                                <h5 class="text-xs font-black truncate">${escapeHtml(m.sharedDoc.name)}</h5>
                                <p class="text-[10px] opacity-75">${escapeHtml(m.sharedDoc.courseCode || 'General')} • ${escapeHtml(m.sharedDoc.fileSizeFormatted || '250 KB')}</p>
                              </div>
                            </div>
                            ${m.sharedDoc.notes ? `<p class="text-[10px] italic opacity-85">"${escapeHtml(m.sharedDoc.notes)}"</p>` : ''}
                            <div class="flex items-center gap-1.5 pt-1 border-t ${isMe ? 'border-white/15' : 'border-slate-200 dark:border-slate-700'}">
                              <button type="button" class="btn-chat-preview-doc px-2.5 py-1 rounded-xl text-[10px] font-black ${isMe ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-200'} transition" data-doc-id="${m.sharedDoc.id}">
                                👁️ Preview
                              </button>
                              <button type="button" class="btn-chat-save-doc px-2.5 py-1 rounded-xl text-[10px] font-black ${isMe ? 'bg-amber-400 text-slate-900 shadow-sm' : 'bg-red-600 text-white shadow-sm'} transition" data-doc-json="${escapeHtml(JSON.stringify(m.sharedDoc))}">
                                📥 Save to Library
                              </button>
                              <button type="button" class="btn-chat-download-doc px-2 py-1 rounded-xl text-[10px] font-bold opacity-75 hover:opacity-100 transition" data-doc-json="${escapeHtml(JSON.stringify(m.sharedDoc))}" title="Download">
                                ⬇️
                              </button>
                            </div>
                          </div>
                        ` : ''}
                      </div>
                    </div>
                  `;
                }).join('') : `
                  <div class="text-center text-xs text-slate-400 py-16 space-y-2">
                    <span class="text-4xl block">💬</span>
                    <p class="font-bold">No messages yet with ${escapeHtml(activeStudent.name)}.</p>
                    <p class="text-[11px]">Send a greeting or share lecture notes to kick off peer collaboration!</p>
                  </div>
                `}
              </div>

              <!-- DM Composer -->
              <div class="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
                ${attachedDmDoc ? `
                  <div class="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/50 border-b border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    <span class="flex items-center gap-2 truncate">
                      <span>📎 Attached Document:</span>
                      <strong class="truncate">${escapeHtml(attachedDmDoc.name)}</strong>
                      <span class="text-[10px] opacity-75">(${attachedDmDoc.fileSizeFormatted || '250 KB'})</span>
                    </span>
                    <button type="button" id="btn-remove-attached-dm-doc" class="text-rose-600 dark:text-rose-400 hover:underline text-[11px] font-black ml-2">
                      ✕ Remove
                    </button>
                  </div>
                ` : ''}
                
                <form id="form-dm-chat-send" class="p-3 sm:p-4 flex gap-2">
                  <button type="button" id="btn-dm-attach-doc" class="px-3.5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black flex items-center gap-1.5 transition flex-shrink-0" title="Attach Document from Library">
                    <span>📎</span>
                    <span class="hidden sm:inline">Attach Doc</span>
                  </button>
                  
                  <input
                    type="text"
                    id="input-dm-chat-msg"
                    required
                    maxlength="450"
                    placeholder="Send a private message to ${escapeHtml(activeStudent.name)}..."
                    class="flex-1 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                  />
                  
                  <button type="submit" class="px-6 py-3 rounded-2xl card-gradient text-white text-xs sm:text-sm font-black shadow-md hover:opacity-95 transition flex-shrink-0">
                    Send 💬
                  </button>
                </form>
              </div>
            ` : `
              <div class="flex-1 flex items-center justify-center p-8 text-center text-slate-400 text-xs">
                Select a conversation on the left to start direct messaging.
              </div>
            `}
          </div>

        </div>
      `;
    }

    // 2. SOCIAL GROUPS & LIVE GROUP CHATS
    if (tab === 'groups') {
      if (activeGroupChatId) {
        const activeGroup = groups.find(g => g.id === activeGroupChatId);
        if (!activeGroup) {
          activeGroupChatId = null;
        } else {
          const messages = state.data.groupChats[activeGroup.id] || [];
          const groupActiveSession = (state.data?.groupStudySessions || []).find(s => s.groupId === activeGroup.id && s.status === 'active');
          return `
            <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden flex flex-col h-[650px]">
              <!-- Group Chat Header -->
              <div class="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <button id="btn-back-to-groups" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black transition">
                    ← All Groups
                  </button>
                  <span class="text-3xl">${activeGroup.avatar}</span>
                  <div>
                    <h3 class="text-sm sm:text-base font-black">${escapeHtml(activeGroup.name)}</h3>
                    <p class="text-[11px] text-slate-300 font-semibold">👥 ${activeGroup.membersCount} Members • Click any sender's name to view their profile</p>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" id="btn-group-chat-study-sprint" class="px-3 py-1.5 rounded-xl ${groupActiveSession ? 'card-gradient text-white animate-pulse' : 'bg-white/15 hover:bg-white/25 text-white'} text-xs font-black transition flex items-center gap-1.5" data-session-id="${groupActiveSession ? groupActiveSession.id : ''}">
                    <span>👥</span>
                    <span>${groupActiveSession ? `Join Sprint (${groupActiveSession.participants.length})` : 'Start Study Sprint'}</span>
                  </button>
                  <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-black">
                    ● Group Chat Live
                  </span>
                </div>
              </div>

              <!-- Messages Feed -->
              <div id="group-chat-messages-box" class="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3.5 bg-slate-50/70 dark:bg-slate-950/40">
                ${messages.length > 0 ? messages.map(m => {
                  const isMe = m.sender === (profile.name || profile.username) || m.senderId === state.currentUser?.id;
                  return `
                    <div class="flex items-start gap-3 ${isMe ? 'flex-row-reverse' : ''}">
                      <button class="btn-view-student-trigger w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg shadow-sm flex-shrink-0 hover:scale-105 transition" data-student-ref="${escapeHtml(m.senderId || m.sender)}" title="View ${escapeHtml(m.sender)}'s Profile">
                        ${m.avatar || '🎓'}
                      </button>
                      <div class="max-w-[78%] rounded-2xl p-3.5 text-xs sm:text-sm shadow-sm ${
                        isMe ? 'card-gradient text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                      }">
                        <div class="flex items-center gap-2 mb-1">
                          <button class="btn-view-student-trigger font-black text-xs hover:underline ${isMe ? 'text-yellow-200' : 'text-red-600 dark:text-red-400'}" data-student-ref="${escapeHtml(m.senderId || m.sender)}">
                            ${escapeHtml(m.sender)}
                          </button>
                          ${m.role ? `<span class="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded ${isMe ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'}">${escapeHtml(m.role)}</span>` : ''}
                          <span class="text-[10px] opacity-60 ml-auto">${escapeHtml(m.time || '')}</span>
                        </div>
                        <p class="leading-relaxed">${escapeHtml(m.text)}</p>

                        ${m.sharedDoc ? `
                          <div class="mt-2.5 p-3 rounded-2xl ${isMe ? 'bg-black/25 border border-white/20 text-white' : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white'} flex flex-col gap-2">
                            <div class="flex items-center gap-2.5">
                              <span class="text-2xl">${m.sharedDoc.category === 'slide' ? '📊' : m.sharedDoc.category === 'sheet' ? '📈' : m.sharedDoc.category === 'note' ? '📝' : m.sharedDoc.category === 'image' ? '🖼️' : '📄'}</span>
                              <div class="min-w-0">
                                <h5 class="text-xs font-black truncate">${escapeHtml(m.sharedDoc.name)}</h5>
                                <p class="text-[10px] opacity-75">${escapeHtml(m.sharedDoc.courseCode || 'General')} • ${escapeHtml(m.sharedDoc.fileSizeFormatted || '250 KB')}</p>
                              </div>
                            </div>
                            ${m.sharedDoc.notes ? `<p class="text-[10px] italic opacity-85">"${escapeHtml(m.sharedDoc.notes)}"</p>` : ''}
                            <div class="flex items-center gap-1.5 pt-1 border-t ${isMe ? 'border-white/15' : 'border-slate-200 dark:border-slate-700'}">
                              <button type="button" class="btn-chat-preview-doc px-2.5 py-1 rounded-xl text-[10px] font-black ${isMe ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-200'} transition" data-doc-id="${m.sharedDoc.id}">
                                👁️ Preview
                              </button>
                              <button type="button" class="btn-chat-save-doc px-2.5 py-1 rounded-xl text-[10px] font-black ${isMe ? 'bg-amber-400 text-slate-900 shadow-sm' : 'bg-red-600 text-white shadow-sm'} transition" data-doc-json="${escapeHtml(JSON.stringify(m.sharedDoc))}">
                                📥 Save to Library
                              </button>
                              <button type="button" class="btn-chat-download-doc px-2 py-1 rounded-xl text-[10px] font-bold opacity-75 hover:opacity-100 transition" data-doc-json="${escapeHtml(JSON.stringify(m.sharedDoc))}" title="Download">
                                ⬇️
                              </button>
                            </div>
                          </div>
                        ` : ''}
                      </div>
                    </div>
                  `;
                }).join('') : `
                  <div class="text-center text-xs text-slate-400 py-12">No messages yet. Say hello to your squad!</div>
                `}
              </div>

              <!-- Message Composer -->
              <div class="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                ${attachedGroupDoc ? `
                  <div class="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/50 border-b border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    <span class="flex items-center gap-2 truncate">
                      <span>📎 Attached to Group:</span>
                      <strong class="truncate">${escapeHtml(attachedGroupDoc.name)}</strong>
                      <span class="text-[10px] opacity-75">(${attachedGroupDoc.fileSizeFormatted || '250 KB'})</span>
                    </span>
                    <button type="button" id="btn-remove-group-attached-doc" class="text-rose-600 dark:text-rose-400 hover:underline text-[11px] font-black ml-2">
                      ✕ Remove
                    </button>
                  </div>
                ` : ''}
                <form id="form-group-chat-send" class="p-3 sm:p-4 flex gap-2">
                  <button type="button" id="btn-group-attach-doc" class="px-3.5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black flex items-center gap-1.5 transition flex-shrink-0" title="Share Document from Library">
                    <span>📎</span>
                    <span class="hidden sm:inline">Share Doc</span>
                  </button>
                  <input type="text" id="input-group-chat-msg" required maxlength="350" placeholder="Send a message to ${escapeHtml(activeGroup.name)}..." class="flex-1 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-red-500 outline-none" />
                  <button type="submit" class="px-6 py-3 rounded-2xl card-gradient text-white text-xs sm:text-sm font-black shadow-md hover:opacity-95 transition flex-shrink-0">
                    Send 💬
                  </button>
                </form>
              </div>
            </div>
          `;
        }
      }

      return `
        <div class="space-y-6">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 class="text-lg font-black text-slate-800 dark:text-white">UPSI Social Groups & Live Squad Chats</h3>
                <p class="text-xs text-slate-400 mt-0.5">Join residential college squads, faculty circles, or create your own social group with live group chat!</p>
              </div>
              <button id="btn-open-create-group" class="px-4 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition self-start sm:self-auto">
                ➕ Create Social Group
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              ${groups.map(grp => {
                const msgCount = (state.data.groupChats?.[grp.id] || []).length;
                const grpSession = (state.data?.groupStudySessions || []).find(s => s.groupId === grp.id && s.status === 'active');
                return `
                  <div class="bg-slate-50 dark:bg-slate-800/60 rounded-3xl p-6 border ${grp.joined ? 'border-emerald-400 dark:border-emerald-700' : 'border-slate-200 dark:border-slate-700'} flex flex-col justify-between space-y-4">
                    <div>
                      <div class="flex justify-between items-start mb-3">
                        <div class="flex items-center gap-3">
                          <span class="text-4xl">${grp.avatar}</span>
                          <div>
                            <h4 class="font-black text-base text-slate-800 dark:text-white">${escapeHtml(grp.name)}</h4>
                            <span class="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
                              ${escapeHtml(grp.category)}
                            </span>
                          </div>
                        </div>
                        <span class="text-xs font-black text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-xl">
                          Rank #${grp.rank || 1}
                        </span>
                      </div>

                      <p class="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                        ${escapeHtml(grp.description)}
                      </p>

                      <div class="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-500 dark:text-slate-400 font-bold">
                        <span>👥 <strong>${grp.membersCount}</strong> Members</span>
                        <span>⚡ <strong>${grp.totalXP}</strong> Squad XP</span>
                        <span>💬 <strong>${msgCount}</strong> Chat Messages</span>
                      </div>

                      ${grpSession ? `
                        <div class="mt-4 p-3 rounded-2xl bg-red-50/80 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex items-center justify-between gap-2.5">
                          <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                              <span class="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                              <span class="text-[10px] font-black uppercase text-red-600 dark:text-red-400">Live Study Sprint</span>
                            </div>
                            <h5 class="text-xs font-black text-slate-900 dark:text-white truncate">${escapeHtml(grpSession.title)}</h5>
                            <p class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold truncate">👥 ${grpSession.participants.length} studying • ${Math.ceil(grpSession.secondsRemaining / 60)}m left • ${escapeHtml(grpSession.goal)}</p>
                          </div>
                          <button type="button" class="btn-quick-join-session px-3 py-2 rounded-xl card-gradient text-white text-xs font-black shadow-sm hover:opacity-95 transition flex-shrink-0" data-session-id="${grpSession.id}">
                            Join ⚡
                          </button>
                        </div>
                      ` : ''}
                    </div>

                    <div class="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
                      <button class="btn-open-group-chat flex-1 py-2.5 px-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-sm transition" data-id="${grp.id}">
                        💬 Group Chat
                      </button>
                      <button class="btn-group-study-shortcut py-2.5 px-3 rounded-2xl ${grpSession ? 'card-gradient text-white shadow-sm animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'} font-black text-xs transition" data-session-id="${grpSession ? grpSession.id : ''}">
                        👥 ${grpSession ? 'Join Sprint' : 'Study Sprint'}
                      </button>
                      <button class="btn-toggle-group-join py-2.5 px-3 rounded-2xl font-black text-xs transition ${
                        grp.joined
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-rose-100 hover:text-rose-600'
                          : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      }" data-id="${grp.id}">
                        ${grp.joined ? '✓ Joined' : '+ Join'}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Create Group Modal -->
          <div id="modal-create-group" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
            <form id="form-create-group" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scaleUp">
              <div class="flex items-center justify-between">
                <h3 class="text-base font-black text-slate-900 dark:text-white">Create New Campus Social Group</h3>
                <button type="button" id="btn-close-create-group" class="text-slate-400 hover:text-slate-600 font-bold">✕</button>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Group Name</label>
                <input type="text" id="new-grp-name" required maxlength="60" placeholder="e.g., UPSI Morning Runners & TESL Circle" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-500 mb-1">Category</label>
                  <select id="new-grp-category" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none">
                    <option value="Study Circle">Study Circle</option>
                    <option value="Fitness & Sports">Fitness & Sports</option>
                    <option value="Residential College">Residential College</option>
                    <option value="Mental Wellness">Mental Wellness</option>
                    <option value="Special Interest">Special Interest</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-500 mb-1">Group Icon</label>
                  <select id="new-grp-avatar" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-white outline-none">
                    <option value="🌟">🌟 Star Squad</option>
                    <option value="🏃‍♂️">🏃‍♂️ Runners</option>
                    <option value="📚">📚 Scholars</option>
                    <option value="🏛️">🏛️ Heritage</option>
                    <option value="🧘">🧘 Zen Crew</option>
                    <option value="💻">💻 Tech Hub</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Mission & Description</label>
                <textarea id="new-grp-desc" required rows="3" maxlength="220" placeholder="Describe what members do together..." class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white outline-none"></textarea>
              </div>
              <button type="submit" class="w-full py-3 rounded-2xl card-gradient text-white text-xs font-black shadow-md">
                🚀 Launch Social Group & Chat Room
              </button>
            </form>
          </div>
        </div>
      `;
    }

    // 3. PUBLIC FORUMS
    if (tab === 'forums') {
      const categories = ['All', 'Academic', 'Wellness & Fitness', 'Campus Life', 'Teaching & Practicum'];
      const filteredPosts = forumCategoryFilter === 'All'
        ? forumPosts
        : forumPosts.filter(p => {
            const catLower = (p.category || '').toLowerCase();
            if (forumCategoryFilter === 'Wellness & Fitness') {
              return catLower.includes('wellness') || catLower.includes('fitness') || catLower.includes('health');
            }
            return catLower.includes(forumCategoryFilter.split(' ')[0].toLowerCase());
          });

      return `
        <div class="space-y-6">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 class="text-lg font-black text-slate-800 dark:text-white">UPSI Public Campus Forum</h3>
                <p class="text-xs text-slate-400 mt-0.5">Discuss study strategies, residential college life, fitness routines, and practicum tips with peers</p>
              </div>
              <button id="btn-open-new-forum" class="px-4 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition self-start sm:self-auto">
                ✍️ Start New Thread
              </button>
            </div>

            <!-- Category Filters -->
            <div class="flex flex-wrap gap-2">
              ${categories.map(cat => `
                <button class="forum-cat-btn px-3.5 py-1.5 rounded-full text-xs font-bold transition ${forumCategoryFilter === cat ? 'bg-red-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}" data-cat="${cat}">
                  ${cat}
                </button>
              `).join('')}
            </div>

            <!-- Forum Threads List -->
            <div class="space-y-4">
              ${filteredPosts.map(post => {
                const isExpanded = expandedForumIds.has(post.id);
                const replies = post.replies || [];
                return `
                  <div class="p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3.5">
                    <div class="flex items-start justify-between gap-3">
                      <div class="flex items-center gap-3">
                        <button class="btn-view-student-trigger w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shadow-sm hover:scale-105 transition" data-student-ref="${escapeHtml(post.authorId || post.authorName)}">
                          ${post.authorAvatar || '🎓'}
                        </button>
                        <div>
                          <div class="flex items-center gap-2 flex-wrap">
                            <button class="btn-view-student-trigger text-xs font-black text-slate-900 dark:text-white hover:text-red-600 hover:underline" data-student-ref="${escapeHtml(post.authorId || post.authorName)}">
                              ${escapeHtml(post.authorName)}
                            </button>
                            <span class="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
                              ${escapeHtml(post.category || 'General')}
                            </span>
                          </div>
                          <p class="text-[10px] text-slate-400 font-semibold">${escapeHtml(post.authorFaculty || 'UPSI')} • ${escapeHtml(post.createdAt || 'Recently')}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 class="text-sm sm:text-base font-black text-slate-900 dark:text-white">${escapeHtml(post.title)}</h4>
                      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">${formatMarkdownLite(post.content)}</p>
                    </div>

                    <div class="flex items-center gap-4 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                      <button class="btn-forum-like text-xs font-black flex items-center gap-1.5 transition ${post.isLiked ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 hover:text-rose-600'}" data-post-id="${post.id}">
                        <span>${post.isLiked ? '❤️' : '🤍'}</span> <span>${post.likes || 0} Likes</span>
                      </button>
                      <button class="btn-forum-toggle-replies text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1.5" data-post-id="${post.id}">
                        <span>💬</span> <span>${replies.length} ${replies.length === 1 ? 'Reply' : 'Replies'} ${isExpanded ? '▲' : '▼'}</span>
                      </button>
                    </div>

                    <!-- Replies Section -->
                    <div class="${isExpanded ? '' : 'hidden'} pt-3 space-y-3 pl-3 sm:pl-6 border-l-2 border-indigo-300 dark:border-indigo-800">
                      ${replies.map(rep => `
                        <div class="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                          <div class="flex items-center justify-between">
                            <button class="btn-view-student-trigger text-xs font-black text-slate-800 dark:text-white hover:text-red-600 hover:underline flex items-center gap-1.5" data-student-ref="${escapeHtml(rep.authorId || rep.authorName)}">
                              <span>${rep.authorAvatar || '🎓'}</span>
                              <span>${escapeHtml(rep.authorName)}</span>
                            </button>
                            <span class="text-[10px] text-slate-400">${escapeHtml(rep.createdAt || '')}</span>
                          </div>
                          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(rep.content)}</p>
                        </div>
                      `).join('')}

                      <form class="form-forum-reply flex gap-2 pt-1" data-post-id="${post.id}">
                        <input type="text" required maxlength="280" placeholder="Write a supportive reply..." class="flex-1 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500" />
                        <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition">Reply</button>
                      </form>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- New Forum Post Modal -->
          <div id="modal-new-forum" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
            <form id="form-new-forum" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scaleUp">
              <div class="flex items-center justify-between">
                <h3 class="text-base font-black text-slate-900 dark:text-white">Publish Public Forum Thread</h3>
                <button type="button" id="btn-close-new-forum" class="text-slate-400 hover:text-slate-600 font-bold">✕</button>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Category</label>
                <select id="forum-post-cat" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none">
                  <option value="Academic">Academic & Exam Prep</option>
                  <option value="Wellness & Fitness">Wellness & Fitness</option>
                  <option value="Campus Life">Campus Life (KSAS & KSAJ)</option>
                  <option value="Teaching & Practicum">Teaching & Practicum</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Thread Title</label>
                <input type="text" id="forum-post-title" required maxlength="100" placeholder="What would you like to ask or share with UPSI peers?" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Discussion Details</label>
                <textarea id="forum-post-content" required rows="4" maxlength="800" placeholder="Write your thoughts, questions, or study tips..." class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white outline-none"></textarea>
              </div>
              <button type="submit" class="w-full py-3 rounded-2xl card-gradient text-white text-xs font-black shadow-md">
                📢 Post to Public Forum (+30 XP)
              </button>
            </form>
          </div>
        </div>
      `;
    }

    // 4. STUDENT BLOGS
    if (tab === 'blogs') {
      return `
        <div class="space-y-6">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 class="text-lg font-black text-slate-800 dark:text-white">UPSI Scholar Blogs & Reflections</h3>
                <p class="text-xs text-slate-400 mt-0.5">Long-form wellness stories, campus fitness guides, and academic reflections written by students</p>
              </div>
              <button id="btn-open-new-blog" class="px-4 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition self-start sm:self-auto">
                📝 Write Blog Article
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              ${blogPosts.map(blog => `
                <article class="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-4 hover:shadow-md transition">
                  <div class="space-y-3">
                    <div class="flex flex-wrap gap-1.5">
                      ${(blog.tags || []).map(tag => `
                        <span class="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">${escapeHtml(tag)}</span>
                      `).join('')}
                    </div>

                    <h4 class="text-base font-black text-slate-900 dark:text-white leading-snug">${escapeHtml(blog.title)}</h4>
                    <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">${escapeHtml(blog.subtitle || blog.content.slice(0, 140))}</p>
                  </div>

                  <div class="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                    <div class="flex items-center justify-between">
                      <button class="btn-view-student-trigger flex items-center gap-2 text-left group" data-student-ref="${escapeHtml(blog.authorId || blog.authorName)}">
                        <span class="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-base">${blog.authorAvatar || '✍️'}</span>
                        <div>
                          <span class="text-xs font-black text-slate-800 dark:text-white group-hover:text-red-600 group-hover:underline block">${escapeHtml(blog.authorName)}</span>
                          <span class="text-[10px] text-slate-400 block">${escapeHtml(blog.readTime || '4 min read')}</span>
                        </div>
                      </button>

                      <button class="btn-blog-like px-2.5 py-1 rounded-xl text-xs font-black ${blog.isLiked ? 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400' : 'bg-white dark:bg-slate-800 text-slate-500'} border border-slate-200 dark:border-slate-700 transition" data-blog-id="${blog.id}">
                        👏 ${blog.likes || 0}
                      </button>
                    </div>

                    <button class="btn-read-blog w-full py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black hover:opacity-90 transition" data-blog-id="${blog.id}">
                      📖 Read Full Article
                    </button>
                  </div>
                </article>
              `).join('')}
            </div>
          </div>

          <!-- Read Full Blog Modal -->
          <div id="modal-read-blog" class="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
            <div id="modal-read-blog-body" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[88vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-scaleUp"></div>
          </div>

          <!-- Write New Blog Modal -->
          <div id="modal-new-blog" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
            <form id="form-new-blog" class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scaleUp">
              <div class="flex items-center justify-between">
                <h3 class="text-base font-black text-slate-900 dark:text-white">Publish Student Blog Article</h3>
                <button type="button" id="btn-close-new-blog" class="text-slate-400 hover:text-slate-600 font-bold">✕</button>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Article Headline</label>
                <input type="text" id="blog-post-title" required maxlength="110" placeholder="e.g., How Morning Runs Around Tasik UPSI Transformed My Focus" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Short Subtitle</label>
                <input type="text" id="blog-post-subtitle" maxlength="140" placeholder="A one-sentence summary of your article..." class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white outline-none" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Tags (comma separated)</label>
                <input type="text" id="blog-post-tags" placeholder="Wellness, Study Tips, Campus Life" class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white outline-none" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1">Article Body</label>
                <textarea id="blog-post-content" required rows="6" maxlength="2500" placeholder="Write your article here (supports **bold** and ### headings)..." class="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white outline-none"></textarea>
              </div>
              <button type="submit" class="w-full py-3 rounded-2xl card-gradient text-white text-xs font-black shadow-md">
                ✨ Publish Blog Article (+40 XP)
              </button>
            </form>
          </div>
        </div>
      `;
    }

    // 5. FRIENDS & DIRECTORY
    if (tab === 'friends') {
      const searchResults = state.searchStudents(friendSearchQuery);
      const myFriends = state.getFriendsList();

      return `
        <div class="space-y-6">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
            <div>
              <h3 class="text-lg font-black text-slate-800 dark:text-white">Find & View Fellow UPSI Scholars</h3>
              <p class="text-xs text-slate-400 mt-0.5">Search by name, username, college, or faculty—click any scholar to view their full profile & composite rank</p>
            </div>

            <div class="relative">
              <input type="text" id="input-search-friends" value="${escapeHtml(friendSearchQuery)}" placeholder="Search student name, username, or faculty (e.g. Farhan, FBK, Siti, Khairul)..."
                class="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition" />
              <span class="absolute left-4 top-3.5 text-slate-400">🔍</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              ${searchResults.map(st => {
                const isFriend = (profile.friends || []).includes(st.id);
                const rInfo = calculateRankInfo(st.level || 1, st.fitnessLevel || 1);
                return `
                  <div class="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-4">
                    <div class="flex items-start gap-3.5">
                      <button class="btn-view-student-trigger w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-3xl flex-shrink-0 hover:scale-105 transition" data-student-ref="${escapeHtml(st.id)}">
                        ${st.avatar}
                      </button>
                      <div class="flex-1 min-w-0">
                        <button class="btn-view-student-trigger text-xs font-black text-slate-900 dark:text-white truncate hover:text-red-600 hover:underline block" data-student-ref="${escapeHtml(st.id)}">
                          ${escapeHtml(st.name)}
                        </button>
                        <p class="text-[10px] text-slate-400 truncate">@${escapeHtml(st.username || 'scholar')} • 📖 Lv.${st.level || 1} • 💪 Fit Lv.${st.fitnessLevel || 1}</p>
                        <span class="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-black ${rInfo.badgeClass}">
                          ${rInfo.icon} ${rInfo.shortTitle}
                        </span>
                      </div>
                    </div>

                    <p class="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      "${escapeHtml(st.bio || 'UPSI Student Scholar')}"
                    </p>

                    <div class="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <button class="btn-view-student-trigger flex-1 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition" data-student-ref="${escapeHtml(st.id)}">
                        👤 View Profile
                      </button>

                      <button class="btn-toggle-friend py-2 px-4 rounded-xl text-xs font-black transition ${
                        isFriend
                          ? 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 hover:bg-red-100'
                          : 'card-gradient text-white shadow-sm'
                      }" data-student-id="${escapeHtml(st.id)}">
                        ${isFriend ? '✓ Friends' : '➕ Add'}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
                <span>🤝</span>
                <span>My Connected Friends (${myFriends.length})</span>
              </h3>
              <span class="text-xs font-bold text-red-600 dark:text-red-400">Click Any Friend to Inspect Profile</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              ${myFriends.map(f => `
                <button class="btn-view-student-trigger p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-red-400 flex items-center justify-between gap-3 text-left transition" data-student-ref="${escapeHtml(f.id)}">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-xl shadow-sm border border-slate-200 dark:border-slate-700 flex-shrink-0">
                      ${f.avatar}
                    </div>
                    <div class="min-w-0">
                      <h4 class="text-xs font-bold text-slate-800 dark:text-white truncate">${escapeHtml(f.name)}</h4>
                      <span class="text-[10px] text-slate-400 block truncate">📖 Lv.${f.level || 1} • 💪 Lv.${f.fitnessLevel || 1}</span>
                    </div>
                  </div>
                  <span class="text-xs font-bold text-red-600 dark:text-red-400 flex-shrink-0">View →</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // 6. ACHIEVEMENTS
    if (tab === 'achievements') {
      const unlockedCount = achievements.filter(a => a.unlocked).length;
      return `
        <div class="space-y-6">
          <div class="bg-gradient-to-r from-amber-500 via-red-600 to-upsi-maroon rounded-3xl p-6 sm:p-8 text-white shadow-md flex justify-between items-center border border-yellow-400/30">
            <div>
              <h3 class="text-xl font-black">Your Trophy & Badge Showcase</h3>
              <p class="text-xs text-rose-100 font-bold mt-1">
                You have unlocked <strong>${unlockedCount} of ${achievements.length}</strong> campus achievements.
              </p>
            </div>
            <div class="text-right">
              <span class="text-3xl font-black">${Math.round((unlockedCount / Math.max(1, achievements.length)) * 100)}%</span>
              <div class="text-[10px] uppercase font-black text-yellow-300">Completed</div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            ${achievements.map(a => `
              <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between relative overflow-hidden ${!a.unlocked ? 'opacity-75' : ''}">
                <div>
                  <div class="flex justify-between items-start mb-3">
                    <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-3xl ${
                      a.badgeType === 'platinum' ? 'bg-purple-100 dark:bg-purple-950/60' :
                      a.badgeType === 'gold' ? 'bg-amber-100 dark:bg-amber-950/60' :
                      a.badgeType === 'silver' ? 'bg-slate-200 dark:bg-slate-800' :
                      'bg-red-100 dark:bg-red-950/60'
                    }">
                      ${a.icon}
                    </div>
                    <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                      a.badgeType === 'platinum' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' :
                      a.badgeType === 'gold' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' :
                      a.badgeType === 'silver' ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300' :
                      'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                    }">
                      ${a.badgeType}
                    </span>
                  </div>
                  <h4 class="font-black text-sm text-slate-800 dark:text-white">${escapeHtml(a.title)}</h4>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${escapeHtml(a.description)}</p>
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  ${a.unlocked ? `
                    <div class="flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <span>✓ Unlocked</span>
                      <span class="text-[10px] text-slate-400 font-normal">${escapeHtml(a.unlockedAt || 'Recently')}</span>
                    </div>
                  ` : `
                    <div>
                      <div class="flex justify-between text-[11px] font-bold text-slate-400 mb-1">
                        <span>Progress</span>
                        <span>${a.progress || 0} / ${a.target}</span>
                      </div>
                      <div class="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div class="bg-gradient-to-r from-yellow-400 to-red-600 h-full rounded-full" style="width: ${Math.min(100, Math.round(((a.progress || 0) / Math.max(1, a.target)) * 100))}%"></div>
                      </div>
                    </div>
                  `}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // 7. TITLES
    if (tab === 'titles') {
      return `
        <div class="space-y-6">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
            <div>
              <h3 class="text-lg font-black text-slate-800 dark:text-white">Unlockable Student Titles</h3>
              <p class="text-xs text-slate-400 mt-0.5">Earn distinguished titles as your Student Level rises and equip them to your profile</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${TITLES_LIST.map(tItem => {
                const isUnlocked = (profile.level || 1) >= tItem.reqLevel;
                const isEquipped = profile.title === tItem.name;
                return `
                  <div class="p-4 rounded-2xl border transition ${
                    isEquipped
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-400 dark:border-red-700 shadow-sm'
                      : isUnlocked
                      ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                      : 'bg-slate-100/50 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800 opacity-60'
                  }">
                    <div class="flex justify-between items-start mb-2">
                      <span class="text-2xl">${tItem.icon}</span>
                      <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${
                        isUnlocked ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-slate-200 text-slate-600'
                      }">
                        ${isUnlocked ? 'Unlocked' : `Requires Lvl ${tItem.reqLevel}`}
                      </span>
                    </div>
                    <h4 class="font-black text-sm text-slate-800 dark:text-white">${escapeHtml(tItem.name)}</h4>
                    <div class="mt-4">
                      ${isEquipped ? `
                        <span class="text-xs font-black text-red-600 dark:text-red-400">✓ Currently Equipped</span>
                      ` : isUnlocked ? `
                        <button class="btn-equip-title text-xs font-black text-red-600 dark:text-red-400 hover:underline" data-title="${escapeHtml(tItem.name)}">
                          Equip Title →
                        </button>
                      ` : `
                        <span class="text-xs text-slate-400 font-bold">Reach Level ${tItem.reqLevel}</span>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  function showFullBlogModal(blogId) {
    const blog = (state.data.blogPosts || []).find(b => b.id === blogId);
    const modal = container.querySelector('#modal-read-blog');
    const body = container.querySelector('#modal-read-blog-body');
    if (!blog || !modal || !body) return;

    body.innerHTML = `
      <div class="flex items-start justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap gap-1.5">
            ${(blog.tags || []).map(tag => `<span class="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">${escapeHtml(tag)}</span>`).join('')}
          </div>
          <h3 class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white pt-1">${escapeHtml(blog.title)}</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 font-semibold">${escapeHtml(blog.subtitle || '')}</p>
        </div>
        <button id="btn-close-read-blog" class="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">✕</button>
      </div>

      <div class="flex items-center justify-between py-3 border-y border-slate-100 dark:border-slate-800">
        <button id="btn-blog-modal-author" class="flex items-center gap-2.5 text-left group">
          <span class="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl">${blog.authorAvatar || '✍️'}</span>
          <div>
            <span class="text-xs font-black text-slate-900 dark:text-white group-hover:text-red-600 group-hover:underline block">${escapeHtml(blog.authorName)}</span>
            <span class="text-[10px] text-slate-400 block">${escapeHtml(blog.authorRole || 'UPSI Scholar')} • ${escapeHtml(blog.date || 'Active')} • ${escapeHtml(blog.readTime || '4 min read')}</span>
          </div>
        </button>
        <span class="text-xs font-black text-rose-600 dark:text-rose-400">👏 ${blog.likes || 0} Applause</span>
      </div>

      <div class="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">
        ${formatMarkdownLite(blog.content)}
      </div>
    `;

    modal.classList.remove('hidden');
    body.querySelector('#btn-close-read-blog')?.addEventListener('click', () => modal.classList.add('hidden'));
    body.querySelector('#btn-blog-modal-author')?.addEventListener('click', () => {
      modal.classList.add('hidden');
      openStudentProfileModal(blog.authorId || blog.authorName, render);
    });
    modal.onclick = (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    };
  }

  function attachGamificationEvents() {
    // Sub-tab switching
    container.querySelectorAll('.gamify-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        activeGamifyTab = e.currentTarget.dataset.tab;
        if (activeGamifyTab !== 'groups') activeGroupChatId = null;
        render();
      });
    });

    // Sync Online Social Hub
    container.querySelector('#btn-sync-online-social')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.textContent = '⏳ Syncing...';
      sound.playClick();
      await state.syncOnlineSocialHub();
      state.publishCurrentProfileOnline();
      render();
    });

    // Universal View Student Profile Triggers (Leaderboard, Friends, Group Chat, Forums, Blogs)
    container.querySelectorAll('.btn-view-student-trigger').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        const ref = el.dataset.studentRef;
        openStudentProfileModal(ref, render);
      });
    });

    // Friend search input
    const inputSearch = container.querySelector('#input-search-friends');
    if (inputSearch) {
      inputSearch.addEventListener('input', (e) => {
        friendSearchQuery = e.target.value;
        render();
        const newInput = container.querySelector('#input-search-friends');
        if (newInput) {
          newInput.focus();
          newInput.setSelectionRange(newInput.value.length, newInput.value.length);
        }
      });
    }

    // Add / Remove friend
    container.querySelectorAll('.btn-toggle-friend').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sId = e.currentTarget.dataset.studentId;
        const isFriend = (state.data.profile.friends || []).includes(sId);
        if (isFriend) {
          state.removeFriend(sId);
        } else {
          state.addFriend(sId);
          state.progressQuest('wq_social_network', 1);
        }
        render();
      });
    });

    // Equip title
    container.querySelectorAll('.btn-equip-title').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playSuccess();
        state.updateProfile({ title: e.currentTarget.dataset.title });
        render();
      });
    });

    // Join / Leave group
    container.querySelectorAll('.btn-toggle-group-join').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        const id = e.currentTarget.dataset.id;
        state.toggleGroupJoin(id);
        state.progressQuest('wq_squad_active', 1);
        render();
      });
    });

    // Open Group Chat Room
    container.querySelectorAll('.btn-open-group-chat').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        const id = e.currentTarget.dataset.id;
        const grp = state.data.groups.find(g => g.id === id);
        if (grp && !grp.joined) {
          state.toggleGroupJoin(id);
          state.progressQuest('wq_squad_active', 1);
        }
        activeGroupChatId = id;
        render();
        const chatBox = container.querySelector('#group-chat-messages-box');
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
      });
    });

    container.querySelector('#btn-back-to-groups')?.addEventListener('click', () => {
      sound.playClick();
      activeGroupChatId = null;
      render();
    });

    // Group Study Session Shortcuts (from Squads & Group Chat)
    container.querySelectorAll('.btn-quick-join-session').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        const sessionId = e.currentTarget.dataset.sessionId;
        if (window.openGroupStudySession) {
          window.openGroupStudySession(sessionId);
        }
      });
    });

    container.querySelectorAll('.btn-group-study-shortcut').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        const sessionId = e.currentTarget.dataset.sessionId;
        if (window.openGroupStudySession) {
          window.openGroupStudySession(sessionId || null);
        }
      });
    });

    container.querySelector('#btn-group-chat-study-sprint')?.addEventListener('click', (e) => {
      sound.playClick();
      const sessionId = e.currentTarget.dataset.sessionId;
      if (window.openGroupStudySession) {
        window.openGroupStudySession(sessionId || null);
      }
    });

    // Group Chat Attachment controls
    container.querySelector('#btn-group-attach-doc')?.addEventListener('click', () => {
      sound.playClick();
      openPickDocumentModal((selectedDoc) => {
        attachedGroupDoc = selectedDoc;
        render();
      });
    });

    container.querySelector('#btn-remove-group-attached-doc')?.addEventListener('click', () => {
      sound.playClick();
      attachedGroupDoc = null;
      render();
    });

    // Send Group Chat Message
    const chatForm = container.querySelector('#form-group-chat-send');
    if (chatForm && activeGroupChatId) {
      const chatBox = container.querySelector('#group-chat-messages-box');
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = container.querySelector('#input-group-chat-msg');
        const txt = input?.value?.trim();
        if (!txt && !attachedGroupDoc) return;
        sound.playClick();
        const targetGroupId = activeGroupChatId;
        const toSendDoc = attachedGroupDoc;
        attachedGroupDoc = null;
        state.sendGroupChatMessage(targetGroupId, txt || `Shared document: ${toSendDoc.name}`, toSendDoc);
        render();
        // Refresh chat box once simulated/online peer reply arrives
        setTimeout(() => {
          if (activeGamifyTab === 'groups' && activeGroupChatId === targetGroupId) {
            render();
          }
        }, 1350);
      });
    }

    // Direct Messages (DMs) Events
    container.querySelectorAll('.btn-select-dm-conv').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        activeDmConversationId = e.currentTarget.dataset.convId;
        attachedDmDoc = null;
        render();
        const dmBox = container.querySelector('#dm-chat-messages-box');
        if (dmBox) dmBox.scrollTop = dmBox.scrollHeight;
      });
    });

    const dmSearchInput = container.querySelector('#input-dm-search');
    if (dmSearchInput) {
      dmSearchInput.addEventListener('input', (e) => {
        dmSearchQuery = e.target.value;
        render();
        const updatedInput = container.querySelector('#input-dm-search');
        if (updatedInput) {
          updatedInput.focus();
          updatedInput.setSelectionRange(updatedInput.value.length, updatedInput.value.length);
        }
      });
    }

    container.querySelector('.btn-dm-view-profile')?.addEventListener('click', (e) => {
      sound.playClick();
      const sId = e.currentTarget.dataset.studentId;
      openStudentProfileModal(sId, render);
    });

    const openDmDocPicker = () => {
      sound.playClick();
      openPickDocumentModal((selectedDoc) => {
        attachedDmDoc = selectedDoc;
        render();
      });
    };

    container.querySelector('.btn-dm-top-share')?.addEventListener('click', openDmDocPicker);
    container.querySelector('#btn-dm-attach-doc')?.addEventListener('click', openDmDocPicker);

    container.querySelector('#btn-remove-attached-dm-doc')?.addEventListener('click', () => {
      sound.playClick();
      attachedDmDoc = null;
      render();
    });

    // Send Direct Message (DM)
    const dmForm = container.querySelector('#form-dm-chat-send');
    if (dmForm && activeDmConversationId) {
      const dmBox = container.querySelector('#dm-chat-messages-box');
      if (dmBox) dmBox.scrollTop = dmBox.scrollHeight;

      dmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = container.querySelector('#input-dm-chat-msg');
        const txt = input?.value?.trim();
        if (!txt && !attachedDmDoc) return;
        sound.playClick();

        const convId = activeDmConversationId;
        const toSendDoc = attachedDmDoc;
        attachedDmDoc = null;

        state.sendDirectMessage(convId, {
          text: txt || `Shared document: ${toSendDoc.name}`,
          sharedDoc: toSendDoc
        });

        render();

        // If chatting with a known mock peer, simulate a realistic friendly response after 1.2s
        const peerId = convId.replace(/^conv_/, '');
        const mockPeer = MOCK_STUDENT_DIRECTORY.find(s => s.id === peerId);
        if (mockPeer) {
          setTimeout(() => {
            if (activeGamifyTab === 'direct_messages' && activeDmConversationId === convId) {
              const replyPool = toSendDoc ? [
                `Terima kasih for sharing ${toSendDoc.name}! Really appreciate it, saving to my library now 🔥`,
                `Got the document! This will help so much with my assignment prep, thanks! 📚`,
                `Alhamdulillah thanks a lot! Let me know if you need any other past year papers from me too! ✨`
              ] : [
                "Waalaikumussalam & hi! Thanks for reaching out. Let's keep our study streak strong! 💪",
                "Got your message! Let's arrange a study session at Tuanku Bainun Library soon.",
                "Awesome! Thanks for checking in. Good luck with your upcoming submissions!"
              ];
              const replyText = replyPool[Math.floor(Math.random() * replyPool.length)];
              state.receivePeerMessage(convId, mockPeer, replyText);
              render();
            }
          }, 1250);
        }
      });
    }

    // Universal Chat Document Actions (Group & DM Chat Bubbles)
    container.querySelectorAll('.btn-chat-preview-doc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        const docId = e.currentTarget.dataset.docId;
        openDocumentPreviewModal(docId);
      });
    });

    container.querySelectorAll('.btn-chat-save-doc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playSuccess();
        try {
          const doc = JSON.parse(e.currentTarget.dataset.docJson);
          state.saveSharedDocToLibrary(doc);
          btn.textContent = '✓ Saved!';
          btn.disabled = true;
          btn.classList.add('opacity-75');
        } catch (err) {
          console.error('Error saving shared doc', err);
        }
      });
    });

    container.querySelectorAll('.btn-chat-download-doc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        try {
          const doc = JSON.parse(e.currentTarget.dataset.docJson);
          downloadFileLocally(doc);
        } catch (err) {
          console.error('Error downloading doc', err);
        }
      });
    });

    // Create Social Group Modal
    const createGroupModal = container.querySelector('#modal-create-group');
    container.querySelector('#btn-open-create-group')?.addEventListener('click', () => {
      sound.playClick();
      createGroupModal?.classList.remove('hidden');
    });
    container.querySelector('#btn-close-create-group')?.addEventListener('click', () => {
      createGroupModal?.classList.add('hidden');
    });
    container.querySelector('#form-create-group')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = container.querySelector('#new-grp-name')?.value?.trim();
      const category = container.querySelector('#new-grp-category')?.value;
      const avatar = container.querySelector('#new-grp-avatar')?.value;
      const description = container.querySelector('#new-grp-desc')?.value?.trim();
      if (!name || !description) return;
      sound.playSuccess();
      const created = state.createSocialGroup({ name, category, avatar, description });
      activeGroupChatId = created.id;
      render();
    });

    // Forum Events
    container.querySelectorAll('.forum-cat-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        forumCategoryFilter = e.currentTarget.dataset.cat;
        render();
      });
    });

    container.querySelectorAll('.btn-forum-like').forEach(btn => {
      btn.addEventListener('click', (e) => {
        state.toggleForumLike(e.currentTarget.dataset.postId);
        render();
      });
    });

    container.querySelectorAll('.btn-forum-toggle-replies').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        const pId = e.currentTarget.dataset.postId;
        if (expandedForumIds.has(pId)) expandedForumIds.delete(pId);
        else expandedForumIds.add(pId);
        render();
      });
    });

    container.querySelectorAll('.form-forum-reply').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const pId = form.dataset.postId;
        const input = form.querySelector('input');
        const val = input?.value?.trim();
        if (!val) return;
        sound.playSuccess();
        expandedForumIds.add(pId);
        state.addForumReply(pId, val);
        render();
      });
    });

    const newForumModal = container.querySelector('#modal-new-forum');
    container.querySelector('#btn-open-new-forum')?.addEventListener('click', () => {
      sound.playClick();
      newForumModal?.classList.remove('hidden');
    });
    container.querySelector('#btn-close-new-forum')?.addEventListener('click', () => {
      newForumModal?.classList.add('hidden');
    });
    container.querySelector('#form-new-forum')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const category = container.querySelector('#forum-post-cat')?.value;
      const title = container.querySelector('#forum-post-title')?.value?.trim();
      const content = container.querySelector('#forum-post-content')?.value?.trim();
      if (!title || !content) return;
      sound.playSuccess();
      state.addForumPost({ category, title, content });
      forumCategoryFilter = 'All';
      render();
    });

    // Blog Events
    container.querySelectorAll('.btn-blog-like').forEach(btn => {
      btn.addEventListener('click', (e) => {
        state.toggleBlogLike(e.currentTarget.dataset.blogId);
        render();
      });
    });

    container.querySelectorAll('.btn-read-blog').forEach(btn => {
      btn.addEventListener('click', (e) => {
        sound.playClick();
        showFullBlogModal(e.currentTarget.dataset.blogId);
      });
    });

    const newBlogModal = container.querySelector('#modal-new-blog');
    container.querySelector('#btn-open-new-blog')?.addEventListener('click', () => {
      sound.playClick();
      newBlogModal?.classList.remove('hidden');
    });
    container.querySelector('#btn-close-new-blog')?.addEventListener('click', () => {
      newBlogModal?.classList.add('hidden');
    });
    container.querySelector('#form-new-blog')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = container.querySelector('#blog-post-title')?.value?.trim();
      const subtitle = container.querySelector('#blog-post-subtitle')?.value?.trim();
      const rawTags = container.querySelector('#blog-post-tags')?.value || '';
      const content = container.querySelector('#blog-post-content')?.value?.trim();
      if (!title || !content) return;
      const tags = rawTags.split(',').map(s => s.trim()).filter(Boolean);
      sound.playSuccess();
      state.addBlogPost({ title, subtitle, tags: tags.length ? tags : ['Campus Life', 'Wellness'], content });
      render();
    });
  }

  render();
}
