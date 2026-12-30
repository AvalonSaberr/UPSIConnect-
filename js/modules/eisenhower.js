/**
 * UPSIConnect+ Eisenhower Matrix Module
 * Task & Workload Prioritization Framework for Academic Balance.
 * Starts with clean slate (no forced presets) so students manage their own real assignments.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';

export function renderEisenhower(container) {
  const tasks = state.data.tasks || [];

  // Filter tasks into quadrants
  const doFirst = tasks.filter(t => t.quadrant === 'do_first');
  const schedule = tasks.filter(t => t.quadrant === 'schedule');
  const delegate = tasks.filter(t => t.quadrant === 'delegate');
  const eliminate = tasks.filter(t => t.quadrant === 'eliminate');

  container.innerHTML = `
    <div class="space-y-6 sm:space-y-8 animate-scaleUp">
      
      <!-- Top Header & Add Task Trigger -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white flex items-center gap-3">
            <span>⚡</span> The Eisenhower Matrix
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize university coursework and reduce cognitive overload by prioritizing urgency vs. importance.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onclick="window.navigateToTab('checklists')"
            class="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-red-400 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm shadow-sm transition flex items-center gap-2"
          >
            <span>☑️</span> Custom Checklists
          </button>
          <button id="btn-open-add-task-modal" class="px-5 py-2.5 rounded-2xl card-gradient hover:opacity-90 text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2">
            <span>➕</span> Add New Task
          </button>
        </div>
      </div>

      <!-- 4 Quadrants Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <!-- Quadrant 1: DO FIRST (Urgent & Important) -->
        <div class="bg-red-50/50 dark:bg-red-950/20 rounded-3xl p-5 sm:p-6 border-2 border-red-200 dark:border-red-900/50 shadow-sm space-y-3">
          <div class="flex justify-between items-center mb-2">
            <div class="flex items-center gap-2.5">
              <span class="p-2 rounded-xl bg-red-100 dark:bg-red-900/60 text-red-600 dark:text-red-300 text-lg">🔥</span>
              <div>
                <h3 class="font-black text-sm sm:text-base text-red-900 dark:text-red-200">1. DO FIRST</h3>
                <p class="text-[11px] text-red-700/80 dark:text-red-400 font-bold">Urgent & Important (Due within 48h)</p>
              </div>
            </div>
            <span class="text-xs font-black text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/60 px-2.5 py-1 rounded-full">
              ${doFirst.filter(t => !t.completed).length} Pending
            </span>
          </div>

          <div class="space-y-3 min-h-[140px]">
            ${renderTaskList(doFirst, 'do_first')}
          </div>
        </div>

        <!-- Quadrant 2: SCHEDULE (Not Urgent & Important) -->
        <div class="bg-amber-50/50 dark:bg-amber-950/20 rounded-3xl p-5 sm:p-6 border-2 border-amber-200 dark:border-amber-900/50 shadow-sm space-y-3">
          <div class="flex justify-between items-center mb-2">
            <div class="flex items-center gap-2.5">
              <span class="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300 text-lg">📅</span>
              <div>
                <h3 class="font-black text-sm sm:text-base text-amber-900 dark:text-amber-200">2. SCHEDULE</h3>
                <p class="text-[11px] text-amber-700/80 dark:text-amber-400 font-bold">Not Urgent, but Important (Plan time)</p>
              </div>
            </div>
            <span class="text-xs font-black text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-2.5 py-1 rounded-full">
              ${schedule.filter(t => !t.completed).length} Pending
            </span>
          </div>

          <div class="space-y-3 min-h-[140px]">
            ${renderTaskList(schedule, 'schedule')}
          </div>
        </div>

        <!-- Quadrant 3: DELEGATE / QUICK (Urgent & Not Important) -->
        <div class="bg-yellow-50/50 dark:bg-yellow-950/20 rounded-3xl p-5 sm:p-6 border-2 border-yellow-200 dark:border-yellow-900/50 shadow-sm space-y-3">
          <div class="flex justify-between items-center mb-2">
            <div class="flex items-center gap-2.5">
              <span class="p-2 rounded-xl bg-yellow-100 dark:bg-yellow-900/60 text-yellow-700 dark:text-yellow-300 text-lg">🤝</span>
              <div>
                <h3 class="font-black text-sm sm:text-base text-yellow-900 dark:text-yellow-200">3. DELEGATE / QUICK</h3>
                <p class="text-[11px] text-yellow-700/80 dark:text-yellow-400 font-bold">Urgent, but Low Priority (Batch or share)</p>
              </div>
            </div>
            <span class="text-xs font-black text-yellow-700 dark:text-yellow-300 bg-yellow-100 dark:bg-yellow-900/60 px-2.5 py-1 rounded-full">
              ${delegate.filter(t => !t.completed).length} Pending
            </span>
          </div>

          <div class="space-y-3 min-h-[140px]">
            ${renderTaskList(delegate, 'delegate')}
          </div>
        </div>

        <!-- Quadrant 4: ELIMINATE (Not Urgent & Not Important) -->
        <div class="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-5 sm:p-6 border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div class="flex justify-between items-center mb-2">
            <div class="flex items-center gap-2.5">
              <span class="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-lg">🗑️</span>
              <div>
                <h3 class="font-black text-sm sm:text-base text-slate-800 dark:text-white">4. ELIMINATE</h3>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 font-bold">Not Urgent & Not Important (Limit/Drop)</p>
              </div>
            </div>
            <span class="text-xs font-black text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 px-2.5 py-1 rounded-full">
              ${eliminate.filter(t => !t.completed).length} Items
            </span>
          </div>

          <div class="space-y-3 min-h-[140px]">
            ${renderTaskList(eliminate, 'eliminate')}
          </div>
        </div>

      </div>

      <!-- Add Task Modal -->
      <div id="add-task-modal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-scaleUp">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-base font-black text-slate-800 dark:text-white">Add Eisenhower Task</h3>
            <button id="btn-close-task-modal" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold">✕</button>
          </div>

          <form id="form-add-task" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Task Title / Assignment Name *</label>
              <input type="text" id="task-input-title" required placeholder="e.g. Submit BBI3013 Lesson Plan on MyGuru" class="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-red-500 outline-none">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Subject / Course</label>
                <input type="text" id="task-input-subject" placeholder="e.g. BBI3013 (FBK)" class="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Due Date</label>
                <input type="date" id="task-input-due" value="${new Date().toISOString().split('T')[0]}" class="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white outline-none">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Eisenhower Quadrant Priority *</label>
              <select id="task-input-quadrant" class="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white outline-none">
                <option value="do_first">🔥 1. Do First (Urgent & Important)</option>
                <option value="schedule">📅 2. Schedule (Not Urgent & Important)</option>
                <option value="delegate">🤝 3. Delegate / Quick (Urgent & Not Important)</option>
                <option value="eliminate">🗑️ 4. Eliminate (Not Urgent & Not Important)</option>
              </select>
            </div>

            <button type="submit" class="w-full py-3 card-gradient text-white font-black text-xs rounded-xl shadow-md transition mt-2">
              Save Task & Earn XP
            </button>
          </form>
        </div>
      </div>

    </div>
  `;

  attachEisenhowerEvents(container);
}

function renderTaskList(list, quadrant) {
  if (!list || list.length === 0) {
    return `
      <div class="text-center py-6 border border-dashed border-slate-200 dark:border-slate-700/60 rounded-2xl">
        <p class="text-xs text-slate-400 font-medium">No tasks in this quadrant.</p>
      </div>
    `;
  }

  return list.map(t => `
    <div class="bg-white dark:bg-slate-800 p-3.5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-start justify-between gap-3 group hover:shadow transition ${t.completed ? 'opacity-60 line-through' : ''}">
      <div class="flex items-start gap-3">
        <input type="checkbox" class="task-checkbox mt-0.5 w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer" data-id="${t.id}" ${t.completed ? 'checked' : ''}>
        <div>
          <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-white leading-tight block">
            ${t.title}
          </span>
          <div class="flex items-center gap-2 text-[10px] text-slate-400 mt-1 flex-wrap">
            <span class="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-bold">${t.subject || t.category || 'BBI3013 Academic'}</span>
            <span>📅 ${t.dueDate || 'Today'}</span>
            <span class="font-bold text-yellow-500">+${t.xpReward || 40} XP</span>
          </div>
        </div>
      </div>

      <!-- Quick Move / Delete Actions -->
      <div class="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
        <select class="task-move-select text-[10px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1 text-slate-600 dark:text-slate-300 outline-none font-bold" data-id="${t.id}" title="Move Quadrant">
          <option value="do_first" ${quadrant === 'do_first' ? 'selected' : ''}>Q1</option>
          <option value="schedule" ${quadrant === 'schedule' ? 'selected' : ''}>Q2</option>
          <option value="delegate" ${quadrant === 'delegate' ? 'selected' : ''}>Q3</option>
          <option value="eliminate" ${quadrant === 'eliminate' ? 'selected' : ''}>Q4</option>
        </select>
        <button class="task-delete-btn p-1 text-slate-400 hover:text-red-500 transition text-xs font-bold" data-id="${t.id}" title="Delete Task">
          ✕
        </button>
      </div>
    </div>
  `).join('');
}

function attachEisenhowerEvents(container) {
  const modal = container.querySelector('#add-task-modal');
  const btnOpenModal = container.querySelector('#btn-open-add-task-modal');
  const btnCloseModal = container.querySelector('#btn-close-task-modal');
  const form = container.querySelector('#form-add-task');

  if (btnOpenModal) {
    btnOpenModal.addEventListener('click', () => {
      sound.playClick();
      modal.classList.remove('hidden');
    });
  }

  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = container.querySelector('#task-input-title').value.trim();
      const subject = container.querySelector('#task-input-subject').value.trim() || 'BBI3013 English for Academic Communication';
      const dueDate = container.querySelector('#task-input-due').value;
      const quadrant = container.querySelector('#task-input-quadrant').value;

      if (title) {
        state.addTask({ title, subject, dueDate, quadrant });
        modal.classList.add('hidden');
        form.reset();
        renderEisenhower(container);
      }
    });
  }

  // Toggle completion
  container.querySelectorAll('.task-checkbox').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const id = e.currentTarget.dataset.id;
      state.toggleTaskCompleted(id);
      renderEisenhower(container);
    });
  });

  // Move quadrant
  container.querySelectorAll('.task-move-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const id = e.currentTarget.dataset.id;
      const newQuad = e.currentTarget.value;
      state.updateTaskQuadrant(id, newQuad);
      renderEisenhower(container);
    });
  });

  // Delete task
  container.querySelectorAll('.task-delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      sound.playClick();
      state.deleteTask(id);
      renderEisenhower(container);
    });
  });
}
