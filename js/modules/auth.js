/**
 * UPSIConnect+ Authentication Module
 * Handles User Sign In, Registration with UPSI College & Faculty selection,
 * dynamic Programme selector, Avatar photo upload, and clean state initialization.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';
import { UPSI_COLLEGES_DETAILS, UPSI_FACULTIES, AVATARS_LIST } from '../data/initialData.js';
import { checkPasswordStrength } from '../utils/crypto.js';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const REVIEW_AVATARS = ['🎓', '👩‍🎓', '👨‍🎓', '🌿', '⭐', '🧑‍🔬', '📚', '🏃‍♂️'];
let authReviewSyncBound = false;

export function renderAuth(container) {
  let activeTab = 'signin';
  let uploadedPhotoBase64 = null;
  let selectedAvatar = "👩‍🎓";
  let reviewRating = 5;
  let reviewSuccessMsg = '';

  // Trigger a fresh sync of online reviews when visiting the login screen
  state.syncOnlineSocialHub();

  if (!authReviewSyncBound) {
    authReviewSyncBound = true;
    state.subscribe((_, event) => {
      if (event && event.type === 'REVIEWS_SYNCED') {
        const feedEl = document.getElementById('auth-reviews-feed');
        const summaryEl = document.getElementById('auth-reviews-summary');
        if (feedEl) feedEl.innerHTML = buildReviewsListHtml(state.getReviews());
        if (summaryEl) summaryEl.innerHTML = buildReviewsSummaryHtml(state.getReviews());
      }
    });
  }

  function buildReviewsSummaryHtml(reviews) {
    const count = reviews.length;
    if (count === 0) {
      return `
        <span class="text-amber-400">★ —</span>
        <span class="text-white/50">•</span>
        <span>0 Reviews</span>
      `;
    }
    const avg = (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / count).toFixed(1);
    return `
      <span class="text-amber-400">★ ${avg}</span>
      <span class="text-white/50">•</span>
      <span>${count} ${count === 1 ? 'Review' : 'Reviews'}</span>
    `;
  }

  function buildReviewsListHtml(reviews) {
    if (!reviews || reviews.length === 0) {
      return `
        <div class="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
          No reviews yet. Be the first to share your thoughts!
        </div>
      `;
    }

    return reviews.map((rev) => {
      const starsCount = Math.min(5, Math.max(1, Number(rev.rating) || 5));
      const starsStr = '★'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
      return `
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 space-y-2 transition hover:border-red-300 dark:hover:border-red-800/60">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg shadow-sm flex-shrink-0">
                ${escapeHtml(rev.avatar || '🎓')}
              </div>
              <div class="min-w-0">
                <div class="text-xs font-black text-slate-900 dark:text-white truncate">
                  @${escapeHtml(rev.username)}
                </div>
                <div class="text-[10px] text-slate-400 font-semibold">
                  ${escapeHtml(rev.createdAt || 'Just now')}
                </div>
              </div>
            </div>
            <div class="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-500 text-xs font-black tracking-tight flex-shrink-0" aria-label="${starsCount} out of 5 stars">
              ${starsStr}
            </div>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
            "${escapeHtml(rev.comment)}"
          </p>
        </div>
      `;
    }).join('');
  }

  function render() {
    const reviews = state.getReviews();

    container.innerHTML = `
      <div class="min-h-[85vh] flex items-center justify-center py-4 px-2 sm:px-4">
        <div class="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          <!-- LEFT COLUMN: Sign In / Create Account Card -->
          <div class="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-scaleUp">
            
            <!-- Top Header Banner with UPSI Crest Branding -->
            <div class="card-gradient p-6 sm:p-8 text-white relative overflow-hidden text-center">
              <div class="absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-white/10 blur-2xl"></div>
              <div class="absolute -left-10 -top-10 w-36 h-36 rounded-full bg-yellow-400/20 blur-2xl"></div>

              <div class="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md p-2 mb-3 shadow-xl border border-white/30">
                <img src="assets/logo.png" alt="UPSI Crest Logo" class="w-full h-full object-contain filter drop-shadow-md">
              </div>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                UPSI<span class="text-yellow-400">Connect+</span>
              </h2>
              <p class="text-xs text-rose-100 mt-1 font-bold tracking-wide">
                Universiti Pendidikan Sultan Idris • Student Wellness & Productivity
              </p>
            </div>

            <!-- Auth Tab Selectors (Sign In / Register) -->
            <div class="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2 gap-2">
              <button id="tab-btn-signin" class="flex-1 py-3 text-xs font-black rounded-2xl transition ${activeTab === 'signin' ? 'bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 shadow-sm border border-slate-200/80 dark:border-slate-700' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}">
                🔐 ${t('signIn')}
              </button>
              <button id="tab-btn-signup" class="flex-1 py-3 text-xs font-black rounded-2xl transition ${activeTab === 'signup' ? 'bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 shadow-sm border border-slate-200/80 dark:border-slate-700' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}">
                ✨ Create Student Account
              </button>
            </div>

            <!-- Form Body -->
            <div class="p-6 sm:p-8">
              <div id="auth-error-box" class="hidden mb-4 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-bold text-red-600 dark:text-red-400"></div>

              ${activeTab === 'signin' ? renderSignInForm() : renderSignUpForm()}

              <!-- Guest Mode Option -->
              <div class="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-center space-y-3">
                <button id="btn-guest-mode" class="w-full py-2.5 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 transition flex items-center justify-center gap-2">
                  <span>🚀</span>
                  <span>${t('guestMode')} (Quick Explore)</span>
                </button>

                <div class="flex items-center justify-center gap-4 text-xs font-bold text-slate-400">
                  <button id="btn-auth-profile" class="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition">
                    <span>🎓</span>
                    <span>${t('profileTitle')} (Preview)</span>
                  </button>
                  <span>•</span>
                  <button id="btn-auth-settings" class="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition">
                    <span>⚙️</span>
                    <span>${t('settingsTitle')}</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

          <!-- RIGHT COLUMN: LEAVE US A REVIEW & Student Reviews Section -->
          <div class="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-scaleUp">
            
            <!-- Review Section Header -->
            <div class="bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 p-6 sm:p-7 text-white relative overflow-hidden">
              <div class="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-amber-400/15 blur-2xl"></div>
              <div class="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                    ⭐ Student Feedback Wall
                  </span>
                  <h3 class="text-xl sm:text-2xl font-black tracking-tight mt-1.5">
                    LEAVE US A REVIEW 🤗
                  </h3>
                  <p class="text-xs text-slate-300 mt-0.5">
                    Enter your username and share your experience with the UPSI community!
                  </p>
                </div>
                <div id="auth-reviews-summary" class="px-3.5 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-xs font-black flex items-center gap-2">
                  ${buildReviewsSummaryHtml(reviews)}
                </div>
              </div>
            </div>

            <div class="p-6 sm:p-7 space-y-6">
              
              <!-- Leave a Review Form -->
              <form id="form-leave-review" class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
                ${reviewSuccessMsg ? `
                  <div id="review-feedback-box" class="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    ${escapeHtml(reviewSuccessMsg)}
                  </div>
                ` : `
                  <div id="review-feedback-box" class="hidden p-3 rounded-xl text-xs font-bold"></div>
                `}

                <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div class="sm:col-span-7">
                    <label for="review-username" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Username *
                    </label>
                    <input type="text" id="review-username" required maxlength="32" placeholder="e.g. aina_fbk"
                      class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
                  </div>

                  <div class="sm:col-span-5">
                    <span class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Rating (<span id="review-rating-label">${reviewRating}</span>/5)
                    </span>
                    <div class="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 justify-between">
                      ${[1, 2, 3, 4, 5].map(star => `
                        <button type="button" class="review-star-btn text-lg leading-none transition transform hover:scale-110 ${star <= reviewRating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}" data-star="${star}" title="Rate ${star} star${star > 1 ? 's' : ''}">
                          ★
                        </button>
                      `).join('')}
                    </div>
                  </div>
                </div>

                <div>
                  <label for="review-comment" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Your Review *
                  </label>
                  <textarea id="review-comment" rows="3" required maxlength="400" placeholder="What do you like about UPSIConnect+? Would you use the app? What feature would you suggest adding? Share us your feedback..."
                    class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none transition resize-none text-slate-800 dark:text-slate-100"></textarea>
                </div>

                <button type="submit" class="w-full py-3 px-4 rounded-xl card-gradient text-white text-xs font-black shadow-md shadow-red-600/20 hover:opacity-95 transition flex items-center justify-center gap-2">
                  <span>💬</span>
                  <span>Post Review</span>
                </button>
              </form>

              <!-- Community Reviews Feed -->
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <h4 class="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <span>🌟</span>
                    <span>Recent Reviews</span>
                  </h4>
                  <span class="text-[11px] font-semibold text-slate-400">Live Community Feed</span>
                </div>

                <div id="auth-reviews-feed" class="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  ${buildReviewsListHtml(reviews)}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    `;

    attachEvents();
  }

  function renderSignInForm() {
    return `
      <form id="form-signin" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('email')} / Username</label>
          <input type="text" id="signin-identifier" required placeholder="e.g. student@siswa.upsi.edu.my or username" 
            class="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('password')}</label>
          <input type="password" id="signin-password" required placeholder="••••••••" 
            class="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
        </div>

        <button type="submit" class="w-full py-3.5 px-4 rounded-2xl card-gradient text-white text-xs font-black shadow-lg shadow-red-600/30 hover:opacity-95 transition">
          🔐 ${t('signIn')} & Enter Hub
        </button>
      </form>
    `;
  }

  function renderSignUpForm() {
    const defaultFaculty = UPSI_FACULTIES.find(f => f.code === 'FBK') || UPSI_FACULTIES[0];
    const initialProgrammes = defaultFaculty.programmes || [];
    const defaultCollege = UPSI_COLLEGES_DETAILS.find(c => c.code === 'KUO') || UPSI_COLLEGES_DETAILS[0];

    return `
      <form id="form-signup" class="space-y-4">
        
        <!-- Profile Picture / Avatar Selection -->
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">${t('uploadAvatar')} / Choose Avatar</label>
          <div class="flex items-center gap-4">
            <div id="avatar-preview-box" class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-red-500 flex items-center justify-center text-2xl overflow-hidden shadow-inner flex-shrink-0">
              ${uploadedPhotoBase64 ? `<img src="${uploadedPhotoBase64}" class="w-full h-full object-cover"/>` : selectedAvatar}
            </div>
            <div class="flex-1 space-y-2">
              <input type="file" id="signup-photo-input" accept="image/*" class="text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-red-50 file:text-red-700 dark:file:bg-red-950 dark:file:text-red-300 hover:file:bg-red-100 cursor-pointer" />
              <div class="flex flex-wrap gap-1.5">
                ${AVATARS_LIST.slice(0, 8).map(av => `
                  <button type="button" class="avatar-option-btn w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-100 text-sm flex items-center justify-center transition" data-avatar="${av}">
                    ${av}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Full Name *</label>
            <input type="text" id="signup-fullname" required placeholder="e.g. Nurul Aina" 
              class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Username *</label>
            <input type="text" id="signup-username" required placeholder="e.g. nurul_aina" 
              class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">UPSI Student Email (@siswa.upsi.edu.my) *</label>
          <input type="email" id="signup-email" required placeholder="name@siswa.upsi.edu.my" 
            class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
        </div>

        <!-- College Selector -->
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('college')}</label>
          <select id="signup-college" class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100">
            ${UPSI_COLLEGES_DETAILS.map(c => `<option value="${c.name}" ${c.code === 'KUO' ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
          <p id="signup-college-desc" class="text-[10px] text-amber-600 dark:text-amber-400 mt-1 italic">${defaultCollege.description}</p>
        </div>

        <!-- Faculty Selector -->
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('faculty')}</label>
          <select id="signup-faculty" class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100">
            ${UPSI_FACULTIES.map(f => `<option value="${f.name}" ${f.code === 'FBK' ? 'selected' : ''}>${f.name}</option>`).join('')}
          </select>
        </div>

        <!-- Programme / Course Selector -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Academic Programme (${t('programme')})
          </label>
          
          <select id="signup-programme-preset" class="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100">
            <option value="">-- Select from Faculty Programmes (or type below) --</option>
            ${initialProgrammes.map(p => `<option value="${p}">${p}</option>`).join('')}
          </select>

          <input type="text" id="signup-programme" value="${initialProgrammes[0] || ''}" required placeholder="Type or select your academic programme..."
            class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-red-500 outline-none transition" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">${t('password')} * (Min 8 chars)</label>
            <input type="password" id="signup-password" required placeholder="••••••••" 
              class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Confirm Password *</label>
            <input type="password" id="signup-confirm-password" required placeholder="••••••••" 
              class="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none transition text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <!-- Live Password Strength Meter -->
        <div id="signup-strength-box" class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
          <div class="flex items-center justify-between text-[11px] font-bold">
            <span class="text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <span>🛡️</span>
              <span>Password Security:</span>
            </span>
            <span id="signup-strength-label" class="text-slate-400 font-black">Too Short</span>
          </div>
          <div class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div id="signup-strength-bar" class="h-full w-0 bg-slate-400 transition-all duration-300 rounded-full"></div>
          </div>
          <p id="signup-strength-feedback" class="text-[10px] text-slate-400 font-medium">
            Must be 8+ characters. Mix uppercase, numbers & symbols for maximum defense.
          </p>
        </div>

        <button type="submit" class="w-full py-3.5 px-4 rounded-2xl card-gradient text-white text-xs font-black shadow-lg shadow-red-600/30 hover:opacity-95 transition">
          ✨ Register Account (+100 Starter Coins)
        </button>
      </form>
    `;
  }

  function attachEvents() {
    // Tab switching
    const btnTabSignIn = container.querySelector('#tab-btn-signin');
    const btnTabSignUp = container.querySelector('#tab-btn-signup');

    if (btnTabSignIn) {
      btnTabSignIn.addEventListener('click', () => {
        sound.playClick();
        activeTab = 'signin';
        render();
      });
    }

    if (btnTabSignUp) {
      btnTabSignUp.addEventListener('click', () => {
        sound.playClick();
        activeTab = 'signup';
        render();
      });
    }

    // Dynamic College Description Update
    const collegeSelect = container.querySelector('#signup-college');
    const collegeDesc = container.querySelector('#signup-college-desc');
    if (collegeSelect && collegeDesc) {
      collegeSelect.addEventListener('change', (e) => {
        const found = UPSI_COLLEGES_DETAILS.find(c => c.name === e.target.value);
        if (found) collegeDesc.textContent = found.description;
      });
    }

    // Dynamic Faculty -> Programme dropdown sync
    const facultySelect = container.querySelector('#signup-faculty');
    const programmePreset = container.querySelector('#signup-programme-preset');
    const programmeInput = container.querySelector('#signup-programme');

    if (facultySelect && programmePreset && programmeInput) {
      facultySelect.addEventListener('change', (e) => {
        const facName = e.target.value;
        const facObj = UPSI_FACULTIES.find(f => f.name === facName) || UPSI_FACULTIES[0];
        const progs = facObj.programmes || [];
        programmePreset.innerHTML = `
          <option value="">-- Select from Faculty Programmes (or type below) --</option>
          ${progs.map(p => `<option value="${p}">${p}</option>`).join('')}
        `;
        if (progs.length > 0) {
          programmeInput.value = progs[0];
        }
      });

      programmePreset.addEventListener('change', (e) => {
        if (e.target.value) {
          programmeInput.value = e.target.value;
        }
      });
    }

    // Guest Mode
    const btnGuest = container.querySelector('#btn-guest-mode');
    if (btnGuest) {
      btnGuest.addEventListener('click', () => {
        sound.playSuccess();
        state.continueAsGuest();
        window.navigateToTab('dashboard');
      });
    }

    // Auth Profile Preview
    const btnAuthProfile = container.querySelector('#btn-auth-profile');
    if (btnAuthProfile) {
      btnAuthProfile.addEventListener('click', () => {
        sound.playClick();
        window.navigateToTab('profile');
      });
    }

    // Auth Settings
    const btnAuthSettings = container.querySelector('#btn-auth-settings');
    if (btnAuthSettings) {
      btnAuthSettings.addEventListener('click', () => {
        sound.playClick();
        window.navigateToTab('settings');
      });
    }

    // Sign In Form Submit
    const formSignIn = container.querySelector('#form-signin');
    if (formSignIn) {
      formSignIn.addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = container.querySelector('#signin-identifier').value.trim();
        const passVal = container.querySelector('#signin-password').value;
        const errBox = container.querySelector('#auth-error-box');

        try {
          state.signIn(idVal, passVal);
          sound.playSuccess();
          window.navigateToTab('dashboard');
        } catch (err) {
          errBox.innerHTML = `
            <div class="flex items-center gap-2">
              <span class="text-base flex-shrink-0">🛡️</span>
              <span class="leading-tight">${escapeHtml(err.message)}</span>
            </div>
          `;
          errBox.classList.remove('hidden');
        }
      });
    }

    // Sign Up Form Submit & Password Strength Listener
    const formSignUp = container.querySelector('#form-signup');
    if (formSignUp) {
      const passInput = formSignUp.querySelector('#signup-password');
      const strengthLabel = formSignUp.querySelector('#signup-strength-label');
      const strengthBar = formSignUp.querySelector('#signup-strength-bar');
      const strengthFeedback = formSignUp.querySelector('#signup-strength-feedback');

      if (passInput) {
        passInput.addEventListener('input', () => {
          const info = checkPasswordStrength(passInput.value);
          if (strengthLabel) {
            strengthLabel.textContent = info.label;
            strengthLabel.className = info.color === 'emerald'
              ? 'text-emerald-500 font-black'
              : info.color === 'amber'
                ? 'text-amber-500 font-black'
                : 'text-rose-500 font-black';
          }
          if (strengthBar) {
            strengthBar.style.width = `${info.percent}%`;
            strengthBar.className = `h-full transition-all duration-300 rounded-full ${
              info.color === 'emerald'
                ? 'bg-emerald-500'
                : info.color === 'amber'
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
            }`;
          }
          if (strengthFeedback) {
            strengthFeedback.textContent = info.feedback;
          }
        });
      }

      // Photo Upload
      const photoInput = container.querySelector('#signup-photo-input');
      if (photoInput) {
        photoInput.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvt) => {
              uploadedPhotoBase64 = loadEvt.target.result;
              const preview = container.querySelector('#avatar-preview-box');
              if (preview) {
                preview.innerHTML = `<img src="${uploadedPhotoBase64}" class="w-full h-full object-cover"/>`;
              }
            };
            reader.readAsDataURL(file);
          }
        });
      }

      // Avatar options
      container.querySelectorAll('.avatar-option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.playClick();
          selectedAvatar = btn.dataset.avatar;
          uploadedPhotoBase64 = null;
          const preview = container.querySelector('#avatar-preview-box');
          if (preview) preview.textContent = selectedAvatar;
        });
      });

      formSignUp.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullname = container.querySelector('#signup-fullname').value;
        const username = container.querySelector('#signup-username').value;
        const email = container.querySelector('#signup-email').value;
        const college = container.querySelector('#signup-college').value;
        const faculty = container.querySelector('#signup-faculty').value;
        const programme = container.querySelector('#signup-programme').value;
        const password = container.querySelector('#signup-password').value;
        const confirmPass = container.querySelector('#signup-confirm-password').value;
        const errBox = container.querySelector('#auth-error-box');

        if (password.length < 8) {
          errBox.innerHTML = `
            <div class="flex items-center gap-2">
              <span class="text-base flex-shrink-0">🛡️</span>
              <span>Password must be at least 8 characters long to safeguard your student account.</span>
            </div>
          `;
          errBox.classList.remove('hidden');
          return;
        }

        if (password !== confirmPass) {
          errBox.innerHTML = `
            <div class="flex items-center gap-2">
              <span class="text-base flex-shrink-0">⚠️</span>
              <span>Passwords do not match. Please verify your password.</span>
            </div>
          `;
          errBox.classList.remove('hidden');
          return;
        }

        try {
          state.signUp({
            name: fullname,
            username,
            email,
            password,
            college,
            faculty,
            programme,
            avatar: selectedAvatar,
            photoUrl: uploadedPhotoBase64
          });
          sound.playSuccess();
          window.navigateToTab('dashboard');
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
        }
      });
    }

    // Review Star Rating Selector
    const starBtns = container.querySelectorAll('.review-star-btn');
    const ratingLabel = container.querySelector('#review-rating-label');
    starBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        reviewRating = parseInt(btn.dataset.star, 10) || 5;
        if (ratingLabel) ratingLabel.textContent = String(reviewRating);
        starBtns.forEach(sb => {
          const val = parseInt(sb.dataset.star, 10);
          sb.classList.toggle('text-amber-400', val <= reviewRating);
          sb.classList.toggle('text-slate-300', val > reviewRating);
          sb.classList.toggle('dark:text-slate-600', val > reviewRating);
        });
      });
    });

    // Leave Us A Review Form Submit
    const formReview = container.querySelector('#form-leave-review');
    if (formReview) {
      formReview.addEventListener('submit', (e) => {
        e.preventDefault();
        const usernameInput = container.querySelector('#review-username');
        const commentInput = container.querySelector('#review-comment');
        const feedbackBox = container.querySelector('#review-feedback-box');

        const usernameVal = usernameInput ? usernameInput.value.trim() : '';
        const commentVal = commentInput ? commentInput.value.trim() : '';

        try {
          const charSum = Array.from(usernameVal).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
          const pickedAvatar = REVIEW_AVATARS[charSum % REVIEW_AVATARS.length] || '🎓';

          state.addReview({
            username: usernameVal,
            comment: commentVal,
            rating: reviewRating,
            avatar: pickedAvatar
          });

          sound.playSuccess();
          reviewSuccessMsg = `✅ Thank you, @${usernameVal.replace(/^@+/, '')}! Your review has been posted.`;

          if (usernameInput) usernameInput.value = '';
          if (commentInput) commentInput.value = '';

          const updatedReviews = state.getReviews();
          const feedEl = container.querySelector('#auth-reviews-feed');
          const summaryEl = container.querySelector('#auth-reviews-summary');
          if (feedEl) {
            feedEl.innerHTML = buildReviewsListHtml(updatedReviews);
            feedEl.scrollTop = 0;
          }
          if (summaryEl) {
            summaryEl.innerHTML = buildReviewsSummaryHtml(updatedReviews);
          }

          if (feedbackBox) {
            feedbackBox.className = 'p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300';
            feedbackBox.textContent = reviewSuccessMsg;
          }
        } catch (err) {
          if (feedbackBox) {
            feedbackBox.className = 'p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-bold text-red-600 dark:text-red-400';
            feedbackBox.textContent = err.message;
          }
        }
      });
    }
  }

  render();
}
