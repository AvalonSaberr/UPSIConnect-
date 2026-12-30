/**
 * UPSIConnect+ Student Digital Library & Local Document Vault Module
 * A complete local substitute for File Explorer where students can:
 * - Store, organize, categorize, preview, edit, download, and search study materials locally
 * - Organize files into custom course folders & collections
 * - Upload local files (PDFs, Word docs, PowerPoint slides, Excel sheets, images, audio, notes)
 * - Create rich study notes & documents directly in-app
 * - 1-Click Share documents to peers via Direct Messages (DMs) or Social Group Chats
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t, getLang } from '../data/i18n.js';
import { MOCK_STUDENT_DIRECTORY } from '../data/initialData.js';

// Module-level UI State
let currentFolderId = 'root'; // 'root' or folder ID
let librarySearchQuery = '';
let selectedCategory = 'all'; // 'all', 'document', 'slide', 'sheet', 'note', 'image', 'starred'
let selectedCourseFilter = 'all'; // 'all' or course code (e.g. 'KPD3016')
let librarySortBy = 'date-desc'; // 'name-asc', 'name-desc', 'date-desc', 'date-asc', 'size-desc'
let libraryViewMode = 'grid'; // 'grid' | 'table'

// Helper to escape HTML safely
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Category Configuration & Icons
const CATEGORY_META = {
  document: { label: 'Document / PDF', labelBm: 'Dokumen / PDF', icon: '📄', color: 'from-rose-500 to-red-600', badgeClass: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-800' },
  slide: { label: 'Lecture Slides', labelBm: 'Slaid Kuliah', icon: '📊', color: 'from-amber-500 to-orange-600', badgeClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800' },
  sheet: { label: 'Spreadsheet', labelBm: 'Helaian Kerja', icon: '📈', color: 'from-emerald-500 to-teal-600', badgeClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' },
  note: { label: 'Study Note', labelBm: 'Nota Kajian', icon: '📝', color: 'from-purple-500 to-indigo-600', badgeClass: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-800' },
  image: { label: 'Image / Diagram', labelBm: 'Imej / Rajah', icon: '🖼️', color: 'from-cyan-500 to-blue-600', badgeClass: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800' },
  audio: { label: 'Audio / Lecture', labelBm: 'Audio / Kuliah', icon: '🎵', color: 'from-pink-500 to-rose-600', badgeClass: 'bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400 border border-pink-200 dark:border-pink-800' },
  code: { label: 'Source Code / Data', labelBm: 'Kod / Data', icon: '💻', color: 'from-slate-700 to-slate-900', badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700' },
  other: { label: 'Other File', labelBm: 'Fail Lain', icon: '📦', color: 'from-slate-500 to-slate-700', badgeClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800/40 dark:text-slate-400 border border-slate-200 dark:border-slate-800' }
};

// Detect category from file extension or mime type
function detectCategoryFromFilename(filename, mimeType = '') {
  const ext = (filename.split('.').pop() || '').toLowerCase();
  if (['pdf', 'doc', 'docx', 'odt', 'rtf'].includes(ext)) return 'document';
  if (['ppt', 'pptx', 'key', 'odp'].includes(ext)) return 'slide';
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return 'sheet';
  if (['txt', 'md', 'markdown'].includes(ext)) return 'note';
  if (['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'].includes(ext)) return 'image';
  if (['mp3', 'm4a', 'wav', 'ogg'].includes(ext)) return 'audio';
  if (['js', 'html', 'css', 'py', 'java', 'cpp', 'json', 'sql'].includes(ext)) return 'code';
  if (mimeType.includes('pdf')) return 'document';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'slide';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'sheet';
  if (mimeType.includes('image/')) return 'image';
  if (mimeType.includes('audio/')) return 'audio';
  return 'other';
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function renderLibrary(container) {
  const isBm = getLang() === 'ms';
  state.ensureLibrary();

  const allFolders = state.data?.libraryFolders || [];
  const allFiles = state.data?.libraryFiles || [];

  // Storage metrics
  const totalFiles = allFiles.length;
  const totalBytes = allFiles.reduce((acc, f) => acc + (Number(f.fileSize) || 0), 0);
  const formattedTotalStorage = formatBytes(totalBytes);
  const starredCount = allFiles.filter(f => f.isStarred).length;
  const totalFoldersCount = allFolders.length;

  // Distinct course codes for filter dropdown
  const courseCodes = Array.from(new Set(
    allFiles.map(f => String(f.courseCode || 'General').toUpperCase()).filter(Boolean)
  )).sort();

  // Current folder and breadcrumb trail
  const currentFolder = currentFolderId === 'root' ? null : allFolders.find(f => f.id === currentFolderId);
  const breadcrumbTrail = [];
  if (currentFolder) {
    breadcrumbTrail.push(currentFolder);
  }

  // Filter folders in current location
  const visibleFolders = allFolders.filter(f => {
    if (librarySearchQuery.trim()) return false; // hide folders while active text search
    if (selectedCategory !== 'all' || selectedCourseFilter !== 'all') return false;
    return (f.parentId || 'root') === currentFolderId;
  });

  // Filter files
  const query = librarySearchQuery.trim().toLowerCase();
  let filteredFiles = allFiles.filter(f => {
    // Location check: if searching or filtered by category/course/starred, search across ALL folders
    const isGlobalSearch = query !== '' || selectedCategory !== 'all' || selectedCourseFilter !== 'all';
    if (!isGlobalSearch) {
      const fileFolder = f.folderId || 'root';
      if (fileFolder !== currentFolderId) return false;
    }

    // Category filter
    if (selectedCategory === 'starred' && !f.isStarred) return false;
    if (selectedCategory !== 'all' && selectedCategory !== 'starred') {
      if ((f.category || 'document') !== selectedCategory) return false;
    }

    // Course filter
    if (selectedCourseFilter !== 'all') {
      if (String(f.courseCode || '').toUpperCase() !== selectedCourseFilter) return false;
    }

    // Text search query
    if (query) {
      const matchName = String(f.name || '').toLowerCase().includes(query);
      const matchCourse = String(f.courseCode || '').toLowerCase().includes(query);
      const matchNotes = String(f.notes || '').toLowerCase().includes(query);
      const matchTags = Array.isArray(f.tags) && f.tags.some(t => String(t).toLowerCase().includes(query));
      const matchContent = String(f.textContent || '').toLowerCase().includes(query);
      if (!matchName && !matchCourse && !matchNotes && !matchTags && !matchContent) return false;
    }

    return true;
  });

  // Sort files
  filteredFiles.sort((a, b) => {
    if (librarySortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
    if (librarySortBy === 'name-desc') return (b.name || '').localeCompare(a.name || '');
    if (librarySortBy === 'date-asc') return (a.createdAt || '').localeCompare(b.createdAt || '');
    if (librarySortBy === 'date-desc') return (b.createdAt || '').localeCompare(a.createdAt || '');
    if (librarySortBy === 'size-desc') return (Number(b.fileSize) || 0) - (Number(a.fileSize) || 0);
    return 0;
  });

  container.innerHTML = `
    <div class="space-y-6 sm:space-y-8 animate-scaleUp">

      <!-- Header & Storage Metric Banner -->
      <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl space-y-6">
        <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
                📁 ${isBm ? 'Pengganti Penjelajah Fail (File Explorer)' : 'Local File Explorer Substitute'}
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-black">
                ● ${isBm ? '100% Simpanan Tempatan & Luar Talian' : '100% On-Device & Offline-Ready'}
              </span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">
              ${isBm ? 'Perpustakaan Dokumen & Bahan Pelajar' : 'Student Digital Library & Document Vault'}
            </h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
              ${isBm
                ? 'Simpan silibus PDF, slaid kuliah, soalan peperiksaan lepas, helaian kerja, dan nota ringkas terus di dalam peranti anda. Kongsi dokumen serta-merta dengan rakan melalui Mesej Terus (DM) atau Kumpulan Sosial.'
                : 'A dedicated on-device file explorer substitute for UPSI scholars. Store lecture slides, course outlines, past year exams, spreadsheets, and markdown notes. Share materials instantly with peers in DMs or squad group chats.'}
            </p>
          </div>

          <!-- Top Quick Actions -->
          <div class="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <!-- Hidden file input for uploading from computer -->
            <input type="file" id="library-hidden-file-input" multiple class="hidden" />

            <button type="button" id="btn-library-upload-trigger" class="px-4 py-2.5 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-black shadow-md transition flex items-center gap-2">
              <span class="text-base">📤</span>
              <span>${isBm ? 'Muat Naik Fail' : 'Upload Files'}</span>
            </button>

            <button type="button" id="btn-library-create-note" class="px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 border border-white/30 text-white text-xs font-black backdrop-blur transition flex items-center gap-2">
              <span class="text-base">📝</span>
              <span>${isBm ? 'Bina Nota/Dokumen' : 'New Note / Doc'}</span>
            </button>

            <button type="button" id="btn-library-new-folder" class="px-3.5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-black backdrop-blur transition flex items-center gap-1.5" title="${isBm ? 'Folder Baharu' : 'New Folder'}">
              <span class="text-base">📁</span>
              <span>${isBm ? 'Folder Baharu' : 'New Folder'}</span>
            </button>
          </div>
        </div>

        <!-- KPI Storage Counters -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div class="p-3.5 rounded-2xl bg-black/25 border border-white/15 backdrop-blur">
            <span class="text-[10px] font-black uppercase text-rose-200 block">${isBm ? 'Jumlah Dokumen' : 'Total Documents'}</span>
            <span class="text-xl font-black text-white mt-0.5 block">${totalFiles}</span>
          </div>
          <div class="p-3.5 rounded-2xl bg-black/25 border border-white/15 backdrop-blur">
            <span class="text-[10px] font-black uppercase text-rose-200 block">${isBm ? 'Storan Digunakan' : 'Storage Used'}</span>
            <span class="text-xl font-black text-amber-300 mt-0.5 block">💾 ${formattedTotalStorage}</span>
          </div>
          <div class="p-3.5 rounded-2xl bg-black/25 border border-white/15 backdrop-blur">
            <span class="text-[10px] font-black uppercase text-rose-200 block">${isBm ? 'Folder & Koleksi' : 'Folders & Collections'}</span>
            <span class="text-xl font-black text-cyan-300 mt-0.5 block">📂 ${totalFoldersCount}</span>
          </div>
          <div class="p-3.5 rounded-2xl bg-black/25 border border-white/15 backdrop-blur">
            <span class="text-[10px] font-black uppercase text-rose-200 block">${isBm ? 'Bahan Kegemaran' : 'Starred Favorites'}</span>
            <span class="text-xl font-black text-yellow-300 mt-0.5 block">⭐ ${starredCount}</span>
          </div>
        </div>
      </div>

      <!-- Explorer Controls: Breadcrumbs, Search, Categories, Sort & View Mode -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        
        <!-- Breadcrumb Navigation Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center gap-1.5 text-xs sm:text-sm font-black text-slate-700 dark:text-slate-200 flex-wrap">
            <button type="button" class="btn-breadcrumb flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline" data-folder="root">
              <span>🏠</span>
              <span>${isBm ? 'Semua Bahan' : 'Library Root'}</span>
            </button>
            ${breadcrumbTrail.map(b => `
              <span class="text-slate-400">/</span>
              <span class="flex items-center gap-1 text-slate-900 dark:text-white">
                <span>${b.icon || '📁'}</span>
                <span>${escapeHtml(b.name)}</span>
              </span>
            `).join('')}
          </div>

          ${currentFolderId !== 'root' ? `
            <button type="button" class="btn-breadcrumb py-1.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition" data-folder="root">
              <span>⬆️</span>
              <span>${isBm ? 'Kembali ke Induk' : 'Up to Root'}</span>
            </button>
          ` : ''}
        </div>

        <!-- Filter Pills & Search Line -->
        <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          
          <!-- Category Tabs -->
          <div class="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1">
            ${[
              { id: 'all', label: isBm ? 'Semua' : 'All', icon: '📂', count: totalFiles },
              { id: 'document', label: isBm ? 'Dokumen' : 'Docs', icon: '📄', count: allFiles.filter(f => f.category === 'document').length },
              { id: 'slide', label: isBm ? 'Slaid' : 'Slides', icon: '📊', count: allFiles.filter(f => f.category === 'slide').length },
              { id: 'sheet', label: isBm ? 'Helaian' : 'Sheets', icon: '📈', count: allFiles.filter(f => f.category === 'sheet').length },
              { id: 'note', label: isBm ? 'Nota' : 'Notes', icon: '📝', count: allFiles.filter(f => f.category === 'note').length },
              { id: 'image', label: isBm ? 'Imej' : 'Images', icon: '🖼️', count: allFiles.filter(f => f.category === 'image').length },
              { id: 'starred', label: isBm ? 'Pilihan' : 'Starred', icon: '⭐', count: starredCount }
            ].map(cat => `
              <button type="button" class="btn-lib-cat px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
                selectedCategory === cat.id
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }" data-cat="${cat.id}">
                <span>${cat.icon}</span>
                <span>${cat.label}</span>
                <span class="text-[10px] opacity-75">(${cat.count})</span>
              </button>
            `).join('')}
          </div>

          <!-- Live Search Input -->
          <div class="relative min-w-[220px] sm:min-w-[280px]">
            <input
              type="text"
              id="input-library-search"
              value="${escapeHtml(librarySearchQuery)}"
              placeholder="${isBm ? '🔍 Cari nama fail, kod kursus, nota...' : '🔍 Search filename, course code, notes...'}"
              class="w-full pl-9 pr-4 py-2 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
            />
            <span class="absolute left-3 top-2.5 text-xs text-slate-400">🔍</span>
          </div>

        </div>

        <!-- Secondary Controls: Course filter, Sort, and View Mode -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs font-bold text-slate-600 dark:text-slate-400">
          
          <div class="flex flex-wrap items-center gap-3">
            <!-- Course Filter Dropdown -->
            <div class="flex items-center gap-1.5">
              <span>🎓 ${isBm ? 'Kursus:' : 'Course:'}</span>
              <select id="select-library-course-filter" class="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none">
                <option value="all" ${selectedCourseFilter === 'all' ? 'selected' : ''}>${isBm ? 'Semua Kursus' : 'All Courses'}</option>
                ${courseCodes.map(code => `
                  <option value="${code}" ${selectedCourseFilter === code ? 'selected' : ''}>${code}</option>
                `).join('')}
              </select>
            </div>

            <!-- Sort Dropdown -->
            <div class="flex items-center gap-1.5">
              <span>↕️ ${isBm ? 'Susunan:' : 'Sort:'}</span>
              <select id="select-library-sort" class="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white outline-none">
                <option value="date-desc" ${librarySortBy === 'date-desc' ? 'selected' : ''}>${isBm ? 'Tarikh Terbaharu' : 'Newest First'}</option>
                <option value="date-asc" ${librarySortBy === 'date-asc' ? 'selected' : ''}>${isBm ? 'Tarikh Terawal' : 'Oldest First'}</option>
                <option value="name-asc" ${librarySortBy === 'name-asc' ? 'selected' : ''}>${isBm ? 'Nama (A-Z)' : 'Name (A-Z)'}</option>
                <option value="name-desc" ${librarySortBy === 'name-desc' ? 'selected' : ''}>${isBm ? 'Nama (Z-A)' : 'Name (Z-A)'}</option>
                <option value="size-desc" ${librarySortBy === 'size-desc' ? 'selected' : ''}>${isBm ? 'Saiz Terbesar' : 'Largest Size'}</option>
              </select>
            </div>
          </div>

          <!-- View Mode Toggle (Grid vs Table) -->
          <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button type="button" class="btn-toggle-view p-1.5 rounded-lg text-xs font-black transition ${libraryViewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-red-600 dark:text-white shadow-sm' : 'text-slate-400'}" data-view="grid" title="Grid View">
              🔲 Grid
            </button>
            <button type="button" class="btn-toggle-view p-1.5 rounded-lg text-xs font-black transition ${libraryViewMode === 'table' ? 'bg-white dark:bg-slate-700 text-red-600 dark:text-white shadow-sm' : 'text-slate-400'}" data-view="table" title="Table View">
              📜 List
            </button>
          </div>

        </div>

      </div>

      <!-- Folders Section (Rendered when in Root or when folders exist in current subpath) -->
      ${visibleFolders.length > 0 ? `
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
              <span>📂</span>
              <span>${isBm ? 'Folder Kursus & Koleksi' : 'Course Folders & Collections'} (${visibleFolders.length})</span>
            </h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${visibleFolders.map(fld => {
              const fileCount = allFiles.filter(f => f.folderId === fld.id).length;
              return `
                <div class="group p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-400 dark:hover:border-red-500 shadow-sm hover:shadow-md transition flex items-center justify-between gap-3 cursor-pointer btn-open-folder" data-folder-id="${fld.id}">
                  <div class="flex items-center gap-3.5 min-w-0">
                    <div class="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-110 transition">
                      ${fld.icon || '📁'}
                    </div>
                    <div class="min-w-0">
                      <h4 class="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate group-hover:text-red-600 dark:group-hover:text-red-400 transition">${escapeHtml(fld.name)}</h4>
                      <p class="text-[11px] text-slate-400 font-bold mt-0.5">${fileCount} ${isBm ? 'dokumen' : 'documents'}</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-1 flex-shrink-0">
                    <button type="button" class="btn-delete-folder p-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950 text-slate-400 hover:text-red-600 transition" data-folder-id="${fld.id}" title="${isBm ? 'Padam folder' : 'Delete folder'}">
                      🗑️
                    </button>
                    <span class="text-slate-400 text-xs">➔</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Files Section (Grid View vs Table View) -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
            <span>📄</span>
            <span>
              ${currentFolder ? escapeHtml(currentFolder.name) : (isBm ? 'Semua Bahan Kajian' : 'Study Materials & Files')}
              (${filteredFiles.length})
            </span>
          </h3>
          <span class="text-xs font-bold text-slate-400">
            ${isBm ? 'Klik 👁️ untuk buka atau 🔗 untuk kongsi' : 'Click 👁️ to preview or 🔗 to share'}
          </span>
        </div>

        ${filteredFiles.length > 0 ? (
          libraryViewMode === 'grid' ? renderFileGrid(filteredFiles, isBm) : renderFileTable(filteredFiles, isBm)
        ) : `
          <div class="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
            <span class="text-5xl block">📂</span>
            <h4 class="text-base font-black text-slate-800 dark:text-white">
              ${isBm ? 'Tiada fail ditemui' : 'No documents in this view'}
            </h4>
            <p class="text-xs text-slate-400 max-w-md mx-auto">
              ${isBm
                ? 'Klik "Muat Naik Fail" untuk menambah dokumen dari komputer anda, atau "Bina Nota/Dokumen" untuk menulis nota kuliah terus dalam aplikasi.'
                : 'Click "Upload Files" to store documents from your computer, or "New Note / Doc" to draft lecture notes right inside the library.'}
            </p>
            <div class="flex justify-center gap-2 pt-2">
              <button type="button" class="btn-library-upload-trigger-empty px-4 py-2 rounded-2xl card-gradient text-white text-xs font-black shadow-md">
                📤 ${isBm ? 'Muat Naik Bahan Sekarang' : 'Upload Materials Now'}
              </button>
            </div>
          </div>
        `}
      </div>

    </div>
  `;

  attachLibraryEvents(container);
}

// Render File Grid Cards
function renderFileGrid(files, isBm) {
  return `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${files.map(file => {
        const cat = CATEGORY_META[file.category] || CATEGORY_META.other;
        return `
          <div class="rounded-3xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-400 dark:hover:border-red-500 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4 relative group">
            
            <!-- Top Card Header: Icon, Category Pill, Star & Actions -->
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-11 h-11 rounded-2xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center text-xl shadow-md flex-shrink-0">
                    ${cat.icon}
                  </div>
                  <div class="min-w-0">
                    <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${cat.badgeClass}">
                      ${file.courseCode || 'General'}
                    </span>
                    <span class="text-[10px] text-slate-400 font-bold block mt-0.5">
                      ${file.fileSizeFormatted || formatBytes(file.fileSize)}
                    </span>
                  </div>
                </div>

                <!-- Star / Favorite Toggle -->
                <button type="button" class="btn-toggle-star p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-lg transition ${file.isStarred ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}" data-file-id="${file.id}" title="${file.isStarred ? 'Unstar' : 'Star Favorite'}">
                  ${file.isStarred ? '⭐' : '☆'}
                </button>
              </div>

              <!-- File Name & Notes -->
              <div>
                <h4 class="font-black text-sm text-slate-900 dark:text-white leading-snug line-clamp-2 hover:text-red-600 transition cursor-pointer btn-preview-file" data-file-id="${file.id}">
                  ${escapeHtml(file.name)}
                </h4>
                ${file.notes ? `
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    ${escapeHtml(file.notes)}
                  </p>
                ` : ''}
              </div>

              <!-- Tags -->
              ${Array.isArray(file.tags) && file.tags.length > 0 ? `
                <div class="flex flex-wrap gap-1">
                  ${file.tags.map(t => `
                    <span class="text-[9px] font-black px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      #${escapeHtml(t)}
                    </span>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <!-- Bottom Card Action Toolbar -->
            <div class="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1">
              
              <div class="flex items-center gap-1">
                <button type="button" class="btn-preview-file px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black transition flex items-center gap-1" data-file-id="${file.id}">
                  <span>👁️</span>
                  <span>${isBm ? 'Buka' : 'Preview'}</span>
                </button>

                <button type="button" class="btn-share-file px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 text-xs font-black transition flex items-center gap-1" data-file-id="${file.id}" title="${isBm ? 'Kongsi ke DM atau Kumpulan' : 'Share to DM or Squad'}">
                  <span>🔗</span>
                  <span>${isBm ? 'Kongsi' : 'Share'}</span>
                </button>
              </div>

              <div class="flex items-center gap-1">
                <button type="button" class="btn-download-file p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition" data-file-id="${file.id}" title="${isBm ? 'Muat turun' : 'Download to computer'}">
                  ⬇️
                </button>
                <button type="button" class="btn-edit-file p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition" data-file-id="${file.id}" title="${isBm ? 'Ubah nama / pindah' : 'Edit / Move'}">
                  ✏️
                </button>
                <button type="button" class="btn-delete-file p-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950 text-slate-400 hover:text-red-600 transition" data-file-id="${file.id}" title="${isBm ? 'Padam' : 'Delete'}">
                  🗑️
                </button>
              </div>

            </div>

          </div>
        `;
      }).join('')}
    </div>
  `;
}

// Render File Table / List View
function renderFileTable(files, isBm) {
  return `
    <div class="horizontal-scrollbar bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <table class="w-full text-left text-xs">
        <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-black uppercase text-[10px]">
          <tr>
            <th class="p-3.5 pl-5">Fav</th>
            <th class="p-3.5">${isBm ? 'Nama Dokumen' : 'Document Name'}</th>
            <th class="p-3.5">${isBm ? 'Kursus' : 'Course'}</th>
            <th class="p-3.5">${isBm ? 'Kategori' : 'Category'}</th>
            <th class="p-3.5">${isBm ? 'Saiz' : 'Size'}</th>
            <th class="p-3.5">${isBm ? 'Tarikh' : 'Date'}</th>
            <th class="p-3.5 pr-5 text-right">${isBm ? 'Tindakan' : 'Actions'}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-bold text-slate-700 dark:text-slate-300">
          ${files.map(file => {
            const cat = CATEGORY_META[file.category] || CATEGORY_META.other;
            return `
              <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                <td class="p-3.5 pl-5">
                  <button type="button" class="btn-toggle-star text-base ${file.isStarred ? 'text-amber-400' : 'text-slate-300'}" data-file-id="${file.id}">
                    ${file.isStarred ? '⭐' : '☆'}
                  </button>
                </td>
                <td class="p-3.5 min-w-[200px]">
                  <div class="flex items-center gap-2.5">
                    <span class="text-lg">${cat.icon}</span>
                    <button type="button" class="font-black text-slate-900 dark:text-white hover:text-red-600 transition text-left line-clamp-1 btn-preview-file" data-file-id="${file.id}">
                      ${escapeHtml(file.name)}
                    </button>
                  </div>
                </td>
                <td class="p-3.5">
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${cat.badgeClass}">
                    ${file.courseCode || 'General'}
                  </span>
                </td>
                <td class="p-3.5 text-slate-500 dark:text-slate-400">
                  ${isBm ? cat.labelBm : cat.label}
                </td>
                <td class="p-3.5 text-slate-500 dark:text-slate-400">
                  ${file.fileSizeFormatted || formatBytes(file.fileSize)}
                </td>
                <td class="p-3.5 text-slate-400 text-[11px]">
                  ${file.createdAt || 'Recent'}
                </td>
                <td class="p-3.5 pr-5 text-right space-x-1">
                  <button type="button" class="btn-preview-file p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-200" data-file-id="${file.id}" title="Preview">
                    👁️
                  </button>
                  <button type="button" class="btn-share-file p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 dark:text-indigo-400" data-file-id="${file.id}" title="Share">
                    🔗
                  </button>
                  <button type="button" class="btn-download-file p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-200" data-file-id="${file.id}" title="Download">
                    ⬇️
                  </button>
                  <button type="button" class="btn-delete-file p-1.5 rounded-lg hover:bg-red-50 text-red-600" data-file-id="${file.id}" title="Delete">
                    🗑️
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// -------------------------------------------------------------
// Interactive Modals (Preview, Note Creator, Folder, Share, Edit)
// -------------------------------------------------------------

// 1. Preview / View Document Modal
export function openDocumentPreviewModal(fileId) {
  const file = (state.data?.libraryFiles || []).find(f => f.id === fileId);
  if (!file) return;

  const isBm = getLang() === 'ms';
  const cat = CATEGORY_META[file.category] || CATEGORY_META.other;

  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
  modal.id = 'modal-document-preview';

  let previewBodyHtml = '';
  if (file.category === 'image' && file.dataUrl) {
    previewBodyHtml = `
      <div class="max-h-[60vh] overflow-auto flex items-center justify-center p-4 bg-slate-950 rounded-2xl">
        <img src="${file.dataUrl}" alt="${escapeHtml(file.name)}" class="max-h-[55vh] object-contain rounded-xl shadow-lg" />
      </div>
    `;
  } else if (file.category === 'document' && file.dataUrl && file.mimeType.includes('pdf')) {
    previewBodyHtml = `
      <div class="h-[60vh] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-700">
        <iframe src="${file.dataUrl}#toolbar=1" class="w-full h-full border-none"></iframe>
      </div>
    `;
  } else if (file.textContent) {
    previewBodyHtml = `
      <div class="p-5 max-h-[60vh] overflow-y-auto bg-slate-50 dark:bg-slate-950/70 rounded-2xl border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-text">
${escapeHtml(file.textContent)}
      </div>
    `;
  } else {
    previewBodyHtml = `
      <div class="p-8 text-center bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
        <span class="text-5xl block">${cat.icon}</span>
        <h4 class="text-sm font-black text-slate-800 dark:text-white">${escapeHtml(file.name)}</h4>
        <p class="text-xs text-slate-400">
          ${isBm
            ? 'Fail ini sedia dimuat turun atau dikongsi kepada rakan. Kandungan teks luaran boleh dibaca menggunakan perisian desktop.'
            : 'This file is ready to download or share with peers. Full native rendering is supported via desktop applications.'}
        </p>
      </div>
    `;
  }

  modal.innerHTML = `
    <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp space-y-4">
      
      <!-- Modal Header -->
      <div class="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-2xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center text-xl flex-shrink-0">
            ${cat.icon}
          </div>
          <div class="min-w-0">
            <h3 class="font-black text-sm sm:text-base text-slate-900 dark:text-white truncate">
              ${escapeHtml(file.name)}
            </h3>
            <div class="flex items-center gap-2 text-[10px] font-bold text-slate-400 mt-0.5">
              <span class="px-2 py-0.5 rounded-full ${cat.badgeClass}">${file.courseCode || 'General'}</span>
              <span>•</span>
              <span>${file.fileSizeFormatted || formatBytes(file.fileSize)}</span>
              <span>•</span>
              <span>${file.createdAt || 'Recent'}</span>
            </div>
          </div>
        </div>

        <button type="button" class="btn-close-modal w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 font-bold flex items-center justify-center transition">
          ✕
        </button>
      </div>

      <!-- Preview Body -->
      ${previewBodyHtml}

      ${file.notes ? `
        <div class="p-3 bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-200">
          <strong>📝 ${isBm ? 'Catatan:' : 'Notes:'}</strong> ${escapeHtml(file.notes)}
        </div>
      ` : ''}

      <!-- Action Footer -->
      <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
        <div class="flex items-center gap-2">
          <button type="button" class="btn-modal-share px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md transition flex items-center gap-1.5" data-file-id="${file.id}">
            <span>🔗</span>
            <span>${isBm ? 'Kongsi ke DM / Kumpulan' : 'Share to DM / Squad'}</span>
          </button>
          
          <button type="button" class="btn-modal-download px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-black transition flex items-center gap-1.5" data-file-id="${file.id}">
            <span>⬇️</span>
            <span>${isBm ? 'Muat Turun Fail' : 'Download File'}</span>
          </button>
        </div>

        <button type="button" class="btn-close-modal py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition">
          ${isBm ? 'Tutup' : 'Close'}
        </button>
      </div>

    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => modal.remove();
  modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', closeModal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  modal.querySelector('.btn-modal-download')?.addEventListener('click', () => {
    downloadFileLocally(file);
  });

  modal.querySelector('.btn-modal-share')?.addEventListener('click', () => {
    closeModal();
    openShareDocumentModal(file.id);
  });
}

// 2. In-App Note & Document Creator Modal (Substitute for Notepad/Word)
export function openCreateNoteModal(currentFolder = 'root', onSaved = null) {
  const isBm = getLang() === 'ms';
  const folders = state.data?.libraryFolders || [];

  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
  modal.id = 'modal-create-library-note';

  modal.innerHTML = `
    <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp space-y-4">
      
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>📝</span>
            <span>${isBm ? 'Bina Dokumen / Nota Kajian Baharu' : 'Create New Study Note / Document'}</span>
          </h3>
          <p class="text-xs text-slate-400 mt-0.5">
            ${isBm ? 'Tulis nota kuliah, ringkasan, atau draf tugasan terus dalam perpustakaan anda.' : 'Draft lecture summaries, meeting notes, or assignment outlines right in your library.'}
          </p>
        </div>
        <button type="button" class="btn-close-modal w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold flex items-center justify-center">
          ✕
        </button>
      </div>

      <form id="form-create-library-note" class="space-y-3.5">
        <div>
          <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
            ${isBm ? 'Tajuk Dokumen *' : 'Document Title *'}
          </label>
          <input
            type="text"
            id="note-title"
            required
            placeholder="e.g., KPD3016_Lecture_3_Reflection_Notes"
            class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              ${isBm ? 'Kod Kursus' : 'Course Code'}
            </label>
            <input
              type="text"
              id="note-course-code"
              placeholder="e.g., KPD3016 or EDU3033"
              class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none uppercase"
            />
          </div>

          <div>
            <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              ${isBm ? 'Simpan Dalam Folder' : 'Destination Folder'}
            </label>
            <select id="note-folder" class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none">
              <option value="root" ${currentFolder === 'root' ? 'selected' : ''}>${isBm ? 'Induk (Root)' : 'Root (No folder)'}</option>
              ${folders.map(f => `
                <option value="${f.id}" ${currentFolder === f.id ? 'selected' : ''}>📁 ${escapeHtml(f.name)}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div>
          <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
            ${isBm ? 'Kandungan Teks / Markdown *' : 'Document Content / Markdown *'}
          </label>
          <textarea
            id="note-content"
            required
            rows="7"
            placeholder="${isBm ? 'Tulis nota kuliah, poin penting, soalan kuiz di sini...' : 'Write lecture points, formulas, discussion summaries, or study notes here...'}"
            class="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none leading-relaxed"
          ></textarea>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              ${isBm ? 'Kata Kunci / Tag' : 'Tags (comma separated)'}
            </label>
            <input
              type="text"
              id="note-tags"
              placeholder="e.g., ExamPrep, Revision, Quiz"
              class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
            />
          </div>

          <div>
            <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              ${isBm ? 'Catatan Ringkas' : 'Short Notes'}
            </label>
            <input
              type="text"
              id="note-remarks"
              placeholder="e.g., Prepared for week 5 lecture"
              class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
            />
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button type="button" class="btn-close-modal py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition">
            ${isBm ? 'Batal' : 'Cancel'}
          </button>
          <button type="submit" class="py-2.5 px-6 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition">
            💾 ${isBm ? 'Simpan ke Perpustakaan' : 'Save to Library'}
          </button>
        </div>
      </form>

    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => modal.remove();
  modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', closeModal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const form = modal.querySelector('#form-create-library-note');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = modal.querySelector('#note-title').value.trim();
    let filename = title;
    if (!filename.endsWith('.md') && !filename.endsWith('.txt')) {
      filename += '.md';
    }
    const courseCode = modal.querySelector('#note-course-code').value.trim() || 'General';
    const folderId = modal.querySelector('#note-folder').value;
    const content = modal.querySelector('#note-content').value;
    const tags = modal.querySelector('#note-tags').value
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);
    const remarks = modal.querySelector('#note-remarks').value.trim();

    const bytes = new Blob([content]).size;

    state.addLibraryFile({
      name: filename,
      folderId,
      category: 'note',
      courseCode,
      fileSize: bytes,
      fileSizeFormatted: formatBytes(bytes),
      mimeType: 'text/markdown',
      textContent: content,
      tags,
      notes: remarks
    });

    closeModal();
    if (typeof onSaved === 'function') onSaved();
  });
}

// 3. New Folder Modal
export function openNewFolderModal(onCreated = null) {
  const isBm = getLang() === 'ms';

  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
  modal.id = 'modal-new-folder';

  modal.innerHTML = `
    <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp space-y-4">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span>📁</span>
          <span>${isBm ? 'Folder Baharu' : 'Create New Folder'}</span>
        </h3>
        <button type="button" class="btn-close-modal w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold flex items-center justify-center">
          ✕
        </button>
      </div>

      <form id="form-new-folder" class="space-y-3.5">
        <div>
          <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
            ${isBm ? 'Nama Folder *' : 'Folder Name *'}
          </label>
          <input
            type="text"
            id="input-folder-name"
            required
            placeholder="e.g., KPD3016 - Instructional Design"
            class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>

        <div>
          <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
            ${isBm ? 'Ikon Folder' : 'Folder Icon'}
          </label>
          <div class="flex flex-wrap gap-2" id="folder-icon-picker">
            ${['📁', '📚', '🎓', '🔬', '💻', '🗂️', '📑', '🎨', '⚡'].map((ico, idx) => `
              <label class="cursor-pointer">
                <input type="radio" name="folder-icon" value="${ico}" ${idx === 0 ? 'checked' : ''} class="hidden peer" />
                <span class="w-9 h-9 rounded-xl flex items-center justify-center text-lg bg-slate-100 dark:bg-slate-800 peer-checked:bg-red-600 peer-checked:text-white transition">
                  ${ico}
                </span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button type="button" class="btn-close-modal py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
            ${isBm ? 'Batal' : 'Cancel'}
          </button>
          <button type="submit" class="py-2 px-5 rounded-xl card-gradient text-white text-xs font-black shadow-md">
            ${isBm ? 'Bina Folder' : 'Create Folder'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => modal.remove();
  modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', closeModal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const form = modal.querySelector('#form-new-folder');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = modal.querySelector('#input-folder-name').value.trim();
    const icon = modal.querySelector('input[name="folder-icon"]:checked')?.value || '📁';

    state.createLibraryFolder({
      name,
      icon,
      parentId: currentFolderId === 'root' ? 'root' : currentFolderId
    });

    closeModal();
    if (typeof onCreated === 'function') onCreated();
  });
}

// 4. Share Document Modal (Share to Peer DM OR Social Group Chat)
export function openShareDocumentModal(fileId, onShared = null) {
  const file = (state.data?.libraryFiles || []).find(f => f.id === fileId);
  if (!file) return;

  const isBm = getLang() === 'ms';
  const myFriendsIds = state.data?.profile?.friends || [];
  const allKnownScholars = MOCK_STUDENT_DIRECTORY.filter(s => s.id !== state.currentUser?.id);
  const groups = state.data?.groups || [];

  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
  modal.id = 'modal-share-document';

  let activeShareTab = 'dm'; // 'dm' or 'group'

  function renderShareModalContent() {
    modal.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp space-y-4">
        
        <!-- Header -->
        <div class="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>🔗</span>
              <span>${isBm ? 'Kongsi Dokumen Ini' : 'Share Study Material'}</span>
            </h3>
            <p class="text-xs text-slate-400 mt-0.5 truncate max-w-[260px]">
              ${escapeHtml(file.name)}
            </p>
          </div>
          <button type="button" class="btn-close-modal w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold flex items-center justify-center">
            ✕
          </button>
        </div>

        <!-- Target Switcher: DM vs Group -->
        <div class="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
          <button type="button" class="btn-share-target-tab py-2 rounded-xl text-xs font-black transition ${activeShareTab === 'dm' ? 'bg-white dark:bg-slate-700 text-red-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}" data-tab="dm">
            💬 ${isBm ? 'Mesej Terus (DM)' : 'Direct Message'}
          </button>
          <button type="button" class="btn-share-target-tab py-2 rounded-xl text-xs font-black transition ${activeShareTab === 'group' ? 'bg-white dark:bg-slate-700 text-red-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}" data-tab="group">
            👥 ${isBm ? 'Kumpulan Sosial' : 'Social Group'}
          </button>
        </div>

        <form id="form-confirm-share" class="space-y-3.5">
          ${activeShareTab === 'dm' ? `
            <div>
              <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                ${isBm ? 'Pilih Rakan Siswa' : 'Select Peer Scholar'}
              </label>
              <select id="select-share-student" required class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white outline-none">
                ${allKnownScholars.map(s => {
                  const isFriend = myFriendsIds.includes(s.id);
                  return `
                    <option value="${s.id}">
                      ${isFriend ? '⭐ ' : ''}${s.name} (@${s.username || 'scholar'}) • Lvl ${s.level}
                    </option>
                  `;
                }).join('')}
              </select>
            </div>
          ` : `
            <div>
              <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                ${isBm ? 'Pilih Kumpulan Sosial' : 'Select Social Group'}
              </label>
              <select id="select-share-group" required class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white outline-none">
                ${groups.map(g => `
                  <option value="${g.id}">
                    ${g.avatar || '👥'} ${escapeHtml(g.name)} (${g.membersCount} members)
                  </option>
                `).join('')}
              </select>
            </div>
          `}

          <div>
            <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              ${isBm ? 'Mesej Iringan (Pilihan)' : 'Accompanying Message (Optional)'}
            </label>
            <input
              type="text"
              id="input-share-message"
              placeholder="${isBm ? 'e.g., Ni slaid kuliah yang kita bincang tadi!' : 'e.g., Here are the lecture slides from yesterday!'}"
              class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
            />
          </div>

          <!-- Document Mini Summary Card -->
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
            <span class="text-2xl">${CATEGORY_META[file.category]?.icon || '📄'}</span>
            <div class="min-w-0">
              <h5 class="text-xs font-black text-slate-900 dark:text-white truncate">${escapeHtml(file.name)}</h5>
              <p class="text-[10px] text-slate-400">${file.courseCode || 'General'} • ${file.fileSizeFormatted || formatBytes(file.fileSize)}</p>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button type="button" class="btn-close-modal py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
              ${isBm ? 'Batal' : 'Cancel'}
            </button>
            <button type="submit" class="py-2.5 px-6 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:opacity-95 transition">
              🚀 ${isBm ? 'Hantar Sekarang' : 'Share Now'}
            </button>
          </div>
        </form>

      </div>
    `;

    // Reattach listeners
    modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', () => modal.remove()));
    modal.querySelectorAll('.btn-share-target-tab').forEach(b => {
      b.addEventListener('click', (e) => {
        activeShareTab = e.currentTarget.dataset.tab;
        renderShareModalContent();
      });
    });

    const form = modal.querySelector('#form-confirm-share');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = modal.querySelector('#input-share-message')?.value || '';

      const docSummary = {
        id: file.id,
        name: file.name,
        category: file.category,
        courseCode: file.courseCode,
        fileSize: file.fileSize,
        fileSizeFormatted: file.fileSizeFormatted,
        mimeType: file.mimeType,
        textContent: file.textContent,
        dataUrl: file.dataUrl,
        notes: file.notes
      };

      if (activeShareTab === 'dm') {
        const studentId = modal.querySelector('#select-share-student').value;
        state.shareDocumentToDM(studentId, docSummary, message);
      } else {
        const groupId = modal.querySelector('#select-share-group').value;
        state.shareDocumentToGroup(groupId, docSummary, message);
      }

      modal.remove();
      if (typeof onShared === 'function') onShared();
    });
  }

  renderShareModalContent();
  document.body.appendChild(modal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// 5. Edit File / Move Folder Modal
export function openEditFileModal(fileId, onSaved = null) {
  const file = (state.data?.libraryFiles || []).find(f => f.id === fileId);
  if (!file) return;

  const isBm = getLang() === 'ms';
  const folders = state.data?.libraryFolders || [];

  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn';
  modal.id = 'modal-edit-file';

  modal.innerHTML = `
    <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp space-y-4">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span>✏️</span>
          <span>${isBm ? 'Ubah Maklumat Dokumen' : 'Edit Document Details'}</span>
        </h3>
        <button type="button" class="btn-close-modal w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold flex items-center justify-center">
          ✕
        </button>
      </div>

      <form id="form-edit-file" class="space-y-3.5">
        <div>
          <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
            ${isBm ? 'Nama Dokumen *' : 'Document Name *'}
          </label>
          <input
            type="text"
            id="edit-file-name"
            required
            value="${escapeHtml(file.name)}"
            class="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              ${isBm ? 'Kod Kursus' : 'Course Code'}
            </label>
            <input
              type="text"
              id="edit-file-course"
              value="${escapeHtml(file.courseCode || 'General')}"
              class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none uppercase"
            />
          </div>

          <div>
            <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              ${isBm ? 'Folder' : 'Folder'}
            </label>
            <select id="edit-file-folder" class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none">
              <option value="root" ${(!file.folderId || file.folderId === 'root') ? 'selected' : ''}>${isBm ? 'Induk (Root)' : 'Root (No folder)'}</option>
              ${folders.map(f => `
                <option value="${f.id}" ${file.folderId === f.id ? 'selected' : ''}>📁 ${escapeHtml(f.name)}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div>
          <label class="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
            ${isBm ? 'Catatan Tambahan' : 'Notes / Remarks'}
          </label>
          <input
            type="text"
            id="edit-file-notes"
            value="${escapeHtml(file.notes || '')}"
            placeholder="e.g., Reviewed by Dr. Norazilawati"
            class="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button type="button" class="btn-close-modal py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
            ${isBm ? 'Batal' : 'Cancel'}
          </button>
          <button type="submit" class="py-2 px-5 rounded-xl card-gradient text-white text-xs font-black shadow-md">
            ${isBm ? 'Simpan Perubahan' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => modal.remove();
  modal.querySelectorAll('.btn-close-modal').forEach(b => b.addEventListener('click', closeModal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const form = modal.querySelector('#form-edit-file');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = modal.querySelector('#edit-file-name').value.trim();
    const courseCode = modal.querySelector('#edit-file-course').value.trim();
    const folderId = modal.querySelector('#edit-file-folder').value;
    const notes = modal.querySelector('#edit-file-notes').value.trim();

    state.updateLibraryFile(file.id, {
      name,
      courseCode,
      folderId,
      notes
    });

    closeModal();
    if (typeof onSaved === 'function') onSaved();
  });
}

// 6. Download file directly to user disk
export function downloadFileLocally(file) {
  if (!file) return;
  sound.playClick();

  let blob = null;
  if (file.dataUrl) {
    const arr = file.dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || file.mimeType || 'application/octet-stream';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    blob = new Blob([u8arr], { type: mime });
  } else if (file.textContent) {
    blob = new Blob([file.textContent], { type: file.mimeType || 'text/plain;charset=utf-8' });
  } else {
    blob = new Blob([`UPSIConnect+ Study Material\nFilename: ${file.name}\nCourse: ${file.courseCode || 'General'}\nNotes: ${file.notes || ''}`], { type: 'text/plain;charset=utf-8' });
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name || 'study_material';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// -------------------------------------------------------------
// Attach Event Listeners to Container
// -------------------------------------------------------------
function attachLibraryEvents(container) {
  const refresh = () => renderLibrary(container);

  // File Upload Trigger
  const hiddenInput = container.querySelector('#library-hidden-file-input');
  container.querySelector('#btn-library-upload-trigger')?.addEventListener('click', () => {
    if (hiddenInput) hiddenInput.click();
  });
  container.querySelector('.btn-library-upload-trigger-empty')?.addEventListener('click', () => {
    if (hiddenInput) hiddenInput.click();
  });

  if (hiddenInput) {
    hiddenInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      for (const f of files) {
        const cat = detectCategoryFromFilename(f.name, f.type);
        const reader = new FileReader();

        await new Promise((resolve) => {
          reader.onload = (re) => {
            const dataUrl = re.target.result;
            state.addLibraryFile({
              name: f.name,
              folderId: currentFolderId === 'root' ? 'root' : currentFolderId,
              category: cat,
              courseCode: 'General',
              fileSize: f.size,
              fileSizeFormatted: formatBytes(f.size),
              mimeType: f.type || 'application/octet-stream',
              dataUrl,
              notes: `Uploaded locally on ${new Date().toISOString().split('T')[0]}`
            });
            resolve();
          };

          reader.onerror = () => {
            state.addLibraryFile({
              name: f.name,
              folderId: currentFolderId === 'root' ? 'root' : currentFolderId,
              category: cat,
              courseCode: 'General',
              fileSize: f.size,
              fileSizeFormatted: formatBytes(f.size),
              mimeType: f.type || 'application/octet-stream',
              notes: `Uploaded placeholder on ${new Date().toISOString().split('T')[0]}`
            });
            resolve();
          };

          reader.readAsDataURL(f);
        });
      }

      hiddenInput.value = '';
      refresh();
    });
  }

  // Create Note button
  container.querySelector('#btn-library-create-note')?.addEventListener('click', () => {
    sound.playClick();
    openCreateNoteModal(currentFolderId, refresh);
  });

  // New Folder button
  container.querySelector('#btn-library-new-folder')?.addEventListener('click', () => {
    sound.playClick();
    openNewFolderModal(refresh);
  });

  // Breadcrumbs
  container.querySelectorAll('.btn-breadcrumb').forEach(btn => {
    btn.addEventListener('click', (e) => {
      sound.playClick();
      currentFolderId = e.currentTarget.dataset.folder;
      refresh();
    });
  });

  // Open folder card
  container.querySelectorAll('.btn-open-folder').forEach(card => {
    card.addEventListener('click', (e) => {
      // Don't trigger if clicked delete icon
      if (e.target.closest('.btn-delete-folder')) return;
      sound.playClick();
      currentFolderId = card.dataset.folderId;
      refresh();
    });
  });

  // Delete folder
  container.querySelectorAll('.btn-delete-folder').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      const fId = btn.dataset.folderId;
      if (confirm('Delete this folder? Any files inside will be moved to Library Root.')) {
        state.deleteLibraryFolder(fId);
        if (currentFolderId === fId) currentFolderId = 'root';
        refresh();
      }
    });
  });

  // Category filter tabs
  container.querySelectorAll('.btn-lib-cat').forEach(btn => {
    btn.addEventListener('click', (e) => {
      sound.playClick();
      selectedCategory = e.currentTarget.dataset.cat;
      refresh();
    });
  });

  // Search input
  const searchInput = container.querySelector('#input-library-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      librarySearchQuery = e.target.value;
      refresh();
      const updatedInput = container.querySelector('#input-library-search');
      if (updatedInput) {
        updatedInput.focus();
        updatedInput.setSelectionRange(updatedInput.value.length, updatedInput.value.length);
      }
    });
  }

  // Course filter dropdown
  const courseSelect = container.querySelector('#select-library-course-filter');
  if (courseSelect) {
    courseSelect.addEventListener('change', (e) => {
      selectedCourseFilter = e.target.value;
      refresh();
    });
  }

  // Sort dropdown
  const sortSelect = container.querySelector('#select-library-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      librarySortBy = e.target.value;
      refresh();
    });
  }

  // View mode toggle
  container.querySelectorAll('.btn-toggle-view').forEach(btn => {
    btn.addEventListener('click', (e) => {
      sound.playClick();
      libraryViewMode = e.currentTarget.dataset.view;
      refresh();
    });
  });

  // Star / Favorite toggle
  container.querySelectorAll('.btn-toggle-star').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      const fileId = e.currentTarget.dataset.fileId;
      state.toggleStarLibraryFile(fileId);
      refresh();
    });
  });

  // Preview file
  container.querySelectorAll('.btn-preview-file').forEach(btn => {
    btn.addEventListener('click', (e) => {
      sound.playClick();
      const fileId = e.currentTarget.dataset.fileId;
      openDocumentPreviewModal(fileId);
    });
  });

  // Share file
  container.querySelectorAll('.btn-share-file').forEach(btn => {
    btn.addEventListener('click', (e) => {
      sound.playClick();
      const fileId = e.currentTarget.dataset.fileId;
      openShareDocumentModal(fileId, () => {
        refresh();
      });
    });
  });

  // Download file
  container.querySelectorAll('.btn-download-file').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const fileId = e.currentTarget.dataset.fileId;
      const file = (state.data?.libraryFiles || []).find(f => f.id === fileId);
      downloadFileLocally(file);
    });
  });

  // Edit file
  container.querySelectorAll('.btn-edit-file').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      const fileId = e.currentTarget.dataset.fileId;
      openEditFileModal(fileId, refresh);
    });
  });

  // Delete file
  container.querySelectorAll('.btn-delete-file').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      const fileId = e.currentTarget.dataset.fileId;
      if (confirm('Delete this file from your local library?')) {
        state.deleteLibraryFile(fileId);
        refresh();
      }
    });
  });
}
