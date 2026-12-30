/**
 * UPSIConnect+ Academic Calendar Module
 * Provides official semester milestones, PDF Academic Calendar upload/viewer,
 * custom student date management, and quick portal launch to MyGuru (https://myguru.upsi.edu.my/users/auth/login).
 * Adheres to UPSI theme (Red, Gold, Dark Slate, and White).
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';
export function renderCalendar(container) {
  function render() {
    const { academicDates, calendarPdf } = state.data;
    const activeDates = academicDates || [];

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Header Banner with MyGuru Launch & PDF Upload -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="space-y-2 max-w-xl">
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
                🗓️ University Schedule & Sync
              </span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('calendarTitle')}</h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">${t('calendarSubtitle')}</p>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-wrap items-center gap-3">
            <a href="https://myguru.upsi.edu.my/users/auth/login" target="_blank" rel="noopener noreferrer" 
              class="py-3 px-5 rounded-2xl bg-white text-red-700 hover:bg-rose-50 text-xs font-black shadow-lg shadow-red-900/20 transition flex items-center gap-2">
              <span>🚀</span>
              <span>${t('openMyGuru')}</span>
            </a>

            <label class="py-3 px-5 rounded-2xl bg-black/30 hover:bg-black/40 text-white text-xs font-black border border-white/20 transition flex items-center gap-2 cursor-pointer">
              <span>📄</span>
              <span>${t('uploadCalendarPdf')}</span>
              <input type="file" id="input-upload-cal-pdf" accept="application/pdf" class="hidden" />
            </label>
          </div>
        </div>

        <!-- ============================================================== -->
        <!-- PDF ACADEMIC CALENDAR VIEWER DOCK                              -->
        <!-- ============================================================== -->
        ${calendarPdf ? `
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">📄</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">Uploaded Academic Calendar (PDF)</h3>
              </div>
              <button id="btn-remove-cal-pdf" class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline">
                Remove PDF ✕
              </button>
            </div>
            
            <div class="w-full h-96 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
              <iframe src="${calendarPdf}" class="w-full h-full" title="Academic Calendar PDF"></iframe>
            </div>
          </div>
        ` : `
          <div class="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
            <span class="text-4xl">🗓️</span>
            <div>
              <h4 class="text-sm font-black text-slate-800 dark:text-white">Upload Your UPSI Academic Calendar PDF</h4>
              <p class="text-xs text-slate-400 mt-0.5">Keep the university calendar handy to track semester breaks, exam weeks, and grade releases.</p>
            </div>
            <label class="inline-flex items-center gap-2 py-2 px-5 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 font-bold text-xs hover:bg-red-100 transition cursor-pointer">
              <span>📤</span>
              <span>Upload PDF Document</span>
              <input type="file" id="input-upload-cal-pdf-drop" accept="application/pdf" class="hidden" />
            </label>
          </div>
        `}

        <!-- ============================================================== -->
        <!-- KEY SEMESTER MILESTONES & CUSTOM DATES                         -->
        <!-- ============================================================== -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <span class="text-xl">📌</span>
              <div>
                <h3 class="text-base font-black text-slate-900 dark:text-white">Semester Milestones & Deadlines</h3>
                <p class="text-xs text-slate-400">Manage your course milestones, exam dates, and semester schedules.</p>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <button id="btn-show-add-date-modal" class="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
                <span>➕</span>
                <span>Add Key Date</span>
              </button>
              <span class="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                ${activeDates.length} Dates
              </span>
            </div>
          </div>

          ${activeDates.length === 0 ? `
            <div class="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700 space-y-3">
              <span class="text-4xl">🗓️</span>
              <h4 class="text-sm font-bold text-slate-700 dark:text-slate-200">No Milestones Added Yet</h4>
              <p class="text-xs text-slate-400 max-w-md mx-auto">
                Add your personal assignment deadlines, exam weeks, and course milestones using the button below.
              </p>
              <div class="flex justify-center gap-3 pt-2">
                <button id="btn-empty-add-date" class="py-2 px-5 rounded-xl bg-red-600 text-white text-xs font-bold shadow hover:bg-red-700 transition">
                  ➕ Add First Milestone
                </button>
              </div>
            </div>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${activeDates.map(d => `
                <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2 relative group">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${d.badgeColor || 'bg-red-600 text-white'}">
                      ${d.category || 'Academic'}
                    </span>
                    <span class="text-xs font-bold text-slate-400">${d.date}</span>
                  </div>
                  <h4 class="text-sm font-black text-slate-900 dark:text-white leading-snug">${d.title}</h4>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    Academic deadline / semester requirement.
                  </p>

                  ${d.id ? `
                    <button data-delete-date="${d.id}" class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-xs text-red-500 hover:text-red-700 font-bold transition p-1" title="Delete date">
                      ✕
                    </button>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- Add Custom Date Modal -->
        <div id="add-date-modal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scaleUp">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>📌</span> Add Academic Milestone
              </h3>
              <button id="btn-close-date-modal" class="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>

            <form id="form-add-academic-date" class="space-y-4 text-left">
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Milestone Title</label>
                <input type="text" id="input-date-title" placeholder="e.g. Software Engineering Group Presentation" required
                  class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none" />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Date / Period</label>
                  <input type="text" id="input-date-val" placeholder="e.g. 24 Oct 2026" required
                    class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none" />
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Category</label>
                  <select id="input-date-cat" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none">
                    <option value="Assignment">Assignment</option>
                    <option value="Exam">Exam / Quiz</option>
                    <option value="Presentation">Presentation</option>
                    <option value="Break">Break / Holiday</option>
                    <option value="Event">Event</option>
                  </select>
                </div>
              </div>

              <div class="flex justify-end gap-2 pt-2">
                <button type="button" id="btn-cancel-date-modal" class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200">
                  Cancel
                </button>
                <button type="submit" class="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/20">
                  Save Milestone
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Official UPSI Portals & Quick Links Hub -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <span>🌐</span>
                <span>${t('upsiOfficialPortals') || 'Official UPSI Portals & Services'}</span>
              </h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                ${t('upsiOfficialPortalsDesc') || 'Direct one-click access to official university learning systems, student portals, and counseling.'}
              </p>
            </div>
            <span class="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-2.5 py-1 rounded-full border border-red-200/60 dark:border-red-900/60">
              Direct Redirection
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <!-- 1. MyGURU Portal -->
            <a href="https://myguru.upsi.edu.my/users/auth/login" target="_blank" rel="noopener noreferrer" 
              class="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-red-500 hover:shadow-md transition group flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center text-2xl group-hover:scale-110 transition flex-shrink-0">
                🎓
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${t('portalMyGuru') || 'MyGURU Portal'}</h4>
                  <span class="text-[10px] text-red-500 font-bold">↗</span>
                </div>
                <p class="text-[10px] text-slate-400 truncate">${t('portalMyGuruDesc') || 'Lecture notes, quizzes & Turnitin'}</p>
                <span class="text-[9px] font-mono text-red-600/80 dark:text-red-400/80 block mt-0.5">myguru.upsi.edu.my</span>
              </div>
            </a>

            <!-- 2. MyUPSIStudent Portal -->
            <a href="https://myguru.upsi.edu.my/users/auth/login" target="_blank" rel="noopener noreferrer" 
              class="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500 hover:shadow-md transition group flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl group-hover:scale-110 transition flex-shrink-0">
                👨‍🎓
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${t('portalMyUpsiStudent') || 'MyUPSIStudent Portal'}</h4>
                  <span class="text-[10px] text-indigo-500 font-bold">↗</span>
                </div>
                <p class="text-[10px] text-slate-400 truncate">${t('portalMyUpsiStudentDesc') || 'Course registration & academic records'}</p>
                <span class="text-[9px] font-mono text-indigo-600/80 dark:text-indigo-400/80 block mt-0.5">myguru.upsi.edu.my</span>
              </div>
            </a>

            <!-- 3. Unit Kaunseling UPSI -->
            <a href="https://kaunseling.upsi.edu.my" target="_blank" rel="noopener noreferrer" 
              class="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-500 hover:shadow-md transition group flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl group-hover:scale-110 transition flex-shrink-0">
                💚
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${t('portalUnitKaunseling') || 'Unit Kaunseling UPSI'}</h4>
                  <span class="text-[10px] text-emerald-500 font-bold">↗</span>
                </div>
                <p class="text-[10px] text-slate-400 truncate">${t('portalUnitKaunselingDesc') || 'Confidential student counseling'}</p>
                <span class="text-[9px] font-mono text-emerald-600/80 dark:text-emerald-400/80 block mt-0.5">kaunseling.upsi.edu.my</span>
              </div>
            </a>

            <!-- 4. UPSI Main Portal -->
            <a href="https://upsi.edu.my" target="_blank" rel="noopener noreferrer" 
              class="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-amber-500 hover:shadow-md transition group flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center text-2xl group-hover:scale-110 transition flex-shrink-0">
                🏛️
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${t('portalUpsiMain') || 'UPSI Main Portal'}</h4>
                  <span class="text-[10px] text-amber-500 font-bold">↗</span>
                </div>
                <p class="text-[10px] text-slate-400 truncate">${t('portalUpsiMainDesc') || 'Official news & circulars'}</p>
                <span class="text-[9px] font-mono text-amber-600/80 dark:text-amber-400/80 block mt-0.5">upsi.edu.my</span>
              </div>
            </a>

            <!-- 5. Pusat Kesihatan PKU -->
            <a href="https://pku.upsi.edu.my" target="_blank" rel="noopener noreferrer" 
              class="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-teal-500 hover:shadow-md transition group flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center text-2xl group-hover:scale-110 transition flex-shrink-0">
                🏥
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <h4 class="text-xs font-black text-slate-900 dark:text-white truncate">${t('portalPku') || 'Pusat Kesihatan PKU'}</h4>
                  <span class="text-[10px] text-teal-500 font-bold">↗</span>
                </div>
                <p class="text-[10px] text-slate-400 truncate">${t('portalPkuDesc') || 'Student clinic appointments'}</p>
                <span class="text-[9px] font-mono text-teal-600/80 dark:text-teal-400/80 block mt-0.5">pku.upsi.edu.my</span>
              </div>
            </a>
          </div>
        </div>

      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    const handlePdfFile = (file) => {
      if (file && file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = (e) => {
          state.setCalendarPdf(e.target.result);
          sound.playSuccess();
          render();
        };
        reader.readAsDataURL(file);
      }
    };

    const inputUpload = container.querySelector('#input-upload-cal-pdf');
    if (inputUpload) {
      inputUpload.addEventListener('change', (e) => handlePdfFile(e.target.files[0]));
    }

    const inputUploadDrop = container.querySelector('#input-upload-cal-pdf-drop');
    if (inputUploadDrop) {
      inputUploadDrop.addEventListener('change', (e) => handlePdfFile(e.target.files[0]));
    }

    const btnRemovePdf = container.querySelector('#btn-remove-cal-pdf');
    if (btnRemovePdf) {
      btnRemovePdf.addEventListener('click', () => {
        state.setCalendarPdf(null);
        render();
      });
    }

    // Modal controls for adding custom date
    const modal = container.querySelector('#add-date-modal');
    const openModalBtn = container.querySelector('#btn-show-add-date-modal');
    const emptyAddBtn = container.querySelector('#btn-empty-add-date');
    const closeModalBtn = container.querySelector('#btn-close-date-modal');
    const cancelModalBtn = container.querySelector('#btn-cancel-date-modal');
    const form = container.querySelector('#form-add-academic-date');

    const openModal = () => {
      if (modal) modal.classList.remove('hidden');
    };
    const closeModal = () => {
      if (modal) modal.classList.add('hidden');
    };

    if (openModalBtn) openModalBtn.addEventListener('click', openModal);
    if (emptyAddBtn) emptyAddBtn.addEventListener('click', openModal);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = container.querySelector('#input-date-title')?.value.trim();
        const date = container.querySelector('#input-date-val')?.value.trim();
        const category = container.querySelector('#input-date-cat')?.value || 'Academic';

        if (title && date) {
          let badgeColor = 'bg-red-600 text-white';
          if (category === 'Break') badgeColor = 'bg-amber-500 text-white';
          if (category === 'Exam') badgeColor = 'bg-red-700 text-white';
          if (category === 'Presentation') badgeColor = 'bg-indigo-600 text-white';
          if (category === 'Event') badgeColor = 'bg-slate-800 text-white';

          state.addAcademicDate({
            title,
            date,
            category,
            badgeColor
          });
          sound.playSuccess();
          closeModal();
          render();
        }
      });
    }

    // Delete custom date handler
    container.querySelectorAll('[data-delete-date]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.deleteDate;
        state.deleteAcademicDate(id);
        sound.playClick();
        render();
      });
    });
  }

  render();
}
