/**
 * UPSIConnect+ Custom Checklists & Deadlines Tracker Module
 * Allows students to build custom multi-step checklists for assignments,
 * upcoming submission deadlines, final exam prep, group projects, practicum, and personal goals.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { getLang } from '../data/i18n.js';
import { CHECKLIST_TEMPLATES } from '../data/initialData.js';

let activeCategoryFilter = 'All';
let checklistSearchQuery = '';
let checklistSortBy = 'deadline'; // 'deadline' | 'priority' | 'newest' | 'progress'
let editingChecklistId = null; // null when creating new, or checklist.id when editing

const CATEGORIES = [
  { id: 'Assignment', icon: '📄', labelEn: 'Assignment', labelBm: 'Tugasan', badgeClass: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-900/60' },
  { id: 'Deadline', icon: '⏰', labelEn: 'Deadline', labelBm: 'Tarikh Akhir', badgeClass: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-900/60' },
  { id: 'Exam Prep', icon: '📚', labelEn: 'Exam Prep', labelBm: 'Peperiksaan', badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-900/60' },
  { id: 'Group Project', icon: '👥', labelEn: 'Group Project', labelBm: 'Kerja Kumpulan', badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900/60' },
  { id: 'Practicum', icon: '🎓', labelEn: 'Practicum', labelBm: 'Praktikum / LM', badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60' },
  { id: 'Personal', icon: '🌿', labelEn: 'Personal & Dorm', labelBm: 'Peribadi & Kolej', badgeClass: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-900/60' }
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCategoryMeta(catId) {
  return CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];
}

function getPriorityRank(priority) {
  if (priority === 'high') return 3;
  if (priority === 'medium') return 2;
  return 1;
}

function getDeadlineInfo(dueDate, dueTime = '23:59', isAllDone = false, isBm = false) {
  if (!dueDate) {
    return {
      text: isBm ? '📌 Tiada Tarikh Akhir' : '📌 Flexible / No Deadline',
      className: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
      daysLeft: 9999,
      isUrgent: false
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(dueDay.getTime())) {
    return {
      text: `📅 ${dueDate}`,
      className: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
      daysLeft: 9999,
      isUrgent: false
    };
  }

  const diffDays = Math.round((dueDay.getTime() - today.getTime()) / 86400000);
  const timeSuffix = dueTime ? ` • ${dueTime}` : '';

  if (isAllDone) {
    return {
      text: `✅ ${dueDate}${timeSuffix}`,
      className: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300',
      daysLeft: diffDays,
      isUrgent: false
    };
  }

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      text: isBm ? `🚨 Lewat ${overdueDays} hari (${dueDate})` : `🚨 Overdue by ${overdueDays}d (${dueDate})`,
      className: 'bg-rose-600 text-white font-black animate-pulse',
      daysLeft: diffDays,
      isUrgent: true
    };
  }
  if (diffDays === 0) {
    return {
      text: isBm ? `🔥 Hantar Hari Ini${timeSuffix}` : `🔥 Due Today${timeSuffix}`,
      className: 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-800',
      daysLeft: 0,
      isUrgent: true
    };
  }
  if (diffDays === 1) {
    return {
      text: isBm ? `⏳ Esok${timeSuffix}` : `⏳ Due Tomorrow${timeSuffix}`,
      className: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
      daysLeft: 1,
      isUrgent: true
    };
  }
  if (diffDays <= 3) {
    return {
      text: isBm ? `⚡ ${diffDays} hari lagi (${dueDate})` : `⚡ Due in ${diffDays}d (${dueDate})`,
      className: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
      daysLeft: diffDays,
      isUrgent: true
    };
  }

  return {
    text: isBm ? `📅 ${diffDays} hari lagi (${dueDate})` : `📅 In ${diffDays}d (${dueDate})`,
    className: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    daysLeft: diffDays,
    isUrgent: false
  };
}

export function renderChecklists(container) {
  const isBm = getLang() === 'ms';
  const checklists = state.ensureChecklists ? state.ensureChecklists() : (state.data?.checklists || []);

  // Calculate Summary KPIs
  const totalChecklists = checklists.length;
  let totalItems = 0;
  let completedItems = 0;
  let fullyCompletedLists = 0;
  let urgentDeadlinesCount = 0;

  checklists.forEach(cl => {
    const items = Array.isArray(cl.items) ? cl.items : [];
    const done = items.filter(i => i.completed).length;
    totalItems += items.length;
    completedItems += done;
    const isAllDone = items.length > 0 && done === items.length;
    if (isAllDone) fullyCompletedLists += 1;
    const dl = getDeadlineInfo(cl.dueDate, cl.dueTime, isAllDone, isBm);
    if (dl.isUrgent) urgentDeadlinesCount += 1;
  });

  const overallPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Filter & Sort Checklists
  const q = checklistSearchQuery.trim().toLowerCase();
  const filteredChecklists = checklists
    .filter(cl => {
      if (activeCategoryFilter !== 'All' && cl.category !== activeCategoryFilter) return false;
      if (!q) return true;
      const inTitle = String(cl.title || '').toLowerCase().includes(q);
      const inCode = String(cl.courseCode || '').toLowerCase().includes(q);
      const inNotes = String(cl.notes || '').toLowerCase().includes(q);
      const inItems = (cl.items || []).some(it => String(it.text || '').toLowerCase().includes(q));
      return inTitle || inCode || inNotes || inItems;
    })
    .sort((a, b) => {
      const aItems = a.items || [];
      const bItems = b.items || [];
      const aPct = aItems.length > 0 ? aItems.filter(i => i.completed).length / aItems.length : 0;
      const bPct = bItems.length > 0 ? bItems.filter(i => i.completed).length / bItems.length : 0;

      if (checklistSortBy === 'priority') {
        return getPriorityRank(b.priority) - getPriorityRank(a.priority);
      }
      if (checklistSortBy === 'progress') {
        return bPct - aPct;
      }
      if (checklistSortBy === 'newest') {
        return String(b.id).localeCompare(String(a.id));
      }
      // Default: soonest deadline first (unfinished before 100% done)
      const aDone = aItems.length > 0 && aPct === 1 ? 1 : 0;
      const bDone = bItems.length > 0 && bPct === 1 ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      const aDl = getDeadlineInfo(a.dueDate, a.dueTime, Boolean(aDone), isBm).daysLeft;
      const bDl = getDeadlineInfo(b.dueDate, b.dueTime, Boolean(bDone), isBm).daysLeft;
      return aDl - bDl;
    });

  container.innerHTML = `
    <div class="space-y-6 sm:space-y-8 animate-scaleUp">

      <!-- Top Header Banner -->
      <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div class="space-y-2 max-w-2xl">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              ☑️ ${isBm ? 'Pengurus Tugasan & Tarikh Akhir Tersuai' : 'Custom Assignment & Deadline Organizer'}
            </span>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-yellow-200 text-[10px] font-black">
              ⚡ +10 XP / ${isBm ? 'Langkah' : 'Step'} • +30 XP & +15 🪙 / ${isBm ? 'Senarai Penuh' : 'Full List'}
            </span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-black tracking-tight">
            ${isBm ? 'Senarai Semak Tugasan & Tarikh Akhir' : 'Custom Checklists & Deadlines'}
          </h2>
          <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
            ${isBm
              ? 'Bina senarai semak langkah demi langkah untuk kerja kursus, penghantaran MyGuru, ulang kaji peperiksaan, projek kumpulan, dan urusan harian anda.'
              : 'Build custom step-by-step checklists for your assignments, MyGuru submissions, exam prep, group projects, and personal campus deadlines.'}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          <button
            type="button"
            id="btn-open-new-checklist"
            class="px-5 py-3 rounded-2xl bg-white text-red-700 hover:bg-yellow-50 font-black text-xs sm:text-sm shadow-lg transition flex items-center gap-2"
          >
            <span>➕</span>
            <span>${isBm ? 'Bina Senarai Semak' : 'New Custom Checklist'}</span>
          </button>
          <button
            type="button"
            onclick="window.navigateToTab('eisenhower')"
            class="px-4 py-3 rounded-2xl bg-black/30 hover:bg-black/45 border border-white/25 text-white font-bold text-xs transition flex items-center gap-1.5"
          >
            <span>⚡</span>
            <span>${isBm ? 'Matriks Eisenhower' : 'Eisenhower Matrix'}</span>
          </button>
        </div>
      </div>

      <!-- 4 Live Summary KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-black uppercase tracking-wider text-slate-400">${isBm ? 'Jumlah Senarai' : 'Total Checklists'}</span>
            <span class="text-xl">📋</span>
          </div>
          <div class="text-2xl font-black text-slate-900 dark:text-white mt-1">${totalChecklists}</div>
          <p class="text-[11px] text-slate-400 font-semibold mt-0.5">${isBm ? 'Tersimpan secara peribadi' : 'Custom lists active'}</p>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-black uppercase tracking-wider text-slate-400">${isBm ? 'Langkah Selesai' : 'Steps Checked'}</span>
            <span class="text-xl">☑️</span>
          </div>
          <div class="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">${completedItems} <span class="text-sm text-slate-400 font-bold">/ ${totalItems}</span></div>
          <p class="text-[11px] text-slate-400 font-semibold mt-0.5">${overallPct}% ${isBm ? 'keseluruhan siap' : 'overall completion'}</p>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-black uppercase tracking-wider text-slate-400">${isBm ? 'Tarikh Akhir Terdekat' : 'Urgent Deadlines'}</span>
            <span class="text-xl">⏰</span>
          </div>
          <div class="text-2xl font-black ${urgentDeadlinesCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'} mt-1">${urgentDeadlinesCount}</div>
          <p class="text-[11px] text-slate-400 font-semibold mt-0.5">${isBm ? 'Dalam masa ≤ 72 jam / lewat' : 'Due within 72h or overdue'}</p>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-black uppercase tracking-wider text-slate-400">${isBm ? '100% Selesai' : '100% Completed'}</span>
            <span class="text-xl">🏆</span>
          </div>
          <div class="text-2xl font-black text-amber-500 mt-1">${fullyCompletedLists}</div>
          <p class="text-[11px] text-slate-400 font-semibold mt-0.5">${isBm ? 'Senarai siap sepenuhnya' : 'Checklists finished'}</p>
        </div>
      </div>

      <!-- 1-Click Starter Templates Bar -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 class="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <span>✨</span>
            <span>${isBm ? 'Templat Pantas 1-Klik (Boleh Diubah Suai)' : '1-Click Starter Templates (Fully Customizable)'}</span>
          </h3>
          <p class="text-[11px] text-slate-400 mt-0.5">
            ${isBm ? 'Klik mana-mana templat untuk membuka pembina dengan langkah siap sedia, atau bina daripada kosong.' : 'Start from a pre-structured academic template or build a completely custom checklist from scratch.'}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          ${CHECKLIST_TEMPLATES.map(tpl => `
            <button
              type="button"
              class="btn-use-checklist-template px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-950/40 border border-slate-200 dark:border-slate-700 hover:border-red-300 text-xs font-black text-slate-700 dark:text-slate-200 hover:text-red-600 dark:hover:text-red-300 transition shadow-sm"
              data-tpl-id="${escapeHtml(tpl.id)}"
            >
              ${escapeHtml(tpl.label)}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Category Filter Pills, Search & Sort Controls -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            class="checklist-cat-btn px-3.5 py-2 rounded-2xl text-xs font-black transition ${
              activeCategoryFilter === 'All'
                ? 'card-gradient text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-red-300'
            }"
            data-cat="All"
          >
            ${isBm ? 'Semua' : 'All'} (${checklists.length})
          </button>
          ${CATEGORIES.map(cat => {
            const count = checklists.filter(c => c.category === cat.id).length;
            return `
              <button
                type="button"
                class="checklist-cat-btn px-3.5 py-2 rounded-2xl text-xs font-black transition flex items-center gap-1.5 ${
                  activeCategoryFilter === cat.id
                    ? 'card-gradient text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-red-300'
                }"
                data-cat="${escapeHtml(cat.id)}"
              >
                <span>${cat.icon}</span>
                <span>${isBm ? cat.labelBm : cat.labelEn}</span>
                ${count > 0 ? `<span class="opacity-75">(${count})</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            id="checklist-search-input"
            value="${escapeHtml(checklistSearchQuery)}"
            placeholder="${isBm ? '🔍 Cari tugasan, kod kursus, langkah...' : '🔍 Search checklists, course code, steps...'}"
            class="px-3.5 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-red-500 min-w-[230px]"
          />
          <select
            id="checklist-sort-select"
            class="px-3.5 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none focus:border-red-500"
          >
            <option value="deadline" ${checklistSortBy === 'deadline' ? 'selected' : ''}>${isBm ? 'Susun: Tarikh Akhir Terdekat' : 'Sort: Soonest Deadline'}</option>
            <option value="priority" ${checklistSortBy === 'priority' ? 'selected' : ''}>${isBm ? 'Susun: Keutamaan Tertinggi' : 'Sort: Highest Priority'}</option>
            <option value="progress" ${checklistSortBy === 'progress' ? 'selected' : ''}>${isBm ? 'Susun: Peratus Siap' : 'Sort: Completion %'}</option>
            <option value="newest" ${checklistSortBy === 'newest' ? 'selected' : ''}>${isBm ? 'Susun: Paling Baharu' : 'Sort: Newest Created'}</option>
          </select>
        </div>
      </div>

      <!-- Checklists Cards Grid -->
      ${filteredChecklists.length > 0 ? `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          ${filteredChecklists.map(cl => renderChecklistCard(cl, isBm)).join('')}
        </div>
      ` : `
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-10 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 space-y-4">
          <div class="w-16 h-16 rounded-3xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center text-3xl mx-auto">
            ☑️
          </div>
          <div class="space-y-1 max-w-md mx-auto">
            <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              ${checklists.length === 0
                ? (isBm ? 'Belum Ada Senarai Semak Tersuai' : 'No Custom Checklists Yet')
                : (isBm ? 'Tiada Senarai Semak Sepadan' : 'No Matching Checklists Found')}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              ${checklists.length === 0
                ? (isBm
                  ? 'Buat senarai semak pertama anda untuk memecahkan tugasan kursus, tarikh akhir MyGuru, atau ulang kaji peperiksaan kepada langkah mudah!'
                  : 'Create your first custom checklist to break down course assignments, MyGuru deadlines, or exam prep into clear checkable steps!')
                : (isBm
                  ? 'Cuba tukar penapis kategori atau kata kunci carian di atas.'
                  : 'Try clearing your category filter or search query above.')}
            </p>
          </div>
          <div class="flex flex-wrap justify-center gap-2.5 pt-1">
            <button
              type="button"
              id="btn-empty-new-checklist"
              class="px-5 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md transition"
            >
              ➕ ${isBm ? 'Bina Senarai Semak Baharu' : 'Create Custom Checklist'}
            </button>
          </div>
        </div>
      `}

      <!-- Create / Edit Custom Checklist Modal -->
      <div id="checklist-builder-modal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl">☑️</span>
              <div>
                <h3 id="checklist-modal-title" class="text-lg font-black text-slate-900 dark:text-white">
                  ${isBm ? 'Bina Senarai Semak Tersuai' : 'Create Custom Checklist'}
                </h3>
                <p class="text-[11px] text-slate-400">
                  ${isBm ? 'Sesuai untuk kerja kursus, tarikh akhir, pembentangan & peperiksaan' : 'For assignments, deadlines, exam revision, or personal goals'}
                </p>
              </div>
            </div>
            <button type="button" id="btn-close-checklist-modal" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center font-bold">✕</button>
          </div>

          <form id="form-save-checklist" class="space-y-4">
            <div>
              <label for="chk-input-title" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                ${isBm ? 'Tajuk Senarai Semak *' : 'Checklist Title *'}
              </label>
              <input
                type="text"
                id="chk-input-title"
                required
                placeholder="${isBm ? 'cth: Tugasan Esei Akhir BBI3013 & Penghantaran MyGuru' : 'e.g., BBI3013 Final Essay & Turnitin Submission'}"
                class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-red-500"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="chk-input-category" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                  ${isBm ? 'Kategori' : 'Category'}
                </label>
                <select
                  id="chk-input-category"
                  class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-red-500"
                >
                  ${CATEGORIES.map(c => `
                    <option value="${escapeHtml(c.id)}">${c.icon} ${isBm ? c.labelBm : c.labelEn}</option>
                  `).join('')}
                </select>
              </div>

              <div>
                <label for="chk-input-course" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                  ${isBm ? 'Kod Kursus / Subjek (Pilihan)' : 'Course Code / Subject (Optional)'}
                </label>
                <input
                  type="text"
                  id="chk-input-course"
                  placeholder="${isBm ? 'cth: BBI3013 / KPS3014' : 'e.g., BBI3013 / KPS3014'}"
                  class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label for="chk-input-due-date" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                  ${isBm ? 'Tarikh Akhir' : 'Deadline Date'}
                </label>
                <input
                  type="date"
                  id="chk-input-due-date"
                  class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label for="chk-input-due-time" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                  ${isBm ? 'Masa Akhir' : 'Due Time'}
                </label>
                <input
                  type="time"
                  id="chk-input-due-time"
                  value="23:59"
                  class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label for="chk-input-priority" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                  ${isBm ? 'Keutamaan' : 'Priority'}
                </label>
                <select
                  id="chk-input-priority"
                  class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-red-500"
                >
                  <option value="high">🔥 ${isBm ? 'Tinggi (Segera)' : 'High Priority'}</option>
                  <option value="medium" selected>⚡ ${isBm ? 'Sederhana' : 'Medium Priority'}</option>
                  <option value="low">🌿 ${isBm ? 'Rendah / Fleksibel' : 'Low Priority'}</option>
                </select>
              </div>
            </div>

            <div>
              <label for="chk-input-notes" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                ${isBm ? 'Nota / Peringatan Penghantaran (Pilihan)' : 'Submission Notes / Instructions (Optional)'}
              </label>
              <input
                type="text"
                id="chk-input-notes"
                placeholder="${isBm ? 'cth: Muat naik PDF ke MyGuru (<15% Turnitin)' : 'e.g., Submit PDF via MyGuru (<15% Turnitin similarity)'}"
                class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white outline-none focus:border-red-500"
              />
            </div>

            <div id="chk-initial-items-wrapper">
              <label for="chk-input-items" class="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                ${isBm ? 'Langkah Senarai Semak (Satu langkah setiap baris — boleh ditambah lagi kemudian)' : 'Checklist Steps (One item per line — you can also add more anytime)'}
              </label>
              <textarea
                id="chk-input-items"
                rows="5"
                placeholder="${isBm
                  ? 'Semak rubrik pemarkahan tugasan\nCari 5 artikel jurnal di Perpustakaan Tuanku Bainun\nTulis draf penuh & format rujukan APA 7\nMuat naik fail PDF ke MyGuru'
                  : 'Read assignment rubric & grading criteria\nCollect 5 journal references\nWrite full draft & format APA 7th citations\nUpload final PDF to MyGuru'}"
                class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white outline-none focus:border-red-500 leading-relaxed"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                id="btn-cancel-checklist-modal"
                class="px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition"
              >
                ${isBm ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                id="btn-submit-checklist-modal"
                class="px-6 py-2.5 rounded-2xl card-gradient text-white text-xs font-black shadow-md transition"
              >
                💾 ${isBm ? 'Simpan Senarai Semak' : 'Save Checklist'}
              </button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;

  attachChecklistEvents(container, isBm);
}

function renderChecklistCard(cl, isBm) {
  const catMeta = getCategoryMeta(cl.category);
  const items = Array.isArray(cl.items) ? cl.items : [];
  const doneCount = items.filter(i => i.completed).length;
  const totalCount = items.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const isAllDone = totalCount > 0 && doneCount === totalCount;
  const dlInfo = getDeadlineInfo(cl.dueDate, cl.dueTime, isAllDone, isBm);

  const priorityBadge = cl.priority === 'high'
    ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300">🔥 ${isBm ? 'Tinggi' : 'High'}</span>`
    : cl.priority === 'low'
      ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">🌿 ${isBm ? 'Rendah' : 'Low'}</span>`
      : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">⚡ ${isBm ? 'Sederhana' : 'Medium'}</span>`;

  return `
    <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border-2 transition shadow-sm flex flex-col justify-between gap-4 ${
      isAllDone
        ? 'border-emerald-400/70 dark:border-emerald-600/60'
        : dlInfo.isUrgent
          ? 'border-rose-300 dark:border-rose-800/80'
          : 'border-slate-200 dark:border-slate-800'
    }">

      <!-- Card Header -->
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black border ${catMeta.badgeClass}">
              ${catMeta.icon} ${escapeHtml(isBm ? catMeta.labelBm : catMeta.labelEn)}
            </span>
            ${cl.courseCode ? `
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-900 text-white dark:bg-slate-700 dark:text-yellow-300">
                ${escapeHtml(cl.courseCode)}
              </span>
            ` : ''}
            ${priorityBadge}
          </div>

          <span class="px-2.5 py-1 rounded-xl text-[10px] font-bold ${dlInfo.className}">
            ${escapeHtml(dlInfo.text)}
          </span>
        </div>

        <div>
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
              ${escapeHtml(cl.title)}
            </h3>
            ${isAllDone ? `
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black whitespace-nowrap flex-shrink-0">
                🎉 100% ${isBm ? 'Siap' : 'Done'}
              </span>
            ` : ''}
          </div>
          ${cl.notes ? `
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              💡 ${escapeHtml(cl.notes)}
            </p>
          ` : ''}
        </div>

        <!-- Progress Bar -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-[11px] font-black">
            <span class="${isAllDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'}">
              ${doneCount} / ${totalCount} ${isBm ? 'langkah selesai' : 'steps completed'}
            </span>
            <span class="${isAllDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">${pct}%</span>
          </div>
          <div class="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-500 ${
                isAllDone ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : 'bg-gradient-to-r from-amber-400 via-red-500 to-rose-600'
              }"
              style="width: ${pct}%"
            ></div>
          </div>
        </div>

        <!-- Checklist Items List -->
        <div class="space-y-2 pt-1 max-h-72 overflow-y-auto pr-0.5">
          ${items.length > 0 ? items.map(item => `
            <div class="group flex items-start justify-between gap-2.5 p-2.5 rounded-2xl border transition ${
              item.completed
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60 hover:border-red-300'
            }">
              <label class="flex items-start gap-2.5 flex-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  class="chk-item-checkbox mt-0.5 w-4 h-4 rounded accent-emerald-600 cursor-pointer flex-shrink-0"
                  data-checklist-id="${escapeHtml(cl.id)}"
                  data-item-id="${escapeHtml(item.id)}"
                  ${item.completed ? 'checked' : ''}
                />
                <span class="text-xs font-bold leading-snug ${
                  item.completed
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : 'text-slate-800 dark:text-slate-100'
                }">
                  ${escapeHtml(item.text)}
                </span>
              </label>
              <div class="flex items-center gap-1.5 flex-shrink-0">
                ${!item.completed && !item.rewarded ? `
                  <span class="text-[9px] font-black text-amber-500 bg-amber-50 dark:bg-amber-950/50 px-1.5 py-0.5 rounded">+10 XP</span>
                ` : ''}
                <button
                  type="button"
                  class="btn-delete-chk-item text-slate-400 hover:text-rose-600 text-xs font-bold px-1 opacity-75 group-hover:opacity-100 transition"
                  data-checklist-id="${escapeHtml(cl.id)}"
                  data-item-id="${escapeHtml(item.id)}"
                  title="${isBm ? 'Padam langkah' : 'Delete step'}"
                >
                  ✕
                </button>
              </div>
            </div>
          `).join('') : `
            <div class="p-3.5 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-400">
              ${isBm ? 'Tiada langkah lagi. Tambah langkah pertama di bawah!' : 'No steps added yet. Type your first checklist item below!'}
            </div>
          `}
        </div>
      </div>

      <!-- Inline Add Step Input + Footer Actions -->
      <div class="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <form class="form-inline-add-chk-item flex gap-2" data-checklist-id="${escapeHtml(cl.id)}">
          <input
            type="text"
            required
            placeholder="${isBm ? '+ Tambah langkah semakan baharu...' : '+ Add a custom step or requirement...'}"
            class="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-red-500"
          />
          <button
            type="submit"
            class="px-3.5 py-2 rounded-xl card-gradient text-white text-xs font-black shadow-sm hover:opacity-95 transition whitespace-nowrap"
          >
            + ${isBm ? 'Tambah' : 'Add'}
          </button>
        </form>

        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="btn-edit-checklist px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
              data-checklist-id="${escapeHtml(cl.id)}"
            >
              ✏️ ${isBm ? 'Sunting' : 'Edit'}
            </button>
            <button
              type="button"
              class="btn-duplicate-checklist px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
              data-checklist-id="${escapeHtml(cl.id)}"
            >
              📋 ${isBm ? 'Salin' : 'Duplicate'}
            </button>
            ${doneCount > 0 ? `
              <button
                type="button"
                class="btn-clear-done-chk px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 transition"
                data-checklist-id="${escapeHtml(cl.id)}"
              >
                🧹 ${isBm ? 'Buang Selesai' : 'Clear Checked'}
              </button>
            ` : ''}
          </div>

          <button
            type="button"
            class="btn-delete-checklist px-2.5 py-1 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
            data-checklist-id="${escapeHtml(cl.id)}"
          >
            🗑️ ${isBm ? 'Padam' : 'Delete'}
          </button>
        </div>
      </div>

    </div>
  `;
}

function attachChecklistEvents(container, isBm) {
  const modal = container.querySelector('#checklist-builder-modal');
  const modalTitle = container.querySelector('#checklist-modal-title');
  const formSave = container.querySelector('#form-save-checklist');
  const itemsWrapper = container.querySelector('#chk-initial-items-wrapper');

  const openModal = ({ mode = 'create', preset = null } = {}) => {
    if (!modal) return;
    sound.playClick();

    const titleEl = container.querySelector('#chk-input-title');
    const catEl = container.querySelector('#chk-input-category');
    const courseEl = container.querySelector('#chk-input-course');
    const dueEl = container.querySelector('#chk-input-due-date');
    const timeEl = container.querySelector('#chk-input-due-time');
    const prioEl = container.querySelector('#chk-input-priority');
    const notesEl = container.querySelector('#chk-input-notes');
    const itemsEl = container.querySelector('#chk-input-items');

    if (mode === 'edit' && preset) {
      editingChecklistId = preset.id;
      if (modalTitle) modalTitle.textContent = isBm ? 'Sunting Senarai Semak' : 'Edit Checklist Details';
      if (titleEl) titleEl.value = preset.title || '';
      if (catEl) catEl.value = preset.category || 'Assignment';
      if (courseEl) courseEl.value = preset.courseCode || '';
      if (dueEl) dueEl.value = preset.dueDate || '';
      if (timeEl) timeEl.value = preset.dueTime || '23:59';
      if (prioEl) prioEl.value = preset.priority || 'medium';
      if (notesEl) notesEl.value = preset.notes || '';
      if (itemsWrapper) itemsWrapper.classList.add('hidden');
    } else {
      editingChecklistId = null;
      if (modalTitle) modalTitle.textContent = isBm ? 'Bina Senarai Semak Tersuai' : 'Create Custom Checklist';
      const defaultDue = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
      if (titleEl) titleEl.value = preset?.title || '';
      if (catEl) catEl.value = preset?.category || (activeCategoryFilter !== 'All' ? activeCategoryFilter : 'Assignment');
      if (courseEl) courseEl.value = preset?.courseCode || '';
      if (dueEl) dueEl.value = preset?.dueDate || defaultDue;
      if (timeEl) timeEl.value = preset?.dueTime || '23:59';
      if (prioEl) prioEl.value = preset?.priority || 'medium';
      if (notesEl) notesEl.value = preset?.notes || '';
      if (itemsEl) itemsEl.value = Array.isArray(preset?.items) ? preset.items.join('\n') : '';
      if (itemsWrapper) itemsWrapper.classList.remove('hidden');
    }

    modal.classList.remove('hidden');
    setTimeout(() => titleEl?.focus(), 40);
  };

  const closeModal = () => {
    modal?.classList.add('hidden');
    editingChecklistId = null;
  };

  container.querySelector('#btn-open-new-checklist')?.addEventListener('click', () => openModal({ mode: 'create' }));
  container.querySelector('#btn-empty-new-checklist')?.addEventListener('click', () => openModal({ mode: 'create' }));
  container.querySelector('#btn-close-checklist-modal')?.addEventListener('click', closeModal);
  container.querySelector('#btn-cancel-checklist-modal')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // 1-Click Starter Templates
  container.querySelectorAll('.btn-use-checklist-template').forEach(btn => {
    btn.addEventListener('click', () => {
      const tpl = CHECKLIST_TEMPLATES.find(t => t.id === btn.dataset.tplId);
      if (tpl) {
        openModal({ mode: 'create', preset: tpl });
      }
    });
  });

  // Save / Update Checklist Form
  formSave?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#chk-input-title')?.value?.trim();
    const category = container.querySelector('#chk-input-category')?.value || 'Assignment';
    const courseCode = container.querySelector('#chk-input-course')?.value?.trim() || '';
    const dueDate = container.querySelector('#chk-input-due-date')?.value || '';
    const dueTime = container.querySelector('#chk-input-due-time')?.value || '23:59';
    const priority = container.querySelector('#chk-input-priority')?.value || 'medium';
    const notes = container.querySelector('#chk-input-notes')?.value?.trim() || '';
    const rawItems = container.querySelector('#chk-input-items')?.value || '';

    if (!title) return;

    if (editingChecklistId) {
      state.updateChecklist(editingChecklistId, {
        title,
        category,
        courseCode,
        dueDate,
        dueTime,
        priority,
        notes
      });
    } else {
      const initialItems = rawItems
        .split('\n')
        .map(line => line.replace(/^[-*•\d.)\s]+/, '').trim())
        .filter(Boolean);

      state.addChecklist({
        title,
        category,
        courseCode,
        dueDate,
        dueTime,
        priority,
        notes,
        initialItems
      });
    }

    sound.playSuccess();
    closeModal();
    renderChecklists(container);
  });

  // Category Filter Pills
  container.querySelectorAll('.checklist-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.playClick();
      activeCategoryFilter = btn.dataset.cat || 'All';
      renderChecklists(container);
    });
  });

  // Search Input
  const searchInput = container.querySelector('#checklist-search-input');
  searchInput?.addEventListener('input', (e) => {
    checklistSearchQuery = e.target.value;
    renderChecklists(container);
    const refreshed = container.querySelector('#checklist-search-input');
    if (refreshed) {
      refreshed.focus();
      refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
    }
  });

  // Sort Select
  container.querySelector('#checklist-sort-select')?.addEventListener('change', (e) => {
    sound.playClick();
    checklistSortBy = e.target.value;
    renderChecklists(container);
  });

  // Toggle Checklist Item
  container.querySelectorAll('.chk-item-checkbox').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const checklistId = e.currentTarget.dataset.checklistId;
      const itemId = e.currentTarget.dataset.itemId;
      state.toggleChecklistItem(checklistId, itemId);
      renderChecklists(container);
    });
  });

  // Delete Single Checklist Item
  container.querySelectorAll('.btn-delete-chk-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      const checklistId = btn.dataset.checklistId;
      const itemId = btn.dataset.itemId;
      state.deleteChecklistItem(checklistId, itemId);
      renderChecklists(container);
    });
  });

  // Inline Add Item Form on Each Card
  container.querySelectorAll('.form-inline-add-chk-item').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const checklistId = form.dataset.checklistId;
      const input = form.querySelector('input');
      const text = input?.value?.trim();
      if (!checklistId || !text) return;
      sound.playClick();
      state.addChecklistItem(checklistId, text);
      renderChecklists(container);
    });
  });

  // Edit Checklist Details
  container.querySelectorAll('.btn-edit-checklist').forEach(btn => {
    btn.addEventListener('click', () => {
      const checklistId = btn.dataset.checklistId;
      const cl = (state.data?.checklists || []).find(c => c.id === checklistId);
      if (cl) openModal({ mode: 'edit', preset: cl });
    });
  });

  // Duplicate Checklist
  container.querySelectorAll('.btn-duplicate-checklist').forEach(btn => {
    btn.addEventListener('click', () => {
      const checklistId = btn.dataset.checklistId;
      state.duplicateChecklist(checklistId);
      renderChecklists(container);
    });
  });

  // Clear Completed Items
  container.querySelectorAll('.btn-clear-done-chk').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.playClick();
      const checklistId = btn.dataset.checklistId;
      state.clearCompletedChecklistItems(checklistId);
      renderChecklists(container);
    });
  });

  // Delete Entire Checklist
  container.querySelectorAll('.btn-delete-checklist').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.playClick();
      const checklistId = btn.dataset.checklistId;
      state.deleteChecklist(checklistId);
      renderChecklists(container);
    });
  });
}
