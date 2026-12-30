/**
 * UPSIConnect+ Academic Timetable Module
 * Supports clean slate schedule builder (no mandatory presets),
 * official PDF Timetable upload & interactive embedded preview,
 * and live dashboard synchronization.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';

let activeDayFilter = 'All';

export function renderTimetable(container) {
  const { timetable, timetablePdf } = state.data;

  function render() {
    const days = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentClasses = timetable || [];
    const filteredClasses = currentClasses.filter(c => activeDayFilter === 'All' || c.day.toLowerCase() === activeDayFilter.toLowerCase());

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Header Banner -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="space-y-2 max-w-xl">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              📅 DIY Semester Schedule
            </span>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('timetableTitle')}</h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
              Build your custom weekly class timetable or upload your official MyGuru schedule PDF.
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-wrap gap-2.5">
            <label class="py-2.5 px-4 rounded-2xl bg-white text-red-700 hover:bg-yellow-50 text-xs font-black shadow-md cursor-pointer transition flex items-center gap-2">
              <span>📄</span>
              <span>Upload MyGuru PDF</span>
              <input type="file" id="input-upload-tt-pdf" accept="application/pdf" class="hidden" />
            </label>
            <button id="btn-add-class-modal" class="py-2.5 px-4 rounded-2xl bg-black/40 hover:bg-black/50 text-white text-xs font-black border border-white/20 transition flex items-center gap-1.5">
              <span>➕</span>
              <span>${t('addClass')}</span>
            </button>
          </div>
        </div>

        <!-- ============================================================== -->
        <!-- PDF TIMETABLE PREVIEW ACCORDION / VIEWER DOCK                  -->
        <!-- ============================================================== -->
        ${timetablePdf ? `
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">📄</span>
                <h3 class="text-sm font-black text-slate-900 dark:text-white">Uploaded Official UPSI Timetable (PDF)</h3>
              </div>
              <button id="btn-remove-tt-pdf" class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline">
                Remove PDF ✕
              </button>
            </div>
            
            <div class="w-full h-96 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
              <iframe src="${timetablePdf}" class="w-full h-full" title="Uploaded Timetable PDF"></iframe>
            </div>
          </div>
        ` : `
          <div class="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
            <span class="text-4xl">📎</span>
            <div>
              <h4 class="text-sm font-black text-slate-800 dark:text-white">Have your official MyGuru / UPSI Timetable PDF?</h4>
              <p class="text-xs text-slate-400 mt-0.5">Upload your PDF to view your schedule seamlessly inside the app.</p>
            </div>
            <label class="inline-flex items-center gap-2 py-2 px-5 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold text-xs hover:bg-red-100 transition cursor-pointer">
              <span>📤</span>
              <span>Upload PDF Schedule</span>
              <input type="file" id="input-upload-tt-pdf-drop" accept="application/pdf" class="hidden" />
            </label>
          </div>
        `}

        <!-- Day Filter Tabs -->
        <div class="flex items-center justify-between gap-4">
          <div class="horizontal-scrollbar flex items-center gap-1.5 pb-2">
            ${days.map(d => `
              <button class="day-filter-btn px-4 py-2 rounded-2xl text-xs font-black transition flex-shrink-0 ${activeDayFilter === d ? 'bg-red-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'}" data-day="${d}">
                ${d}
              </button>
            `).join('')}
          </div>

          <span class="text-xs font-bold text-slate-400 hidden sm:block">
            ${filteredClasses.length} Classes Added
          </span>
        </div>

        <!-- ============================================================== -->
        <!-- CLASS SCHEDULE CARDS GRID                                      -->
        <!-- ============================================================== -->
        ${filteredClasses.length > 0 ? `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            ${filteredClasses.map(c => `
              <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
                
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase text-white" style="background-color: ${c.color || '#DC2626'}">
                      ${c.day}
                    </span>
                    <button class="btn-delete-class text-slate-400 hover:text-red-500 text-xs font-bold transition" data-class-id="${c.id}" title="Delete Class">
                      ✕
                    </button>
                  </div>

                  <div>
                    <h4 class="text-sm font-black text-slate-900 dark:text-white leading-snug">
                      ${c.code ? `${c.code} - ` : ''}${c.name || c.subject || 'Course'}
                    </h4>
                    <div class="text-xs text-slate-500 dark:text-slate-400 space-y-1 mt-2 font-medium">
                      <p class="flex items-center gap-1.5">
                        <span>⏰</span> <span>${c.timeStart} - ${c.timeEnd}</span>
                      </p>
                      <p class="flex items-center gap-1.5">
                        <span>📍</span> <span>${c.venue || 'KSAJ Campus'}</span>
                      </p>
                      <p class="flex items-center gap-1.5">
                        <span>👨‍🏫</span> <span>${c.lecturer || 'Lecturer / Tutor'}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-bold">
                  <span>Course Sync Active</span>
                  <span class="text-emerald-500">● Live</span>
                </div>

              </div>
            `).join('')}
          </div>
        ` : `
          <div class="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <span class="text-4xl">📅</span>
            <div>
              <h4 class="text-base font-black text-slate-800 dark:text-white">Your Timetable is Empty</h4>
              <p class="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                Add your lectures, tutorials, and lab sessions, or upload your official semester PDF schedule to keep track of your weekly schedule.
              </p>
            </div>
            <button id="btn-add-class-empty" class="py-2.5 px-6 rounded-2xl card-gradient text-white text-xs font-black shadow-md hover:scale-105 transition">
              ➕ Add First Class
            </button>
          </div>
        `}

        <!-- Add Class Modal -->
        <div id="add-class-modal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scaleUp">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-black text-slate-900 dark:text-white">${t('addClass')}</h3>
              <button id="btn-close-class-modal" class="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>

            <form id="form-add-class" class="space-y-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Day of Week</label>
                <select id="input-class-day" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                </select>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Course Code</label>
                  <input type="text" id="input-class-code" required placeholder="e.g. BBI3013" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Course Name</label>
                  <input type="text" id="input-class-name" required placeholder="e.g. English for Academic Communication" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Start Time</label>
                  <input type="time" id="input-class-start" value="08:00" required class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">End Time</label>
                  <input type="time" id="input-class-end" value="10:00" required class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Venue (KSAJ / KSAS)</label>
                <input type="text" id="input-class-venue" required placeholder="e.g. Dewan Kuliah 1, KSAJ" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Lecturer / Tutor</label>
                <input type="text" id="input-class-lecturer" placeholder="e.g. Dr. Elizabeth" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
              </div>

              <button type="submit" class="w-full py-3 rounded-2xl card-gradient text-white text-xs font-black shadow-lg shadow-red-600/30 transition">
                Add Class to Timetable
              </button>
            </form>
          </div>
        </div>

      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    container.querySelectorAll('.day-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        activeDayFilter = btn.dataset.day;
        render();
      });
    });

    container.querySelectorAll('.btn-delete-class').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.classId;
        sound.playClick();
        state.deleteClass(id);
        render();
      });
    });

    const handlePdfFile = (file) => {
      if (file && file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = (e) => {
          state.setTimetablePdf(e.target.result);
          sound.playSuccess();
          render();
        };
        reader.readAsDataURL(file);
      }
    };

    const inputUpload = container.querySelector('#input-upload-tt-pdf');
    if (inputUpload) {
      inputUpload.addEventListener('change', (e) => handlePdfFile(e.target.files[0]));
    }

    const inputUploadDrop = container.querySelector('#input-upload-tt-pdf-drop');
    if (inputUploadDrop) {
      inputUploadDrop.addEventListener('change', (e) => handlePdfFile(e.target.files[0]));
    }

    const btnRemovePdf = container.querySelector('#btn-remove-tt-pdf');
    if (btnRemovePdf) {
      btnRemovePdf.addEventListener('click', () => {
        state.setTimetablePdf(null);
        render();
      });
    }

    // Modal
    const modal = container.querySelector('#add-class-modal');
    const btnOpenModal = container.querySelector('#btn-add-class-modal');
    const btnOpenEmpty = container.querySelector('#btn-add-class-empty');
    const btnCloseModal = container.querySelector('#btn-close-class-modal');
    const form = container.querySelector('#form-add-class');

    const openModal = () => {
      sound.playClick();
      if (modal) modal.classList.remove('hidden');
    };

    if (btnOpenModal) btnOpenModal.addEventListener('click', openModal);
    if (btnOpenEmpty) btnOpenEmpty.addEventListener('click', openModal);

    if (btnCloseModal && modal) {
      btnCloseModal.addEventListener('click', () => modal.classList.add('hidden'));
    }

    if (form && modal) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const day = container.querySelector('#input-class-day').value;
        const code = container.querySelector('#input-class-code').value;
        const name = container.querySelector('#input-class-name').value;
        const timeStart = container.querySelector('#input-class-start').value;
        const timeEnd = container.querySelector('#input-class-end').value;
        const venue = container.querySelector('#input-class-venue').value;
        const lecturer = container.querySelector('#input-class-lecturer').value;

        const colors = ['#DC2626', '#B45309', '#047857', '#4338CA', '#D97706', '#991B1B'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        state.addClass({
          day,
          code,
          name,
          timeStart,
          timeEnd,
          venue,
          lecturer,
          color: randomColor
        });

        sound.playSuccess();
        modal.classList.add('hidden');
        render();
      });
    }
  }

  render();
}
