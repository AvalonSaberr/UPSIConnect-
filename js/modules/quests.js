/**
 * UPSIConnect+ Quests & Challenges Engine
 * Manages extensive Daily, Weekly, and Monthly quests offering XP, UPSI Coins,
 * and unlockable cosmetic trophies (medals, titles, borders).
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';

let activeQuestTab = 'daily'; // 'daily', 'weekly', 'monthly', 'all'

export function renderQuests(container) {
  function render() {
    const quests = state.data.quests || [];
    const filteredQuests = quests.filter(q => {
      if (activeQuestTab === 'all') return true;
      return q.type === activeQuestTab;
    });

    const claimedCount = quests.filter(q => q.claimed).length;

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Header Banner -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="space-y-2 max-w-xl">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              🎯 Gamified Missions & Challenges
            </span>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('questsTitle')}</h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">
              Complete wellness tasks, Pomodoro focus sprints, and consistency missions to earn UPSI coins and unlock prestigious medals.
            </p>
          </div>

          <div class="flex flex-wrap gap-2.5">
            <button id="btn-open-custom-quest-modal" class="py-2.5 px-4 rounded-2xl bg-white text-red-700 hover:bg-yellow-50 text-xs font-black shadow-md transition flex items-center gap-1.5">
              <span>➕</span>
              <span>${t('customQuestBtn')}</span>
            </button>
          </div>
        </div>

        <!-- Frequency Tabs (Daily / Weekly / Monthly) -->
        <div class="flex items-center justify-between gap-4">
          <div class="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button class="quest-tab-btn py-2 px-5 rounded-xl text-xs font-black transition ${activeQuestTab === 'daily' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500'}" data-tab="daily">
              ⚡ Daily Quests (${quests.filter(q => q.type === 'daily').length})
            </button>
            <button class="quest-tab-btn py-2 px-5 rounded-xl text-xs font-black transition ${activeQuestTab === 'weekly' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500'}" data-tab="weekly">
              📅 Weekly (${quests.filter(q => q.type === 'weekly').length})
            </button>
            <button class="quest-tab-btn py-2 px-5 rounded-xl text-xs font-black transition ${activeQuestTab === 'monthly' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500'}" data-tab="monthly">
              🏆 Monthly (${quests.filter(q => q.type === 'monthly').length})
            </button>
          </div>

          <span class="text-xs font-bold text-slate-400 hidden sm:block">
            ${claimedCount} of ${quests.length} Completed
          </span>
        </div>

        <!-- ============================================================== -->
        <!-- QUESTS LIST CARDS                                              -->
        <!-- ============================================================== -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          ${filteredQuests.map(q => {
            const isDone = q.completed || q.progress >= q.target;
            const isClaimed = q.claimed;
            const pct = Math.min(100, Math.round((q.progress / q.target) * 100));

            return `
              <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4 ${isClaimed ? 'opacity-70 bg-slate-50/50 dark:bg-slate-900/50' : ''}">
                
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        q.difficulty === 'hard' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' :
                        q.difficulty === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300'
                      }">
                        ${q.type} • ${q.difficulty}
                      </span>
                      ${q.cosmeticReward ? `
                        <span class="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-[10px] font-black">
                          🎁 Cosmetic
                        </span>
                      ` : ''}
                    </div>

                    <!-- XP, Fitness XP & Coins Badge -->
                    <div class="flex items-center flex-wrap gap-2">
                      <span class="text-xs font-black text-amber-500">🪙 +${q.coins || Math.floor(q.xp / 2)}</span>
                      <span class="text-xs font-black text-red-600 dark:text-red-400">+${q.xp} XP</span>
                      ${q.fitnessXp ? `<span class="text-xs font-black text-emerald-600 dark:text-emerald-400">💪 +${q.fitnessXp} Fit XP</span>` : ''}
                    </div>
                  </div>

                  <div class="flex items-start gap-3">
                    <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl flex-shrink-0">
                      ${q.icon}
                    </div>
                    <div class="space-y-0.5">
                      <h4 class="text-sm font-black text-slate-900 dark:text-white leading-snug">${q.title}</h4>
                      <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${q.description}</p>
                    </div>
                  </div>
                </div>

                <!-- Progress & Action Button -->
                <div class="space-y-3 pt-2">
                  <div class="space-y-1">
                    <div class="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span>Progress</span>
                      <span>${Math.min(q.target, q.progress)} / ${q.target} ${q.unit} (${pct}%)</span>
                    </div>
                    <div class="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                      <div class="bg-gradient-to-r from-yellow-400 via-amber-500 to-red-600 h-full rounded-full transition-all duration-500" style="width: ${pct}%"></div>
                    </div>
                  </div>

                  <div>
                    ${isClaimed ? `
                      <button class="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-bold cursor-default" disabled>
                        ✓ ${t('claimed')}
                      </button>
                    ` : isDone ? `
                      <button class="btn-claim-quest w-full py-2.5 rounded-xl card-gradient text-white text-xs font-black shadow-md shadow-red-600/30 hover:opacity-95 transition animate-bounce" data-quest-id="${q.id}">
                        🎁 ${t('claimReward')} (+${q.xp} XP & 🪙 ${q.coins || Math.floor(q.xp / 2)})
                      </button>
                    ` : `
                      <button class="w-full py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 text-xs font-bold cursor-default" disabled>
                        In Progress (${pct}%)
                      </button>
                    `}
                  </div>
                </div>

              </div>
            `;
          }).join('')}
        </div>

        <!-- Custom Quest Modal -->
        <div id="custom-quest-modal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scaleUp">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-black text-slate-900 dark:text-white">Create Custom Student Mission</h3>
              <button id="btn-close-quest-modal" class="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>

            <form id="form-add-quest" class="space-y-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Quest Title</label>
                <input type="text" id="input-quest-title" required placeholder="e.g. Read 2 chapters of discrete math" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Description</label>
                <input type="text" id="input-quest-desc" placeholder="Goal details..." class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100" />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Frequency</label>
                  <select id="input-quest-type" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100">
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Difficulty</label>
                  <select id="input-quest-difficulty" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100">
                    <option value="easy">Easy (30 XP)</option>
                    <option value="medium" selected>Medium (60 XP)</option>
                    <option value="hard">Hard (120 XP)</option>
                  </select>
                </div>
              </div>

              <button type="submit" class="w-full py-3 rounded-2xl card-gradient text-white text-xs font-black shadow-lg shadow-red-600/30 transition">
                Create & Activate Quest
              </button>
            </form>
          </div>
        </div>

      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    container.querySelectorAll('.quest-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        activeQuestTab = btn.dataset.tab;
        render();
      });
    });

    container.querySelectorAll('.btn-claim-quest').forEach(btn => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.questId;
        state.claimQuest(qId);
        sound.playSuccess();
        render();
      });
    });

    const modal = container.querySelector('#custom-quest-modal');
    const btnOpenModal = container.querySelector('#btn-open-custom-quest-modal');
    const btnCloseModal = container.querySelector('#btn-close-quest-modal');
    const form = container.querySelector('#form-add-quest');

    if (btnOpenModal && modal) {
      btnOpenModal.addEventListener('click', () => {
        sound.playClick();
        modal.classList.remove('hidden');
      });
    }

    if (btnCloseModal && modal) {
      btnCloseModal.addEventListener('click', () => {
        modal.classList.add('hidden');
      });
    }

    if (form && modal) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = container.querySelector('#input-quest-title').value;
        const description = container.querySelector('#input-quest-desc').value;
        const type = container.querySelector('#input-quest-type').value;
        const difficulty = container.querySelector('#input-quest-difficulty').value;

        state.addCustomQuest({
          title,
          description,
          type,
          difficulty,
          target: 1,
          unit: 'time'
        });

        sound.playSuccess();
        modal.classList.add('hidden');
        render();
      });
    }
  }

  render();
}
