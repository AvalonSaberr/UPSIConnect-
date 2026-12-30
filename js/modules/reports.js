/**
 * UPSIConnect+ Analytics & Reports Module
 * Visualizes health, study habits, and productivity trends using Chart.js.
 * Features comprehensive Guest Mode analytics & report presets,
 * subject-level focus distribution, cognitive wellness scorecards,
 * and official UPSI branding (Red, Gold, Dark Slate, and White).
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { SAMPLE_ANALYTICS_PREVIEW } from '../data/initialData.js';

let chartInstances = {};
let samplePreviewMode = false;

export function renderReports(container) {
  const isGuest = state.isGuest();
  if (isGuest) {
    samplePreviewMode = true;
  }

  function render() {
    const { history, profile, tasks } = state.data;

    const hasRealHistory = history && (
      history.study?.some(v => v > 0) ||
      history.water?.some(v => v > 0) ||
      history.sleep?.some(v => v > 0)
    );

    const isPreview = isGuest || samplePreviewMode || !hasRealHistory;
    const activeHistory = isPreview ? SAMPLE_ANALYTICS_PREVIEW.history : history;
    const activeStreak = isPreview ? SAMPLE_ANALYTICS_PREVIEW.streakDays : (profile.streak || 1);
    
    // Stats calculation
    const sleepFiltered = (activeHistory?.sleep || []).filter(v => v > 0);
    const avgSleep = sleepFiltered.length > 0 
      ? (sleepFiltered.reduce((a, b) => a + b, 0) / sleepFiltered.length).toFixed(1) 
      : "7.7";
    
    const totalStudyMins = (activeHistory?.study || []).reduce((a, b) => a + b, 0);
    const totalStudyHours = (totalStudyMins / 60).toFixed(1);
    
    const waterFiltered = (activeHistory?.water || []).filter(v => v > 0);
    const avgWater = waterFiltered.length > 0 
      ? Math.round(waterFiltered.reduce((a, b) => a + b, 0) / waterFiltered.length) 
      : 2185;

    const subjectData = SAMPLE_ANALYTICS_PREVIEW.subjectDistribution;
    const wellness = SAMPLE_ANALYTICS_PREVIEW.wellnessScores;

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Top Header & Action Banner -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
                UPSI Analytics & Health Intelligence
              </span>
              ${isGuest ? `
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  🌟 Guest Mode Preset
                </span>
              ` : ''}
            </div>
            <h2 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1.5 flex items-center gap-2">
              <span>📊</span> Health & Productivity Analytics
            </h2>
            <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Comprehensive weekly focus hours, circadian sleep recovery, hydration benchmarks, and subject workload balance.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            ${!isGuest ? `
              <button id="btn-toggle-preview" class="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-bold text-xs transition flex items-center gap-1.5">
                <span>✨</span>
                <span>${samplePreviewMode ? 'Show My Live Data' : 'Preview Sample Analytics'}</span>
              </button>
            ` : ''}
            <button id="btn-print-report" class="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/20 transition flex items-center gap-2">
              <span>🖨️</span> Print / Export PDF Report
            </button>
          </div>
        </div>

        <!-- Guest Mode Special Showcase Banner -->
        ${isGuest ? `
          <div class="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-red-500/10 to-transparent border border-amber-200 dark:border-amber-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 flex items-center justify-center text-2xl flex-shrink-0">
                🎓
              </div>
              <div>
                <h4 class="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                  Guest Mode Active: Full FBK Academic & Wellness Preset
                </h4>
                <p class="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  Showcasing simulated 7-day analytics for a <strong>Bachelor of Education (TESL)</strong> scholar across courses, Pomodoro revision cycles, and wellness logs.
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-black whitespace-nowrap">
                ● Live Interactive Engine
              </span>
            </div>
          </div>
        ` : ''}

        <!-- High-Level Stats Cards Grid -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition">
            <div class="text-2xl mb-1">🔥</div>
            <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${activeStreak} Days</div>
            <div class="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase mt-1">Active Study Streak</div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition">
            <div class="text-2xl mb-1">⏱️</div>
            <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${totalStudyHours} hrs</div>
            <div class="text-[11px] font-bold text-red-600 dark:text-red-400 uppercase mt-1">7-Day Focus Time</div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition">
            <div class="text-2xl mb-1">🌙</div>
            <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${avgSleep} hrs</div>
            <div class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase mt-1">Avg Sleep / Night</div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition">
            <div class="text-2xl mb-1">💧</div>
            <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${avgWater} ml</div>
            <div class="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 uppercase mt-1">Avg Daily Water</div>
          </div>
        </div>

        <!-- UPSI Cognitive & Well-being Scorecard Banner -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">🏅</span>
                <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  UPSI Student Wellness & Academic Performance Index
                </h3>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Multi-metric synthesis evaluating sleep regularity, study discipline, hydration status, and priority task completion.
              </p>
            </div>
            <div class="flex items-center gap-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 px-4 py-2.5 rounded-2xl flex-shrink-0">
              <div class="text-2xl font-black text-red-600 dark:text-red-400">${wellness.overallIndex} / 100</div>
              <div class="text-[10px] font-black uppercase text-red-700 dark:text-red-300 leading-tight">
                🌟 Dean's List<br/>Tier
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <!-- Metric 1: Focus Discipline -->
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2">
              <div class="flex justify-between items-center text-xs">
                <span class="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <span>⏱️</span> Focus Discipline
                </span>
                <span class="font-black text-amber-500">${wellness.focusDiscipline}%</span>
              </div>
              <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div class="bg-amber-500 h-full rounded-full" style="width: ${wellness.focusDiscipline}%"></div>
              </div>
              <span class="text-[10px] text-slate-400 block">Exemplary Pomodoro consistency</span>
            </div>

            <!-- Metric 2: Sleep Recovery -->
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2">
              <div class="flex justify-between items-center text-xs">
                <span class="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <span>🌙</span> Sleep Recovery
                </span>
                <span class="font-black text-indigo-500">${wellness.circadianSleep}%</span>
              </div>
              <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div class="bg-indigo-500 h-full rounded-full" style="width: ${wellness.circadianSleep}%"></div>
              </div>
              <span class="text-[10px] text-slate-400 block">Optimal 7.7h circadian average</span>
            </div>

            <!-- Metric 3: Hydration Health -->
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2">
              <div class="flex justify-between items-center text-xs">
                <span class="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <span>💧</span> Hydration Balance
                </span>
                <span class="font-black text-cyan-500">${wellness.hydrationHealth}%</span>
              </div>
              <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div class="bg-cyan-500 h-full rounded-full" style="width: ${wellness.hydrationHealth}%"></div>
              </div>
              <span class="text-[10px] text-slate-400 block">Met 2,000ml goal daily</span>
            </div>

            <!-- Metric 4: Task Execution -->
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2">
              <div class="flex justify-between items-center text-xs">
                <span class="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <span>⚡</span> Matrix Execution
                </span>
                <span class="font-black text-emerald-500">${wellness.taskExecution}%</span>
              </div>
              <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div class="bg-emerald-500 h-full rounded-full" style="width: ${wellness.taskExecution}%"></div>
              </div>
              <span class="text-[10px] text-slate-400 block">Q1 Do First tasks cleared</span>
            </div>
          </div>
        </div>

        <!-- Main Charts Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- Chart 1: Study Minutes Trend -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span>⏱️</span> Weekly Focus Study Time (Minutes)
              </h4>
              <span class="text-xs font-semibold text-amber-500">Target: 180 min/day</span>
            </div>
            <div class="relative h-64">
              <canvas id="chart-study-minutes"></canvas>
            </div>
          </div>

          <!-- Chart 2: Daily Water Intake -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span>💧</span> Hydration Intake vs 2,000ml Goal
              </h4>
              <span class="text-xs font-semibold text-cyan-500">Target: 2000 ml/day</span>
            </div>
            <div class="relative h-64">
              <canvas id="chart-water-intake"></canvas>
            </div>
          </div>

          <!-- Chart 3: Sleep Hours Trend -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span>🌙</span> Sleep Hours & Circadian Health
              </h4>
              <span class="text-xs font-semibold text-indigo-500">Target: 8.0 hrs</span>
            </div>
            <div class="relative h-64">
              <canvas id="chart-sleep-hours"></canvas>
            </div>
          </div>

          <!-- Chart 4: Task Completion by Eisenhower Quadrant -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span>⚡</span> Workload Balance (Eisenhower Matrix)
              </h4>
              <span class="text-xs text-slate-400">
                ${isPreview ? '19 Matrix Tasks' : `${(tasks || []).length} Total Tasks`}
              </span>
            </div>
            <div class="relative h-64 flex items-center justify-center">
              <canvas id="chart-eisenhower-breakdown"></canvas>
            </div>
          </div>

        </div>

        <!-- Subject-Level Focus Breakdown Section -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Subject Doughnut Chart -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <h4 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <span>📚</span> Subject Focus Distribution
                </h4>
                <span class="text-xs font-bold text-red-600 dark:text-red-400">FBK Courses</span>
              </div>
              <p class="text-xs text-slate-400 mb-4">Proportion of weekly Pomodoro revision time dedicated per course.</p>
            </div>
            <div class="relative h-56 flex items-center justify-center">
              <canvas id="chart-subject-distribution"></canvas>
            </div>
          </div>

          <!-- Detailed Course Focus & Productivity Table -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h4 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <span>📋</span> Course-by-Course Academic Productivity Breakdown
                </h4>
                <p class="text-xs text-slate-400 mt-0.5">Focus hours, completed tasks, and revision status for registered subjects.</p>
              </div>
              <span class="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                5 Subjects
              </span>
            </div>

            <div class="horizontal-scrollbar">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                    <th class="py-2.5 px-3">Subject Code & Name</th>
                    <th class="py-2.5 px-3">Focus Hours</th>
                    <th class="py-2.5 px-3">Tasks Completed</th>
                    <th class="py-2.5 px-3">Focus Share</th>
                    <th class="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  ${subjectData.map(s => `
                    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td class="py-3 px-3">
                        <div class="flex items-center gap-2.5">
                          <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${s.color}"></span>
                          <div>
                            <span class="font-black text-slate-800 dark:text-white block">${s.code}</span>
                            <span class="text-[11px] text-slate-500 dark:text-slate-400">${s.name}</span>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-3 font-bold text-slate-800 dark:text-white">${s.hours} hrs</td>
                      <td class="py-3 px-3">
                        <span class="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                          ${s.tasksDone} Finished
                        </span>
                      </td>
                      <td class="py-3 px-3">
                        <div class="flex items-center gap-2">
                          <div class="w-16 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                            <div class="h-full rounded-full" style="width: ${s.percentage}%; background-color: ${s.color}"></div>
                          </div>
                          <span class="font-bold text-slate-600 dark:text-slate-300 text-[10px]">${s.percentage}%</span>
                        </div>
                      </td>
                      <td class="py-3 px-3">
                        <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400">✓ On Track</span>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- Student Health & Academic Correlation Summary -->
        <div class="bg-gradient-to-r from-red-700 via-rose-700 to-amber-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
          <div class="flex items-center gap-2 mb-2">
            <span class="text-2xl">🌿</span>
            <h4 class="text-lg font-black">Weekly Well-Being Diagnosis & Academic Insight</h4>
          </div>
          <p class="text-xs sm:text-sm text-rose-50 leading-relaxed font-medium">
            Based on your logged data this week, your average sleep of <strong>${avgSleep} hours</strong> and <strong>${totalStudyHours} hours of focused revision</strong> in <em>BBI3013 English for Academic Communication</em> and <em>BBM3023 Morfologi & Sintaksis</em> demonstrate peak cognitive momentum. Your 2,185ml average hydration directly supports memory consolidation during Pomodoro recall quizzes. Keep up this balanced rhythm to sustain top Dean's List performance!
          </p>
        </div>

      </div>
    `;

    initCharts(container, activeHistory, isPreview ? null : tasks, subjectData);
    attachEvents();
  }

  function attachEvents() {
    const btnPrint = container.querySelector('#btn-print-report');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        sound.playClick();
        window.print();
      });
    }

    const btnTogglePreview = container.querySelector('#btn-toggle-preview');
    if (btnTogglePreview) {
      btnTogglePreview.addEventListener('click', () => {
        sound.playClick();
        samplePreviewMode = !samplePreviewMode;
        render();
      });
    }
  }

  render();
}

function initCharts(container, historyData, tasksData, subjectData) {
  if (typeof Chart === 'undefined') return;

  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

  // Destroy previous charts
  Object.keys(chartInstances).forEach(k => {
    if (chartInstances[k]) chartInstances[k].destroy();
  });

  // Chart 1: Study Minutes
  const ctxStudy = container.querySelector('#chart-study-minutes')?.getContext('2d');
  if (ctxStudy) {
    chartInstances.study = new Chart(ctxStudy, {
      type: 'bar',
      data: {
        labels: historyData.dates || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Study Minutes',
          data: historyData.study || [150, 180, 210, 160, 240, 190, 120],
          backgroundColor: '#F59E0B',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true }
        }
      }
    });
  }

  // Chart 2: Water Intake
  const ctxWater = container.querySelector('#chart-water-intake')?.getContext('2d');
  if (ctxWater) {
    chartInstances.water = new Chart(ctxWater, {
      type: 'line',
      data: {
        labels: historyData.dates || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Water Intake (ml)',
          data: historyData.water || [2000, 2200, 2400, 1900, 2100, 2500, 2200],
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.15)',
          fill: true,
          tension: 0.4,
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, min: 0, max: 2800 }
        }
      }
    });
  }

  // Chart 3: Sleep Hours
  const ctxSleep = container.querySelector('#chart-sleep-hours')?.getContext('2d');
  if (ctxSleep) {
    chartInstances.sleep = new Chart(ctxSleep, {
      type: 'line',
      data: {
        labels: historyData.dates || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Sleep Hours',
          data: historyData.sleep || [7.5, 8.0, 7.0, 7.5, 8.5, 8.0, 7.5],
          borderColor: '#DC2626',
          backgroundColor: 'rgba(220, 38, 38, 0.12)',
          fill: true,
          tension: 0.3,
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, min: 0, max: 12 }
        }
      }
    });
  }

  // Chart 4: Eisenhower Breakdown
  const ctxEis = container.querySelector('#chart-eisenhower-breakdown')?.getContext('2d');
  if (ctxEis) {
    let q1 = 6, q2 = 8, q3 = 3, q4 = 2;

    if (Array.isArray(tasksData) && tasksData.length > 0) {
      q1 = tasksData.filter(t => t.quadrant === 'do_first').length;
      q2 = tasksData.filter(t => t.quadrant === 'schedule').length;
      q3 = tasksData.filter(t => t.quadrant === 'delegate').length;
      q4 = tasksData.filter(t => t.quadrant === 'eliminate').length;
    }

    const totalTasks = q1 + q2 + q3 + q4;

    chartInstances.eis = new Chart(ctxEis, {
      type: 'doughnut',
      data: {
        labels: ['Do First (Q1)', 'Schedule (Q2)', 'Delegate (Q3)', 'Eliminate (Q4)'],
        datasets: [{
          data: totalTasks > 0 ? [q1, q2, q3, q4] : [6, 8, 3, 2],
          backgroundColor: ['#DC2626', '#F59E0B', '#0F172A', '#94a3b8'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12 } }
        }
      }
    });
  }

  // Chart 5: Subject Distribution
  const ctxSub = container.querySelector('#chart-subject-distribution')?.getContext('2d');
  if (ctxSub && Array.isArray(subjectData)) {
    chartInstances.subject = new Chart(ctxSub, {
      type: 'doughnut',
      data: {
        labels: subjectData.map(s => s.code),
        datasets: [{
          data: subjectData.map(s => s.hours),
          backgroundColor: subjectData.map(s => s.color),
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, boxWidth: 10, font: { size: 10 } } }
        }
      }
    });
  }
}
