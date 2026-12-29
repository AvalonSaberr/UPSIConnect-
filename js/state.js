/**
 * UPSIConnect+ Central State Manager
 * Handles multi-user account isolation, persistent per-user data,
 * daily login reward check-in engine, friend search & directory showcase,
 * level/XP gamification, and local storage state hydration.
 */

import {
  INITIAL_PROFILE,
  INITIAL_QUESTS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_TASKS,
  INITIAL_TIMETABLE,
  INITIAL_ACADEMIC_DATES,
  INITIAL_GROUPS,
  LEADERBOARD_STUDENTS,
  SHOP_ITEMS,
  TITLES_LIST,
  DAILY_LOGIN_REWARDS,
  MOCK_STUDENT_DIRECTORY,
  SAMPLE_ANALYTICS_PREVIEW,
  PREVIEW_ACADEMIC_DATES,
  calculateRankInfo,
  getAllRanksProgress,
  INITIAL_FORUM_POSTS,
  INITIAL_BLOG_POSTS,
  INITIAL_GROUP_CHATS,
  INITIAL_LIBRARY_FOLDERS,
  INITIAL_LIBRARY_FILES,
  INITIAL_DIRECT_MESSAGES,
  INITIAL_REVIEWS,
  INITIAL_GROUP_STUDY_SESSIONS
} from './data/initialData.js';
import { sound } from './audio.js';
import {
  sha256,
  generateSalt,
  hashPassword,
  verifyPassword,
  checkPasswordStrength,
  sanitizeInput
} from './utils/crypto.js';

const STORAGE_USERS_KEY = 'UPSICONNECT_USERS_V3';
const STORAGE_SESSION_KEY = 'UPSICONNECT_ACTIVE_USER_ID_V3';
const STORAGE_A11Y_KEY = 'UPSICONNECT_A11Y_V1';
const STORAGE_REVIEWS_KEY = 'UPSICONNECT_REVIEWS_V2';
const STORAGE_LOGIN_ATTEMPTS_KEY = 'UPSICONNECT_LOGIN_ATTEMPTS_V1';

const DEFAULT_ACCESSIBILITY = {
  fontSize: 'normal', // 'small' (90%), 'normal' (100%), 'large' (112.5%), 'xlarge' (125%)
  zoom: 100, // 90, 100, 110, 120
  highContrast: false,
  readableFont: false,
  reduceMotion: false,
  largeTargets: false
};

class AppState {
  constructor() {
    this.listeners = [];
    this.currentUser = null;
    this.users = [];
    this.data = null;
    this.onlineSocialProfiles = [];
    this.reviews = this.loadReviews();
    this.accessibility = this.loadAccessibility();
    this.previewMode = {
      analytics: false,
      calendar: false,
      leaderboard: false
    };

    this.loadUsersAndSession();
    this.applyAccessibility();
    this.initReminderEngine();
    this.syncOnlineSocialHub();
  }

  // --- Accessibility Mode Engine (Sizes, Zoom, Contrast, Motion) ---

  loadAccessibility() {
    try {
      const raw = localStorage.getItem(STORAGE_A11Y_KEY);
      if (raw) {
        return { ...DEFAULT_ACCESSIBILITY, ...JSON.parse(raw) };
      }
    } catch (e) {}
    return { ...DEFAULT_ACCESSIBILITY };
  }

  getAccessibility() {
    return { ...DEFAULT_ACCESSIBILITY, ...(this.accessibility || {}) };
  }

  updateAccessibility(updates) {
    this.accessibility = { ...this.getAccessibility(), ...updates };
    try {
      localStorage.setItem(STORAGE_A11Y_KEY, JSON.stringify(this.accessibility));
    } catch (e) {}
    this.applyAccessibility();
    this.notify({ type: 'ACCESSIBILITY_CHANGED', accessibility: this.accessibility });
  }

  resetAccessibility() {
    this.accessibility = { ...DEFAULT_ACCESSIBILITY };
    try {
      localStorage.setItem(STORAGE_A11Y_KEY, JSON.stringify(this.accessibility));
    } catch (e) {}
    this.applyAccessibility();
    this.notify({ type: 'ACCESSIBILITY_CHANGED', accessibility: this.accessibility });
  }

  applyAccessibility() {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const cfg = this.getAccessibility();

    const fontMap = {
      small: '14.5px',
      normal: '16px',
      large: '18px',
      xlarge: '20px'
    };
    root.style.fontSize = fontMap[cfg.fontSize] || '16px';

    const zoomNum = Number(cfg.zoom) || 100;
    root.style.zoom = zoomNum === 100 ? '' : `${zoomNum}%`;
    if (document.body) {
      document.body.style.zoom = '';
    }

    root.classList.toggle('a11y-high-contrast', Boolean(cfg.highContrast));
    root.classList.toggle('a11y-readable-font', Boolean(cfg.readableFont));
    root.classList.toggle('a11y-reduce-motion', Boolean(cfg.reduceMotion));
    root.classList.toggle('a11y-large-targets', Boolean(cfg.largeTargets));
  }

  // --- Online Social Hub Sync (Option 3 Vite + Tunnel Multi-User Sync) ---

  async syncOnlineSocialHub() {
    if (typeof fetch === 'undefined') return;
    try {
      const res = await fetch('/api/social');
      if (!res.ok) return;
      const hub = await res.json();
      if (Array.isArray(hub.publicProfiles)) {
        this.onlineSocialProfiles = hub.publicProfiles;
      }
      if (Array.isArray(hub.reviews) && hub.reviews.length > 0) {
        const cleanRemote = hub.reviews.filter(r => r && !String(r.id || '').startsWith('rev_seed_'));
        const mergedReviews = [...cleanRemote];
        (this.reviews || []).forEach(r => {
          if (r && !String(r.id || '').startsWith('rev_seed_') && !mergedReviews.some(mr => mr.id === r.id)) {
            mergedReviews.push(r);
          }
        });
        this.reviews = mergedReviews;
        try {
          localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(this.reviews));
        } catch (e) {}
        this.notify({ type: 'REVIEWS_SYNCED' });
      }
      if (this.data) {
        if (Array.isArray(hub.forumPosts) && hub.forumPosts.length > 0) {
          const existingIds = new Set((this.data.forumPosts || []).map(p => p.id));
          const merged = [...hub.forumPosts];
          (this.data.forumPosts || []).forEach(p => {
            if (!merged.some(m => m.id === p.id)) merged.push(p);
          });
          this.data.forumPosts = merged;
        }
        if (Array.isArray(hub.blogPosts) && hub.blogPosts.length > 0) {
          const mergedBlogs = [...hub.blogPosts];
          (this.data.blogPosts || []).forEach(b => {
            if (!mergedBlogs.some(m => m.id === b.id)) mergedBlogs.push(b);
          });
          this.data.blogPosts = mergedBlogs;
        }
        if (Array.isArray(hub.groups) && hub.groups.length > 0) {
          const curGroups = this.data.groups || [];
          hub.groups.forEach(g => {
            if (!curGroups.some(cg => cg.id === g.id)) {
              curGroups.push({ ...g, joined: false });
            }
          });
          this.data.groups = curGroups;
        }
        if (hub.groupChats && typeof hub.groupChats === 'object') {
          if (!this.data.groupChats) this.data.groupChats = {};
          Object.keys(hub.groupChats).forEach(gid => {
            const remoteMsgs = hub.groupChats[gid] || [];
            const localMsgs = this.data.groupChats[gid] || [];
            const seen = new Set(localMsgs.map(m => m.id));
            remoteMsgs.forEach(rm => {
              if (!seen.has(rm.id)) localMsgs.push(rm);
            });
            this.data.groupChats[gid] = localMsgs;
          });
        }
        this.notify({ type: 'ONLINE_SOCIAL_SYNCED' });
      }
      if (this.currentUser && this.data?.profile) {
        this.publishCurrentProfileOnline();
      }
    } catch (e) {
      // Offline or standalone Vite mode - localStorage handles everything seamlessly
    }
  }

  async pushOnlineSocialAction(action, payload) {
    if (typeof fetch === 'undefined') return;
    try {
      await fetch('/api/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload })
      });
    } catch (e) {}
  }

  publishCurrentProfileOnline() {
    if (!this.currentUser || !this.data?.profile) return;
    const p = this.data.profile;
    this.pushOnlineSocialAction('UPSERT_PROFILE', {
      id: this.currentUser.id,
      name: p.name || p.username,
      username: p.username || 'scholar',
      matric: p.matricNo || 'D20241099999',
      faculty: p.faculty || 'Faculty of Languages and Communication (FBK)',
      programme: p.programme || 'Bachelor of Education with Honours',
      college: p.college || 'Ungku Omar College (KUO)',
      xp: p.xp || 0,
      level: p.level || 1,
      fitnessLevel: p.fitnessLevel || 1,
      streak: p.streak || 1,
      avatar: p.avatar || '👩‍🎓',
      photoUrl: p.photoUrl || null,
      title: p.title || 'Freshman Explorer',
      bio: p.bio || 'UPSI Student Scholar'
    });
  }

  // --- Multi-User Account Authentication System ---

  loadUsersAndSession() {
    try {
      const usersJson = localStorage.getItem(STORAGE_USERS_KEY);
      this.users = usersJson ? JSON.parse(usersJson) : [];
      
      const activeUserId = localStorage.getItem(STORAGE_SESSION_KEY);
      if (activeUserId) {
        if (activeUserId.startsWith('guest')) {
          this.currentUser = {
            id: activeUserId,
            name: "Guest Scholar",
            username: "guest_scholar",
            email: "guest@siswa.upsi.edu.my",
            college: "Ungku Omar College (KUO)",
            faculty: "Faculty of Languages and Communication (FBK)",
            programme: "Bachelor Of Education (Teaching English As A Second Language) With Honours"
          };
        } else if (this.users.length > 0) {
          this.currentUser = this.users.find(u => u.id === activeUserId) || null;
        }
      } else {
        this.currentUser = null;
      }

      if (this.currentUser) {
        this.data = this.loadUserDataSync(this.currentUser.id);
        this.checkDayTransition();
      } else {
        this.data = this.getCleanUserDefaultData({
          id: "guest",
          name: "Guest Student",
          username: "guest"
        });
      }
      this.applyThemePalette();
    } catch (e) {
      console.warn("Failed to load users from localStorage", e);
      this.users = [];
      this.currentUser = null;
      this.data = this.getCleanUserDefaultData({});
      this.applyThemePalette();
    }
  }

  applyThemePalette(overrideThemeId = null) {
    if (typeof document !== 'undefined') {
      const activeTheme = overrideThemeId || this.data?.profile?.equipped?.theme || 'theme_upsi_royal';
      document.documentElement.dataset.themePalette = activeTheme;
      if (document.body) {
        document.body.dataset.themePalette = activeTheme;
      }
    }
  }

  isGuest() {
    return Boolean(this.currentUser && (this.currentUser.id.startsWith('guest') || this.currentUser.username === 'guest_scholar'));
  }

  getGuestPresetData(guestUser) {
    const todayStr = new Date().toISOString().split('T')[0];
    return {
      profile: {
        ...INITIAL_PROFILE,
        id: guestUser.id || "guest_1",
        name: "Guest Scholar",
        username: "guest_scholar",
        email: "guest@siswa.upsi.edu.my",
        college: "Ungku Omar College (KUO)",
        faculty: "Faculty of Languages and Communication (FBK)",
        programme: "Bachelor Of Education (Teaching English As A Second Language) With Honours",
        campus: "Kampus Sultan Abdul Jalil (KSAJ)",
        matricNo: "D20241099999",
        avatar: "👩‍🎓",
        photoUrl: null,
        title: "Dean's Pride",
        equipped: {
          border: "border_gold",
          frame: "frame_diamond",
          title: "title_deans_pride",
          badge: null,
          theme: "theme_upsi_royal"
        },
        inventory: [
          "title_freshman",
          "title_deans_pride",
          "title_wellness_guru",
          "title_linguist",
          "theme_upsi_royal",
          "theme_gold_budiman",
          "border_gold",
          "frame_diamond"
        ],
        xp: 5000,
        level: 25,
        fitnessLevel: 14,
        fitnessXp: 350,
        coins: 999999, // Unlimited Coins for Guest Testing
        streak: 14,
        lastLogin: todayStr,
        lastClaimedRewardDate: null,
        rewardStreakDay: 4,
        friends: ["user_dir_1", "user_dir_2", "user_dir_3", "user_dir_4"],
        dailyWaterGoal: 2000,
        dailySleepGoal: 8,
        dailyStudyGoal: 180,
        bio: "Exploring all UPSIConnect+ features in Guest Mode as an FBK TESL Scholar! 📚🌿"
      },
      quests: JSON.parse(JSON.stringify(INITIAL_QUESTS)).map(q => {
        const guestProgressPresets = {
          dq_water: { progress: 2000, completed: true, claimed: false },
          dq_pomodoro: { progress: 4, completed: true, claimed: false },
          dq_mood_check: { progress: 1, completed: true, claimed: true },
          dq_break_minigame: { progress: 1, completed: true, claimed: false },
          dq_fitness_boost: { progress: 30, completed: true, claimed: false },
          dq_profile_visit: { progress: 1, completed: true, claimed: false },
          wq_study_marathon: { progress: 420, completed: false, claimed: false },
          wq_hydration_streak: { progress: 4, completed: false, claimed: false },
          wq_fitness_streak: { progress: 2, completed: false, claimed: false },
          wq_break_trio: { progress: 2, completed: false, claimed: false },
          wq_social_network: { progress: 4, completed: true, claimed: false },
          mq_quiz_ace: { progress: 3, completed: false, claimed: false },
          mq_scholar_athlete: { progress: 10, completed: true, claimed: false }
        };
        return guestProgressPresets[q.id] ? { ...q, ...guestProgressPresets[q.id] } : q;
      }),
      achievements: [
        {
          id: "first_pomodoro",
          title: "Focus Initiate",
          description: "Completed your first Pomodoro study session.",
          icon: "⏱️",
          badgeType: "bronze",
          category: "productivity",
          unlocked: true,
          progress: 1,
          target: 1
        },
        {
          id: "hydration_master",
          title: "Hydration Champion",
          description: "Logged 2,000ml of water in a single day.",
          icon: "💧",
          badgeType: "silver",
          category: "health",
          unlocked: true,
          progress: 2000,
          target: 2000
        },
        {
          id: "sleep_guardian",
          title: "Sleep Guardian",
          description: "Achieved a full 8-hour restful sleep check-in.",
          icon: "🌙",
          badgeType: "bronze",
          category: "health",
          unlocked: true,
          progress: 8,
          target: 8
        },
        {
          id: "eisenhower_pro",
          title: "Matrix Strategist",
          description: "Sorted and finished 5 tasks in the Eisenhower Matrix.",
          icon: "⚡",
          badgeType: "silver",
          category: "productivity",
          unlocked: true,
          progress: 5,
          target: 5
        },
        {
          id: "streak_warrior_7",
          title: "7-Day Streak Master",
          description: "Maintained a 7-day continuous activity streak.",
          icon: "🔥",
          badgeType: "gold",
          category: "consistency",
          unlocked: true,
          progress: 7,
          target: 7
        },
        {
          id: "campus_athlete",
          title: "Campus Athlete",
          description: "Logged 3 physical workouts or campus fitness runs.",
          icon: "🏃‍♂️",
          badgeType: "gold",
          category: "health",
          unlocked: true,
          progress: 3,
          target: 3
        },
        {
          id: "quiz_ace",
          title: "Recall Genius",
          description: "Scored 100% in a post-study integrity quiz.",
          icon: "🧠",
          badgeType: "gold",
          category: "study",
          unlocked: false,
          progress: 0,
          target: 1
        }
      ],
      tasks: [
        {
          id: "task_1",
          title: "Complete TESL Microteaching Lesson Plan & Presentation Slides",
          subject: "BBI3013 English for Academic Communication",
          quadrant: "do_first",
          dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          category: "Assignment",
          priority: "urgent-important",
          xpReward: 50,
          completed: false
        },
        {
          id: "task_2",
          title: "Review Morphology & Syntax (BBM3023) Notes for Midterm",
          subject: "BBM3023 Morfologi dan Sintaksis Bahasa Melayu",
          quadrant: "do_first",
          dueDate: todayStr,
          category: "Revision",
          priority: "urgent-important",
          xpReward: 40,
          completed: true
        },
        {
          id: "task_3",
          title: "Draft Intercultural Communication (KOM3013) Fieldwork Proposal",
          subject: "KOM3013 Intercultural Communication",
          quadrant: "schedule",
          dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
          category: "Project",
          priority: "not-urgent-important",
          xpReward: 45,
          completed: false
        },
        {
          id: "task_4",
          title: "Rehearse Public Speaking Speech for FBK Showcase at KSAJ",
          subject: "HNS2011 Public Speaking & Co-Curriculum",
          quadrant: "schedule",
          dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
          category: "Wellness",
          priority: "not-urgent-important",
          xpReward: 40,
          completed: false
        },
        {
          id: "task_5",
          title: "Print & Bind TITAS Group Assignment Notes at KSAJ Library",
          subject: "UQU1012 Islamic & Asian Civilizations (TITAS)",
          quadrant: "delegate",
          dueDate: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
          category: "Administration",
          priority: "urgent-not-important",
          xpReward: 25,
          completed: true
        },
        {
          id: "task_6",
          title: "Share Weekly Discussion Zoom Link with FBK Study Group",
          subject: "KOM3013 Intercultural Communication",
          quadrant: "delegate",
          dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
          category: "Group Work",
          priority: "urgent-not-important",
          xpReward: 20,
          completed: false
        },
        {
          id: "task_7",
          title: "Review Human Development & Psychology Flashcard Decks",
          subject: "KPS3014 Human Development & Psychology",
          quadrant: "eliminate",
          dueDate: new Date(Date.now() + 6 * 86400000).toISOString().split('T')[0],
          category: "Habits",
          priority: "not-urgent-not-important",
          xpReward: 25,
          completed: false
        }
      ],
      checklists: [
        {
          id: "chk_guest_1",
          title: "BBI3013 Academic Essay & Turnitin Submission",
          category: "Assignment",
          courseCode: "BBI3013",
          dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
          dueTime: "23:59",
          priority: "high",
          notes: "Submit final PDF on MyGuru portal (<15% Turnitin similarity).",
          rewardClaimed: false,
          createdAt: todayStr,
          items: [
            { id: "chi_1", text: "Finalize thesis statement & 5 Scopus journal references", completed: true, rewarded: true },
            { id: "chi_2", text: "Draft 1,500-word body paragraphs using PEEL framework", completed: true, rewarded: true },
            { id: "chi_3", text: "Format in-text citations & bibliography in APA 7th Edition", completed: false, rewarded: false },
            { id: "chi_4", text: "Run Turnitin check & upload final PDF to MyGuru before 11:59 PM", completed: false, rewarded: false }
          ]
        },
        {
          id: "chk_guest_2",
          title: "KOM3013 Group Presentation Deadline Checklist",
          category: "Deadline",
          courseCode: "KOM3013",
          dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          dueTime: "17:00",
          priority: "high",
          notes: "Studio Bahasa KSAJ presentation — 15 mins + 5 mins Q&A.",
          rewardClaimed: false,
          createdAt: todayStr,
          items: [
            { id: "chi_5", text: "Compile slides from all 4 group members into master deck", completed: true, rewarded: true },
            { id: "chi_6", text: "Verify cover slide includes Matric Nos. & Dr. Faridah's name", completed: true, rewarded: true },
            { id: "chi_7", text: "Rehearse 15-minute timing & save backup PDF on USB drive", completed: false, rewarded: false }
          ]
        },
        {
          id: "chk_guest_3",
          title: "BBM3023 Midterm Revision & Past-Year Practice",
          category: "Exam Prep",
          courseCode: "BBM3023",
          dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
          dueTime: "09:00",
          priority: "medium",
          notes: "Focus on Morfologi & Sintaksis tree diagrams (Weeks 1–7).",
          rewardClaimed: false,
          createdAt: todayStr,
          items: [
            { id: "chi_8", text: "Create 1-page summary sheet for Kata Terbitan & Imbuhan", completed: true, rewarded: true },
            { id: "chi_9", text: "Practice 10 syntax tree diagram questions without notes", completed: false, rewarded: false },
            { id: "chi_10", text: "Complete 1 timed Pomodoro Recall Quiz session", completed: false, rewarded: false }
          ]
        }
      ],
      timetable: [
        {
          id: "tt_1",
          code: "BBI3013",
          name: "English for Academic Communication",
          subject: "BBI3013 English for Academic Communication",
          day: "Monday",
          timeStart: "08:00",
          timeEnd: "10:00",
          venue: "Dewan Kuliah 1, KSAJ",
          lecturer: "Dr. Elizabeth",
          color: "#DC2626"
        },
        {
          id: "tt_2",
          code: "BBM3023",
          name: "Morfologi dan Sintaksis Bahasa Melayu",
          subject: "BBM3023 Morfologi dan Sintaksis Bahasa Melayu",
          day: "Monday",
          timeStart: "14:00",
          timeEnd: "16:00",
          venue: "Bilik Seminar 2, FBK",
          lecturer: "Prof. Madya Dr. Zulkifli",
          color: "#06B6D4"
        },
        {
          id: "tt_3",
          code: "UQU1012",
          name: "Islamic & Asian Civilizations (TITAS)",
          subject: "UQU1012 Islamic & Asian Civilizations (TITAS)",
          day: "Tuesday",
          timeStart: "10:00",
          timeEnd: "12:00",
          venue: "Dewan Kuliah Pusat, KSAJ",
          lecturer: "Ustaz Syukri",
          color: "#F59E0B"
        },
        {
          id: "tt_4",
          code: "KOM3013",
          name: "Intercultural Communication",
          subject: "KOM3013 Intercultural Communication",
          day: "Wednesday",
          timeStart: "09:00",
          timeEnd: "12:00",
          venue: "Studio Bahasa, KSAJ",
          lecturer: "Dr. Faridah",
          color: "#6366F1"
        },
        {
          id: "tt_5",
          code: "KPS3014",
          name: "Human Development & Psychology",
          subject: "KPS3014 Human Development & Psychology",
          day: "Thursday",
          timeStart: "14:00",
          timeEnd: "17:00",
          venue: "Bilik Seminar 1, KSAJ",
          lecturer: "Dr. Noraini",
          color: "#10B981"
        },
        {
          id: "tt_6",
          code: "HNS2011",
          name: "Public Speaking & Co-Curriculum",
          subject: "HNS2011 Public Speaking & Co-Curriculum",
          day: "Friday",
          timeStart: "08:30",
          timeEnd: "11:30",
          venue: "Auditorium Utama, KSAJ",
          lecturer: "En. Hafiz",
          color: "#8B5CF6"
        }
      ],
      academicDates: [
        {
          id: "ad_1",
          date: "15 September 2026",
          title: "Semester 1 (2026/2027) Lectures Commence",
          category: "Academic",
          badgeColor: "bg-red-600 text-white"
        },
        {
          id: "ad_2",
          date: "26 - 30 October 2026",
          title: "Mid-Semester Break (Cuti Pertengahan Semester)",
          category: "Break",
          badgeColor: "bg-amber-500 text-white"
        },
        {
          id: "ad_3",
          date: "14 - 31 December 2026",
          title: "Final Examination Period (Peperiksaan Akhir Semester)",
          category: "Exams",
          badgeColor: "bg-red-700 text-white"
        },
        {
          id: "ad_4",
          date: "1 - 28 February 2027",
          title: "Inter-Semester Vacation & Official Grade Releases",
          category: "Holiday",
          badgeColor: "bg-slate-800 text-white"
        }
      ],
      groups: JSON.parse(JSON.stringify(INITIAL_GROUPS)).map(g => ({
        ...g,
        joined: g.id === 'grp_fbk_guild'
      })),
      leaderboard: [
        { rank: 1, name: "Guest Scholar (You)", matric: "D20241099999", faculty: "FBK", xp: 5000, level: 25, fitnessLevel: 14, badge: "📜 Dean's Pride", avatar: "👩‍🎓", isUser: true },
        ...JSON.parse(JSON.stringify(LEADERBOARD_STUDENTS)).map((s, idx) => ({ ...s, rank: idx + 2 }))
      ],
      todayLogs: {
        waterIntake: 2200,
        sleepHours: 8.0,
        sleepQuality: 5,
        bedTime: '23:00',
        wakeTime: '07:00',
        exerciseMinutes: 30,
        exerciseType: 'Jogging around Padang KSAJ & Tasik UPSI',
        caloriesBurned: 220,
        pomodoroSessions: 4,
        studyMinutes: 180,
        mood: 'happy',
        moodNote: 'Great focus today in TESL microteaching preparation and completed all my water goals! 📚🌿'
      },
      mentalHealth: {
        moodLog: [
          { id: 1, date: todayStr, mood: 'happy', note: 'Energized after a refreshing morning walk around Kampus Sultan Abdul Jalil.' },
          { id: 2, date: new Date(Date.now() - 86400000).toISOString().split('T')[0], mood: 'calm', note: 'Deep focus study session at Tuanku Bainun Library.' }
        ],
        gratitudeLog: [
          { id: 1, date: todayStr, text: 'Grateful for inspiring lecturers at FBK, good health, and peace of mind during assignment revisions.' }
        ],
        exerciseLog: [
          {
            id: 'ex_guest_1',
            date: todayStr,
            time: '17:30',
            type: 'jogging',
            typeName: 'Jogging / Running',
            title: 'Tasik UPSI Sunset Lake Jog',
            durationMins: 30,
            calories: 240,
            intensity: 'medium',
            location: 'Tasik UPSI & Padang KSAS',
            notes: 'Completed 3 scenic laps around the lake! Felt energetic and refreshed.'
          },
          {
            id: 'ex_guest_2',
            date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
            time: '18:15',
            type: 'badminton',
            typeName: 'Badminton Rally',
            title: 'Friendly Badminton Match at Pusat Sukan',
            durationMins: 45,
            calories: 315,
            intensity: 'high',
            location: 'Pusat Sukan UPSI KSAJ',
            notes: 'Great doubles match with course mates from FBK!'
          }
        ],
        breathingCyclesCompleted: 8,
        meditationSessionsCompleted: 3
      },
      timetablePdf: null,
      calendarPdf: null,
      reminders: [],
      history: {
        water: [2000, 2200, 2400, 1900, 2100, 2500, 2200],
        study: [150, 180, 210, 160, 240, 190, 120],
        sleep: [7.5, 8.0, 7.0, 7.5, 8.5, 8.0, 7.5],
        dates: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      },
      notifications: [
        {
          id: 1,
          text: "🪙 Unlimited Guest Mode Active! 999,999 Coins & Level 25 granted with full feature presets to test everything.",
          time: "Just now",
          type: "achievement",
          read: false
        }
      ],
      forumPosts: JSON.parse(JSON.stringify(INITIAL_FORUM_POSTS)),
      blogPosts: JSON.parse(JSON.stringify(INITIAL_BLOG_POSTS)),
      groupChats: JSON.parse(JSON.stringify(INITIAL_GROUP_CHATS)),
      libraryFolders: JSON.parse(JSON.stringify(INITIAL_LIBRARY_FOLDERS)),
      libraryFiles: JSON.parse(JSON.stringify(INITIAL_LIBRARY_FILES)),
      directMessages: JSON.parse(JSON.stringify(INITIAL_DIRECT_MESSAGES)),
      groupStudySessions: JSON.parse(JSON.stringify(INITIAL_GROUP_STUDY_SESSIONS)),
      activeGroupStudySessionId: null
    };
  }

  getCleanUserDefaultData(user) {
    return {
      profile: {
        ...INITIAL_PROFILE,
        id: user.id || "user_" + Date.now(),
        name: user.name || "Student",
        username: user.username || "student",
        email: user.email || "student@siswa.upsi.edu.my",
        college: user.college || "Ungku Omar College (KUO)",
        faculty: user.faculty || "Faculty of Languages and Communication (FBK)",
        programme: user.programme || "Bachelor Of Education (Teaching English As A Second Language) With Honours",
        campus: "Kampus Sultan Abdul Jalil (KSAJ)",
        matricNo: user.matricNo || "D202410" + Math.floor(10000 + Math.random() * 90000),
        photoUrl: user.photoUrl || null,
        avatar: user.avatar || "👩‍🎓",
        xp: 0,
        level: 1,
        fitnessLevel: 1,
        fitnessXp: 0,
        coins: 100, // Welcome gift
        streak: 1,
        lastLogin: new Date().toISOString().split('T')[0],
        lastClaimedRewardDate: null,
        rewardStreakDay: 1,
        friends: ["user_dir_1", "user_dir_2"],
        equipped: {
          border: null,
          frame: null,
          title: "title_freshman",
          badge: null,
          theme: "theme_upsi_royal"
        },
        inventory: ["title_freshman", "theme_upsi_royal"]
      },
      quests: JSON.parse(JSON.stringify(INITIAL_QUESTS)),
      achievements: JSON.parse(JSON.stringify(INITIAL_ACHIEVEMENTS)),
      tasks: [], // 0 preset tasks - clean slate
      checklists: [], // 0 preset checklists - clean slate
      timetable: [], // 0 preset classes - clean slate
      academicDates: [], // clean slate
      groups: JSON.parse(JSON.stringify(INITIAL_GROUPS)),
      leaderboard: JSON.parse(JSON.stringify(LEADERBOARD_STUDENTS)),
      todayLogs: {
        waterIntake: 0,
        sleepHours: 0,
        sleepQuality: 3,
        bedTime: '23:30',
        wakeTime: '07:00',
        exerciseMinutes: 0,
        exerciseType: '',
        caloriesBurned: 0,
        pomodoroSessions: 0,
        studyMinutes: 0,
        mood: 'calm',
        moodNote: ''
      },
      mentalHealth: {
        moodLog: [],
        gratitudeLog: [],
        exerciseLog: [],
        breathingCyclesCompleted: 0,
        meditationSessionsCompleted: 0
      },
      timetablePdf: null,
      calendarPdf: null,
      reminders: [],
      history: {
        water: [0, 0, 0, 0, 0, 0, 0],
        study: [0, 0, 0, 0, 0, 0, 0],
        sleep: [0, 0, 0, 0, 0, 0, 0],
        dates: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      },
      notifications: [
        {
          id: 1,
          text: `🎉 Welcome to UPSIConnect+, ${user.name || 'Scholar'}! +100 Starter Coins added.`,
          time: "Just now",
          type: "welcome",
          read: false
        }
      ],
      forumPosts: JSON.parse(JSON.stringify(INITIAL_FORUM_POSTS)),
      blogPosts: JSON.parse(JSON.stringify(INITIAL_BLOG_POSTS)),
      groupChats: JSON.parse(JSON.stringify(INITIAL_GROUP_CHATS)),
      libraryFolders: [
        { id: "fld_general", name: "General Materials", icon: "📁", color: "indigo", parentId: "root", createdAt: new Date().toISOString().split('T')[0] }
      ],
      libraryFiles: [],
      directMessages: {},
      groupStudySessions: JSON.parse(JSON.stringify(INITIAL_GROUP_STUDY_SESSIONS)),
      activeGroupStudySessionId: null,
      securitySettings: {
        sessionTimeoutMins: 30,
        lastActiveTime: Date.now()
      }
    };
  }

  loadUserDataSync(userId) {
    try {
      const storageKey = `UPSICONNECT_USER_DATA_${userId}`;
      const saved = localStorage.getItem(storageKey);
      const isGuest = Boolean(userId && (userId.startsWith('guest') || (this.currentUser && this.currentUser.id.startsWith('guest'))));
      const base = isGuest 
        ? this.getGuestPresetData(this.currentUser || { id: userId }) 
        : this.getCleanUserDefaultData(this.currentUser || {});

      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge any newly introduced SINOVET quests while keeping saved progress
        const savedQuests = Array.isArray(parsed.quests) ? [...parsed.quests] : [];
        const savedQuestIds = new Set(savedQuests.map(q => q.id));
        (base.quests || []).forEach(bq => {
          if (!savedQuestIds.has(bq.id)) {
            savedQuests.push(JSON.parse(JSON.stringify(bq)));
          }
        });

        return {
          ...base,
          ...parsed,
          checklists: Array.isArray(parsed.checklists) ? parsed.checklists : (base.checklists || []),
          libraryFolders: Array.isArray(parsed.libraryFolders) && parsed.libraryFolders.length > 0 ? parsed.libraryFolders : (base.libraryFolders || []),
          libraryFiles: Array.isArray(parsed.libraryFiles) ? parsed.libraryFiles : (base.libraryFiles || []),
          directMessages: parsed.directMessages && typeof parsed.directMessages === 'object' ? parsed.directMessages : (base.directMessages || {}),
          groupStudySessions: Array.isArray(parsed.groupStudySessions) && parsed.groupStudySessions.length > 0 ? parsed.groupStudySessions : (base.groupStudySessions || []),
          activeGroupStudySessionId: parsed.activeGroupStudySessionId || null,
          securitySettings: parsed.securitySettings && typeof parsed.securitySettings === 'object'
            ? { sessionTimeoutMins: 30, lastActiveTime: Date.now(), ...parsed.securitySettings }
            : { sessionTimeoutMins: 30, lastActiveTime: Date.now() },
          quests: savedQuests.length > 0 ? savedQuests : base.quests,
          forumPosts: parsed.forumPosts && parsed.forumPosts.length > 0 ? parsed.forumPosts : base.forumPosts,
          blogPosts: parsed.blogPosts && parsed.blogPosts.length > 0 ? parsed.blogPosts : base.blogPosts,
          groupChats: parsed.groupChats ? { ...base.groupChats, ...parsed.groupChats } : base.groupChats,
          profile: {
            ...INITIAL_PROFILE,
            ...(base.profile || {}),
            ...(parsed.profile || {}),
            fitnessLevel: (parsed.profile && parsed.profile.fitnessLevel) || (base.profile && base.profile.fitnessLevel) || 1,
            fitnessXp: (parsed.profile && parsed.profile.fitnessXp) !== undefined ? parsed.profile.fitnessXp : (base.profile && base.profile.fitnessXp) || 0
          }
        };
      }
      return base;
    } catch (e) {
      console.warn("Error parsing user data, returning default", e);
    }
    return (userId && userId.startsWith('guest'))
      ? this.getGuestPresetData(this.currentUser || { id: userId })
      : this.getCleanUserDefaultData(this.currentUser || {});
  }

  // --- Cybersecurity: Brute-Force Rate Limiting & Account Lockout ---

  getLoginAttempt(identifier) {
    try {
      const raw = localStorage.getItem(STORAGE_LOGIN_ATTEMPTS_KEY);
      const map = raw ? JSON.parse(raw) : {};
      return map[identifier.toLowerCase().trim()] || { count: 0, lockedUntil: null };
    } catch (e) {
      return { count: 0, lockedUntil: null };
    }
  }

  setLoginAttempt(identifier, record) {
    try {
      const raw = localStorage.getItem(STORAGE_LOGIN_ATTEMPTS_KEY);
      const map = raw ? JSON.parse(raw) : {};
      const key = identifier.toLowerCase().trim();
      if (!record || (record.count === 0 && !record.lockedUntil)) {
        delete map[key];
      } else {
        map[key] = record;
      }
      localStorage.setItem(STORAGE_LOGIN_ATTEMPTS_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  clearLoginAttempt(identifier) {
    this.setLoginAttempt(identifier, null);
  }

  signUp(userData) {
    if (!userData || !userData.username || !userData.email) {
      throw new Error("Please fill in all required registration fields.");
    }

    const cleanUsername = sanitizeInput(userData.username).toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanEmail = sanitizeInput(userData.email).toLowerCase();
    const cleanName = sanitizeInput(userData.name || userData.username);

    if (cleanUsername.length < 3) {
      throw new Error("Username must be at least 3 characters long.");
    }

    // Minimum Cybersecurity Requirement: 8+ characters for password
    if (!userData.password || userData.password.length < 8) {
      throw new Error("Password must be at least 8 characters long to safeguard your student account.");
    }

    const existing = this.users.find(u => 
      u.email.toLowerCase() === cleanEmail || 
      u.username.toLowerCase() === cleanUsername
    );
    if (existing) {
      throw new Error("A student account with this email or username already exists. Please Sign In.");
    }

    // Generate unique salt and salted SHA-256 hash (never store plain text password)
    const salt = generateSalt(16);
    const hash = hashPassword(userData.password, salt);

    const newUser = {
      id: 'upsi_user_' + Date.now(),
      username: cleanUsername,
      name: cleanName,
      email: cleanEmail,
      passwordSalt: salt,
      passwordHash: hash,
      college: userData.college || "Ungku Omar College (KUO)",
      faculty: userData.faculty || "Faculty of Languages and Communication (FBK)",
      programme: userData.programme || "Bachelor Of Education (Teaching English As A Second Language) With Honours",
      matricNo: userData.matricNo || "D202410" + Math.floor(10000 + Math.random() * 90000),
      avatar: userData.avatar || "👩‍🎓",
      photoUrl: userData.photoUrl || null,
      createdAt: new Date().toISOString()
    };

    this.users.push(newUser);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(this.users));
    
    this.currentUser = newUser;
    localStorage.setItem(STORAGE_SESSION_KEY, newUser.id);

    // Create fresh isolated state (0 preset tasks, 0 preset timetable, level 1, 0 XP)
    this.data = this.getCleanUserDefaultData(newUser);
    this.applyThemePalette();
    this.save();
    return newUser;
  }

  signIn(emailOrUsername, password) {
    if (!emailOrUsername || !password) {
      throw new Error("Please enter both your student username/email and password.");
    }

    const idKey = emailOrUsername.toLowerCase().trim();

    // Check if account is currently locked out by brute-force rate limiter
    const attempt = this.getLoginAttempt(idKey);
    if (attempt.lockedUntil && Date.now() < attempt.lockedUntil) {
      const remainingSec = Math.ceil((attempt.lockedUntil - Date.now()) / 1000);
      throw new Error(`Account temporarily locked due to 5 consecutive failed attempts. Please wait ${remainingSec}s before retrying.`);
    }

    const user = this.users.find(u => 
      u.email.toLowerCase() === idKey || u.username.toLowerCase() === idKey
    );

    const check = user ? verifyPassword(password, user) : { valid: false, needsUpgrade: false };

    if (!user || !check.valid) {
      attempt.count = (attempt.count || 0) + 1;
      if (attempt.count >= 5) {
        attempt.lockedUntil = Date.now() + 60000; // 60-second lockout
        this.setLoginAttempt(idKey, attempt);
        throw new Error("Invalid student credentials. 5 failed attempts reached — login temporarily locked for 60 seconds.");
      } else {
        this.setLoginAttempt(idKey, attempt);
        const remaining = 5 - attempt.count;
        throw new Error(`Invalid student credentials. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before temporary lockout.`);
      }
    }

    // Successful login: clear failed attempts
    this.clearLoginAttempt(idKey);

    // Seamless auto-upgrade of legacy plain text credentials to salted SHA-256
    if (check.needsUpgrade || !user.passwordHash) {
      const salt = generateSalt(16);
      user.passwordSalt = salt;
      user.passwordHash = hashPassword(password, salt);
      delete user.password;
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(this.users));
    }

    this.currentUser = user;
    localStorage.setItem(STORAGE_SESSION_KEY, user.id);
    this.data = this.loadUserDataSync(user.id);
    this.touchSessionActivity();
    this.checkDayTransition();
    this.applyThemePalette();
    this.save();
    return user;
  }

  // --- Cybersecurity: Password Change & Inactivity Management ---

  changePassword(oldPassword, newPassword) {
    if (!this.currentUser || this.isGuest()) {
      throw new Error("You must be signed in to a permanent student account to change your password.");
    }
    if (!oldPassword) {
      throw new Error("Please enter your current password.");
    }
    if (!newPassword || newPassword.length < 8) {
      throw new Error("New password must be at least 8 characters long.");
    }

    const user = this.users.find(u => u.id === this.currentUser.id);
    if (!user) {
      throw new Error("Account record not found.");
    }

    const check = verifyPassword(oldPassword, user);
    if (!check.valid) {
      throw new Error("Current password does not match. Please verify and try again.");
    }

    const newSalt = generateSalt(16);
    const newHash = hashPassword(newPassword, newSalt);

    user.passwordSalt = newSalt;
    user.passwordHash = newHash;
    delete user.password; // Remove legacy plain text if present

    this.currentUser.passwordSalt = newSalt;
    this.currentUser.passwordHash = newHash;
    delete this.currentUser.password;

    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(this.users));
    this.notify({ type: 'PASSWORD_CHANGED' });
    return { success: true, message: "Password updated successfully with salted SHA-256 encryption!" };
  }

  getSecuritySettings() {
    if (!this.data) return { sessionTimeoutMins: 30, lastActiveTime: Date.now() };
    if (!this.data.securitySettings) {
      this.data.securitySettings = { sessionTimeoutMins: 30, lastActiveTime: Date.now() };
    }
    return this.data.securitySettings;
  }

  updateSecuritySettings(updates) {
    if (!this.data) return;
    this.data.securitySettings = { ...this.getSecuritySettings(), ...updates };
    this.save();
    this.notify({ type: 'SECURITY_SETTINGS_CHANGED', settings: this.data.securitySettings });
  }

  touchSessionActivity() {
    if (this.data?.securitySettings) {
      this.data.securitySettings.lastActiveTime = Date.now();
    }
  }

  checkSessionInactivity() {
    if (!this.currentUser || this.isGuest()) return false;
    const settings = this.getSecuritySettings();
    const timeoutMins = Number(settings.sessionTimeoutMins) || 30;
    if (timeoutMins <= 0) return false; // 0 = Never
    const elapsedMs = Date.now() - (settings.lastActiveTime || Date.now());
    if (elapsedMs > timeoutMins * 60 * 1000) {
      this.signOut();
      return true; // Session timed out
    }
    return false;
  }

  continueAsGuest() {
    const guestUser = {
      id: "guest_" + Date.now(),
      name: "Guest Scholar",
      username: "guest_scholar",
      email: "guest@siswa.upsi.edu.my",
      college: "Ungku Omar College (KUO)",
      faculty: "Faculty of Languages and Communication (FBK)",
      programme: "Bachelor Of Education (Teaching English As A Second Language) With Honours"
    };
    this.currentUser = guestUser;
    localStorage.setItem(STORAGE_SESSION_KEY, guestUser.id);
    
    // Full feature presets & unlimited money (999,999 coins, level 25) for Guest Mode
    this.data = this.getGuestPresetData(guestUser);
    this.applyThemePalette();
    this.save();
    return guestUser;
  }

  signOut() {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    this.currentUser = null;
    this.data = this.getCleanUserDefaultData({});
    this.applyThemePalette();
    this.notify({ type: 'AUTH_LOGOUT' });
  }

  save() {
    if (!this.currentUser || !this.data) return;
    try {
      const storageKey = `UPSICONNECT_USER_DATA_${this.currentUser.id}`;
      localStorage.setItem(storageKey, JSON.stringify(this.data));
    } catch (e) {
      console.error("Failed to persist user state locally", e);
    }
    this.notify();
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notify(eventData = { type: 'STATE_CHANGED' }) {
    this.listeners.forEach(cb => {
      try {
        cb(this.data, eventData);
      } catch (e) {
        console.error("State listener error:", e);
      }
    });
  }

  // --- Daily Login Reward (Check-In) System ---

  checkDailyLoginReward() {
    if (!this.data || !this.data.profile) return { canClaim: false, day: 1 };
    const today = new Date().toISOString().split('T')[0];
    const { lastClaimedRewardDate, rewardStreakDay } = this.data.profile;

    if (lastClaimedRewardDate === today) {
      return { canClaim: false, day: rewardStreakDay || 1 };
    }

    return { canClaim: true, day: rewardStreakDay || 1 };
  }

  claimDailyLoginReward() {
    const today = new Date().toISOString().split('T')[0];
    const { canClaim, day } = this.checkDailyLoginReward();
    if (!canClaim) return null;

    const rewardConfig = DAILY_LOGIN_REWARDS.find(r => r.day === day) || DAILY_LOGIN_REWARDS[0];
    
    this.data.profile.coins += rewardConfig.coins;
    this.data.profile.xp += rewardConfig.xp;
    this.data.profile.lastClaimedRewardDate = today;

    // Advance streak day (1-7 cycling)
    const nextDay = (day % 7) + 1;
    this.data.profile.rewardStreakDay = nextDay;

    sound.playCoinReward();
    if (window.confetti) {
      window.confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }

    this.save();
    return rewardConfig;
  }

  // --- Gamification, XP, Fitness Level & Rank Math ---

  getRankInfo(studentLevel, fitnessLevel) {
    const sLvl = studentLevel !== undefined ? studentLevel : (this.data?.profile?.level || 1);
    const fLvl = fitnessLevel !== undefined ? fitnessLevel : (this.data?.profile?.fitnessLevel || 1);
    return calculateRankInfo(sLvl, fLvl);
  }

  getAllRanksProgress(studentLevel, fitnessLevel) {
    const sLvl = studentLevel !== undefined ? studentLevel : (this.data?.profile?.level || 1);
    const fLvl = fitnessLevel !== undefined ? fitnessLevel : (this.data?.profile?.fitnessLevel || 1);
    return getAllRanksProgress(sLvl, fLvl);
  }

  getXpForNextLevel(level) {
    return (level || 1) * 200;
  }

  getFitnessXpForNextLevel(fitnessLevel) {
    return (fitnessLevel || 1) * 150;
  }

  addFitnessXP(amount, reason = "Athletic Activity Completed") {
    if (!this.data || !this.data.profile) return;
    if (this.data.profile.fitnessLevel === undefined) this.data.profile.fitnessLevel = 1;
    if (this.data.profile.fitnessXp === undefined) this.data.profile.fitnessXp = 0;

    this.data.profile.fitnessXp += amount;
    let currentReq = this.getFitnessXpForNextLevel(this.data.profile.fitnessLevel);
    let leveledUp = false;

    while (this.data.profile.fitnessXp >= currentReq) {
      this.data.profile.fitnessXp -= currentReq;
      this.data.profile.fitnessLevel += 1;
      currentReq = this.getFitnessXpForNextLevel(this.data.profile.fitnessLevel);
      leveledUp = true;
      this.data.profile.coins = (this.data.profile.coins || 0) + 40;
    }

    if (leveledUp) {
      sound.playLevelUp();
      this.addNotification(`💪 FITNESS LEVEL UP! Reached Fitness Level ${this.data.profile.fitnessLevel}!`, "level");
      if (window.confetti) {
        window.confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 } });
      }
    }

    this.progressQuest('wq_fitness_streak', amount);
    this.progressQuest('mq_scholar_athlete', amount);
    this.checkAchievements();
    this.save();
    this.notify({ type: 'FITNESS_XP_GAINED', amount, reason, leveledUp, fitnessLevel: this.data.profile.fitnessLevel });
  }

  addXP(amount, reason = "Activity Completed", coinsBonus = 0) {
    if (!this.data || !this.data.profile) return;
    this.data.profile.xp += amount;
    
    const earnedCoins = coinsBonus > 0 ? coinsBonus : Math.max(5, Math.floor(amount / 3));
    this.data.profile.coins += earnedCoins;

    let currentReq = this.getXpForNextLevel(this.data.profile.level);
    let leveledUp = false;

    while (this.data.profile.xp >= currentReq) {
      this.data.profile.xp -= currentReq;
      this.data.profile.level += 1;
      currentReq = this.getXpForNextLevel(this.data.profile.level);
      leveledUp = true;
      this.data.profile.coins += 50;
    }

    if (leveledUp) {
      sound.playLevelUp();
      this.addNotification(`🎉 LEVEL UP! You reached Student Level ${this.data.profile.level}!`, "level");
      if (window.confetti) {
        window.confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      }
    } else {
      sound.playXpGain();
    }

    this.checkAchievements();
    this.save();
    this.notify({ type: 'XP_GAINED', amount, earnedCoins, reason, leveledUp, level: this.data.profile.level });
  }

  // --- UPSI Coins & Shop Economy ---

  buyShopItem(itemId) {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) throw new Error("Item not found in shop catalog.");

    if (this.data.profile.coins < item.price) {
      throw new Error(`Insufficient UPSI Coins! You need ${item.price} coins.`);
    }

    if (this.data.profile.inventory.includes(itemId)) {
      throw new Error("You already own this customization item!");
    }

    this.data.profile.coins -= item.price;
    this.data.profile.inventory.push(itemId);
    
    if (item.category === 'borders') this.data.profile.equipped.border = itemId;
    if (item.category === 'frames') this.data.profile.equipped.frame = itemId;
    if (item.category === 'titles') this.data.profile.equipped.title = itemId;
    if (item.category === 'themes') {
      this.data.profile.equipped.theme = itemId;
      this.applyThemePalette();
    }

    sound.playSuccess();
    if (window.confetti) {
      window.confetti({ particleCount: 80, spread: 70 });
    }
    this.addNotification(`🛒 Purchased and equipped: ${item.name}!`, "achievement");
    this.save();
  }

  equipItem(itemId) {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return;

    if (item.category === 'borders') this.data.profile.equipped.border = itemId;
    if (item.category === 'frames') this.data.profile.equipped.frame = itemId;
    if (item.category === 'titles') this.data.profile.equipped.title = itemId;
    if (item.category === 'themes') {
      this.data.profile.equipped.theme = itemId;
      this.applyThemePalette();
    }

    sound.playClick();
    this.save();
  }

  unequipItem(category) {
    if (category === 'themes') {
      this.data.profile.equipped.theme = 'theme_upsi_royal';
      this.applyThemePalette();
    } else if (this.data.profile.equipped[category]) {
      this.data.profile.equipped[category] = null;
    }
    sound.playClick();
    this.save();
  }

  // --- Friends & Student Directory System ---

  getAllStudentsDirectory() {
    const map = new Map();
    MOCK_STUDENT_DIRECTORY.forEach(s => map.set(s.id, { ...s }));

    // Merge locally registered student accounts
    (this.users || []).forEach(u => {
      if (this.currentUser && u.id === this.currentUser.id) return;
      let uSaved = null;
      try {
        const raw = localStorage.getItem(`UPSICONNECT_USER_DATA_${u.id}`);
        if (raw) uSaved = JSON.parse(raw)?.profile;
      } catch (e) {}
      map.set(u.id, {
        id: u.id,
        name: uSaved?.name || u.name || u.username,
        username: uSaved?.username || u.username,
        matric: uSaved?.matricNo || u.matricNo || 'D20241099999',
        faculty: uSaved?.faculty || u.faculty || 'Faculty of Languages and Communication (FBK)',
        programme: uSaved?.programme || u.programme || 'Bachelor of Education with Honours',
        college: uSaved?.college || u.college || 'Ungku Omar College (KUO)',
        xp: uSaved?.xp || 0,
        level: uSaved?.level || 1,
        fitnessLevel: uSaved?.fitnessLevel || 1,
        streak: uSaved?.streak || 1,
        avatar: uSaved?.avatar || u.avatar || '👩‍🎓',
        photoUrl: uSaved?.photoUrl || u.photoUrl || null,
        title: uSaved?.title || 'Freshman Explorer',
        bio: uSaved?.bio || 'UPSI Student Scholar'
      });
    });

    // Merge synced online students
    (this.onlineSocialProfiles || []).forEach(op => {
      if (this.currentUser && op.id === this.currentUser.id) return;
      if (!map.has(op.id)) {
        map.set(op.id, { ...op });
      }
    });

    return Array.from(map.values());
  }

  searchStudents(query) {
    const all = this.getAllStudentsDirectory();
    const q = (query || "").toLowerCase().trim();
    if (!q) return all;

    return all.filter(s => 
      (s.name || '').toLowerCase().includes(q) ||
      (s.username || '').toLowerCase().includes(q) ||
      (s.faculty || '').toLowerCase().includes(q) ||
      (s.matric || '').toLowerCase().includes(q) ||
      (s.college || '').toLowerCase().includes(q)
    );
  }

  getStudentById(identifier) {
    if (!identifier) return null;
    const clean = String(identifier).replace(/\s*\(You\)$/i, '').trim().toLowerCase();

    // Check if viewing own profile
    if (this.data?.profile) {
      const p = this.data.profile;
      if (
        clean === String(this.currentUser?.id || '').toLowerCase() ||
        clean === String(p.name || '').toLowerCase() ||
        clean === String(p.username || '').toLowerCase()
      ) {
        return {
          id: this.currentUser?.id || p.id || 'user_self',
          name: p.name || p.username,
          username: p.username || 'scholar',
          matric: p.matricNo || 'D20241099999',
          faculty: p.faculty || 'FBK',
          programme: p.programme || 'Bachelor of Education with Honours',
          college: p.college || 'Ungku Omar College (KUO)',
          xp: p.xp || 0,
          level: p.level || 1,
          fitnessLevel: p.fitnessLevel || 1,
          streak: p.streak || 1,
          avatar: p.avatar || '👩‍🎓',
          photoUrl: p.photoUrl || null,
          title: p.title || 'Freshman Explorer',
          bio: p.bio || 'Continuous learning, mental balance, and academic excellence.',
          isSelf: true
        };
      }
    }

    const all = this.getAllStudentsDirectory();
    const found = all.find(s =>
      String(s.id).toLowerCase() === clean ||
      String(s.username || '').toLowerCase() === clean ||
      String(s.name || '').toLowerCase() === clean
    );
    if (found) return found;

    // Synthesize a friendly profile for squad/chat guest peers (e.g. Captain Azlan)
    return {
      id: 'peer_' + clean.replace(/[^a-z0-9]/g, '_'),
      name: String(identifier).replace(/\s*\(You\)$/i, '').trim(),
      username: clean.replace(/[^a-z0-9]/g, '_'),
      matric: 'D20231088412',
      faculty: 'Faculty of Human Sciences (FSK)',
      programme: 'Bachelor of Education with Honours',
      college: 'Aminuddin Baki College (KAB)',
      xp: 960,
      level: 5,
      fitnessLevel: 7,
      streak: 9,
      avatar: '🛡️',
      title: 'Wellness Warrior',
      bio: 'Dedicated to campus leadership, peer support, and healthy active routines at UPSI.'
    };
  }

  getFriendsList() {
    const friendIds = this.data?.profile?.friends || [];
    const all = this.getAllStudentsDirectory();
    return all.filter(s => friendIds.includes(s.id));
  }

  addFriend(studentId) {
    if (!this.data.profile.friends) this.data.profile.friends = [];
    if (!this.data.profile.friends.includes(studentId)) {
      this.data.profile.friends.push(studentId);
      const student = this.getStudentById(studentId);
      sound.playSuccess();
      this.addNotification(`🤝 You connected with ${student?.name || 'a new student'}!`, "achievement");
      this.progressQuest('wq_squad_active', 1);
      this.progressQuest('wq_social_network', 1);
      this.save();
    }
  }

  removeFriend(studentId) {
    if (!this.data.profile.friends) return;
    this.data.profile.friends = this.data.profile.friends.filter(id => id !== studentId);
    sound.playClick();
    this.save();
  }

  // --- Quests Engine ---

  progressQuest(questId, amount = 1) {
    if (!this.data || !Array.isArray(this.data.quests)) return;
    const quest = this.data.quests.find(q => q.id === questId);
    if (!quest || quest.claimed) return;

    quest.progress = Math.min(quest.target, (quest.progress || 0) + amount);
    if (quest.progress >= quest.target) {
      quest.completed = true;
    }
  }

  claimQuest(questId) {
    const quest = this.data.quests.find(q => q.id === questId);
    if (quest && (quest.completed || quest.progress >= quest.target) && !quest.claimed) {
      quest.claimed = true;
      quest.completed = true;
      
      const coins = quest.coins || Math.floor(quest.xp / 2);
      this.addXP(quest.xp, `Quest Completed: ${quest.title}`, coins);
      if (quest.fitnessXp) {
        this.addFitnessXP(quest.fitnessXp, `Fitness Quest Bonus: ${quest.title}`);
      }

      if (quest.cosmeticReward && !this.data.profile.inventory.includes(quest.cosmeticReward)) {
        this.data.profile.inventory.push(quest.cosmeticReward);
        this.addNotification(`🎁 Cosmetic Trophy Unlocked: ${quest.cosmeticReward}!`, "achievement");
      }

      if (window.confetti) {
        window.confetti({ particleCount: 70, spread: 60 });
      }
      this.save();
    }
  }

  addCustomQuest(questData) {
    const newQuest = {
      id: 'custom_quest_' + Date.now(),
      type: questData.type || 'daily',
      category: questData.category || 'productivity',
      title: questData.title,
      description: questData.description || 'Custom self-directed mission',
      difficulty: questData.difficulty || 'medium',
      xp: questData.difficulty === 'hard' ? 120 : questData.difficulty === 'medium' ? 60 : 30,
      coins: questData.difficulty === 'hard' ? 35 : questData.difficulty === 'medium' ? 20 : 10,
      target: parseInt(questData.target) || 1,
      unit: questData.unit || 'times',
      progress: 0,
      completed: false,
      claimed: false,
      icon: questData.icon || '🎯'
    };
    this.data.quests.unshift(newQuest);
    this.save();
  }

  // --- Mental Health Actions ---

  logMood(mood, note = '') {
    this.data.todayLogs.mood = mood;
    this.data.todayLogs.moodNote = note;

    const newEntry = {
      id: Date.now(),
      mood,
      note,
      timestamp: new Date().toISOString()
    };
    this.data.mentalHealth.moodLog.unshift(newEntry);
    if (this.data.mentalHealth.moodLog.length > 50) this.data.mentalHealth.moodLog.pop();

    const moodQuest = this.data.quests.find(q => q.id === 'dq_mood_check');
    if (moodQuest) {
      moodQuest.progress = 1;
      moodQuest.completed = true;
    }

    this.addXP(15, `Mood Check-in (${mood})`, 5);
    this.save();
  }

  logGratitude(text) {
    if (!text.trim()) return;
    const entry = {
      id: Date.now(),
      text: text.trim(),
      timestamp: new Date().toISOString()
    };
    this.data.mentalHealth.gratitudeLog.unshift(entry);

    const gratQuest = this.data.quests.find(q => q.id === 'dq_gratitude');
    if (gratQuest) {
      gratQuest.progress = 1;
      gratQuest.completed = true;
    }

    this.addXP(30, "Gratitude Journal Reflection", 10);
    this.save();
  }

  logBreathingExercise(cycles = 3) {
    this.data.mentalHealth.breathingCyclesCompleted += cycles;

    const breathQuest = this.data.quests.find(q => q.id === 'dq_breathing');
    if (breathQuest) {
      breathQuest.progress += cycles;
      if (breathQuest.progress >= breathQuest.target) breathQuest.completed = true;
    }

    this.addXP(35, `4-7-8 Breathing Reset (${cycles} cycles)`, 10);
    this.addFitnessXP(15, "Mindful Breathing Reset");
    this.checkAchievements();
    this.save();
  }

  logMeditationSession(minutes = 10) {
    this.data.mentalHealth.meditationSessionsCompleted += 1;

    const zenQuest = this.data.quests.find(q => q.id === 'wq_mindfulness_series');
    if (zenQuest) {
      zenQuest.progress += 1;
      if (zenQuest.progress >= zenQuest.target) zenQuest.completed = true;
    }

    this.addXP(40, `Guided Meditation Session (${minutes} mins)`, 15);
    this.addFitnessXP(20, "Mindful Meditation Session");
    this.checkAchievements();
    this.save();
  }

  logWater(amountMl) {
    this.data.todayLogs.waterIntake = Math.max(0, this.data.todayLogs.waterIntake + amountMl);
    
    const waterQuest = this.data.quests.find(q => q.id === 'dq_water');
    if (waterQuest) {
      waterQuest.progress = this.data.todayLogs.waterIntake;
      if (waterQuest.progress >= waterQuest.target) waterQuest.completed = true;
    }

    this.addXP(15, `Hydration Log (+${amountMl}ml)`, 5);
    this.addFitnessXP(Math.max(5, Math.round(amountMl / 100)), "Hydration Boost");
    this.checkAchievements();
    this.save();
  }

  logSleep(hours, quality, bedTime, wakeTime) {
    this.data.todayLogs.sleepHours = parseFloat(hours) || 0;
    this.data.todayLogs.sleepQuality = parseInt(quality) || 3;
    if (bedTime) this.data.todayLogs.bedTime = bedTime;
    if (wakeTime) this.data.todayLogs.wakeTime = wakeTime;

    const sleepQuest = this.data.quests.find(q => q.id === 'dq_sleep');
    if (sleepQuest) {
      sleepQuest.progress = this.data.todayLogs.sleepHours;
      if (sleepQuest.progress >= sleepQuest.target) sleepQuest.completed = true;
    }

    this.addXP(25, "Sleep Quality Check-in", 10);
    this.addFitnessXP(25, "Restorative Sleep");
    this.checkAchievements();
    this.save();
  }

  // --- Physical Fitness & Exercise Actions ---

  logExercise(exerciseItem) {
    if (!this.data.mentalHealth) {
      this.data.mentalHealth = {};
    }
    if (!this.data.mentalHealth.exerciseLog) {
      this.data.mentalHealth.exerciseLog = [];
    }

    const duration = parseInt(exerciseItem.durationMins) || 30;
    const intensity = exerciseItem.intensity || 'medium';
    const rateMultiplier = intensity === 'high' ? 9.5 : intensity === 'medium' ? 7.5 : 5.0;
    const defaultCal = Math.round(duration * rateMultiplier);
    const calories = parseInt(exerciseItem.calories) || defaultCal;
    const now = new Date();
    const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const todayStr = now.toISOString().split('T')[0];

    const newLog = {
      id: 'ex_' + Date.now(),
      date: todayStr,
      time: timeStr,
      type: exerciseItem.type || 'jogging',
      typeName: exerciseItem.typeName || 'Jogging / Running',
      title: exerciseItem.title || 'Campus Workout Session',
      durationMins: duration,
      calories: calories,
      intensity: intensity,
      location: exerciseItem.location || 'UPSI Campus',
      notes: exerciseItem.notes || ''
    };

    this.data.mentalHealth.exerciseLog.unshift(newLog);
    if (this.data.mentalHealth.exerciseLog.length > 50) this.data.mentalHealth.exerciseLog.pop();

    this.data.todayLogs.exerciseMinutes = (this.data.todayLogs.exerciseMinutes || 0) + duration;
    this.data.todayLogs.caloriesBurned = (this.data.todayLogs.caloriesBurned || 0) + calories;
    this.data.todayLogs.exerciseType = newLog.title;

    // Update Daily Quest
    const walkQuest = this.data.quests.find(q => q.id === 'dq_campus_walk');
    if (walkQuest) {
      walkQuest.progress = (walkQuest.progress || 0) + duration;
      if (walkQuest.progress >= walkQuest.target) walkQuest.completed = true;
    }

    const xpEarned = Math.min(100, Math.round(duration * 1.5) + (intensity === 'high' ? 20 : intensity === 'medium' ? 10 : 5));
    const coinsEarned = Math.min(40, Math.round(duration / 3) + 5);

    this.addXP(xpEarned, `Physical Workout Logged: ${newLog.title} (${duration}m • ${calories} kcal)`, coinsEarned);
    this.progressQuest('dq_fitness_boost', 1);
    this.addFitnessXP(Math.round(duration * 1.5), `Workout: ${newLog.title}`);
    sound.playSuccess();
    if (window.confetti) {
      window.confetti({ particleCount: 75, spread: 65 });
    }

    this.checkAchievements();
    this.save();
    return newLog;
  }

  deleteExercise(exerciseId) {
    if (!this.data.mentalHealth?.exerciseLog) return;
    const item = this.data.mentalHealth.exerciseLog.find(e => e.id === exerciseId);
    if (item) {
      this.data.todayLogs.exerciseMinutes = Math.max(0, (this.data.todayLogs.exerciseMinutes || 0) - (item.durationMins || 0));
      this.data.todayLogs.caloriesBurned = Math.max(0, (this.data.todayLogs.caloriesBurned || 0) - (item.calories || 0));
      this.data.mentalHealth.exerciseLog = this.data.mentalHealth.exerciseLog.filter(e => e.id !== exerciseId);
      sound.playClick();
      this.save();
    }
  }

  // --- Pomodoro Focus Actions ---

  logPomodoroSession(minutes, subject = "General", quizScore = null) {
    this.data.todayLogs.pomodoroSessions += 1;
    this.data.todayLogs.studyMinutes += minutes;

    const pomQuest = this.data.quests.find(q => q.id === 'dq_pomodoro');
    if (pomQuest) {
      pomQuest.progress = this.data.todayLogs.pomodoroSessions;
      if (pomQuest.progress >= pomQuest.target) pomQuest.completed = true;
    }

    const studyQuest = this.data.quests.find(q => q.id === 'wq_study_marathon');
    if (studyQuest) {
      studyQuest.progress += minutes;
      if (studyQuest.progress >= studyQuest.target) studyQuest.completed = true;
    }

    let xpBonus = 40;
    let coinsBonus = 15;
    if (quizScore !== null) {
      xpBonus += (quizScore * 20);
      coinsBonus += (quizScore * 10);
      
      if (quizScore >= 3) {
        const mqQuiz = this.data.quests.find(q => q.id === 'mq_quiz_ace');
        if (mqQuiz) {
          mqQuiz.progress += 1;
          if (mqQuiz.progress >= mqQuiz.target) mqQuiz.completed = true;
        }
      }
    }

    this.addXP(xpBonus, `Pomodoro Focus (${minutes}m in ${subject})`, coinsBonus);
    this.checkAchievements();
    this.save();
  }

  // --- Task & Eisenhower Actions ---

  addTask(task) {
    const defaultSubject = task.subject || task.category || 'BBI3013 English for Academic Communication';
    const newTask = {
      id: 'task_' + Date.now(),
      title: task.title,
      quadrant: task.quadrant || 'do_first',
      subject: defaultSubject,
      dueDate: task.dueDate || new Date().toISOString().split('T')[0],
      completed: false,
      priority: task.priority || 'medium',
      xpReward: task.xpReward || (task.quadrant === 'do_first' ? 50 : task.quadrant === 'schedule' ? 40 : 25)
    };
    this.data.tasks.unshift(newTask);
    sound.playClick();
    this.save();
    return newTask;
  }

  updateTaskQuadrant(taskId, newQuadrant) {
    const task = this.data.tasks.find(t => t.id === taskId);
    if (task) {
      task.quadrant = newQuadrant;
      this.save();
    }
  }

  toggleTaskCompleted(taskId) {
    const task = this.data.tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      if (task.completed) {
        this.addXP(task.xpReward || 40, `Task Completed: ${task.title}`, 15);
        if (task.quadrant === 'do_first') {
          const dqEis = this.data.quests.find(q => q.id === 'dq_eisenhower');
          if (dqEis) {
            dqEis.progress += 1;
            if (dqEis.progress >= dqEis.target) dqEis.completed = true;
          }
        }
      }
      this.save();
    }
  }

  deleteTask(taskId) {
    this.data.tasks = this.data.tasks.filter(t => t.id !== taskId);
    this.save();
  }

  // --- Custom Checklists & Deadlines Actions ---

  ensureChecklists() {
    if (!Array.isArray(this.data.checklists)) {
      this.data.checklists = [];
    }
    return this.data.checklists;
  }

  addChecklist(payload = {}) {
    this.ensureChecklists();
    const rawItems = Array.isArray(payload.initialItems)
      ? payload.initialItems
      : (Array.isArray(payload.items) ? payload.items : []);
    const items = rawItems
      .map(txt => (typeof txt === 'string' ? txt.trim() : String(txt?.text || '').trim()))
      .filter(Boolean)
      .map((text, idx) => ({
        id: `chi_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
        text,
        completed: false,
        rewarded: false
      }));

    const newChecklist = {
      id: `chk_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title: String(payload.title || 'Untitled Checklist').trim(),
      category: payload.category || 'Assignment',
      courseCode: String(payload.courseCode || '').trim(),
      dueDate: payload.dueDate || '',
      dueTime: payload.dueTime || '23:59',
      priority: payload.priority || 'medium',
      notes: String(payload.notes || '').trim(),
      rewardClaimed: false,
      createdAt: new Date().toISOString().split('T')[0],
      items
    };

    this.data.checklists.unshift(newChecklist);
    sound.playClick();
    this.save();
    return newChecklist;
  }

  updateChecklist(checklistId, updates = {}) {
    this.ensureChecklists();
    const cl = this.data.checklists.find(c => c.id === checklistId);
    if (!cl) return null;

    if (updates.title !== undefined) cl.title = String(updates.title).trim() || cl.title;
    if (updates.category !== undefined) cl.category = updates.category;
    if (updates.courseCode !== undefined) cl.courseCode = String(updates.courseCode).trim();
    if (updates.dueDate !== undefined) cl.dueDate = updates.dueDate;
    if (updates.dueTime !== undefined) cl.dueTime = updates.dueTime;
    if (updates.priority !== undefined) cl.priority = updates.priority;
    if (updates.notes !== undefined) cl.notes = String(updates.notes).trim();

    this.save();
    return cl;
  }

  duplicateChecklist(checklistId) {
    this.ensureChecklists();
    const source = this.data.checklists.find(c => c.id === checklistId);
    if (!source) return null;

    const copy = {
      ...JSON.parse(JSON.stringify(source)),
      id: `chk_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title: `${source.title} (Copy)`,
      rewardClaimed: false,
      createdAt: new Date().toISOString().split('T')[0],
      items: (source.items || []).map((it, idx) => ({
        id: `chi_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
        text: it.text,
        completed: false,
        rewarded: false
      }))
    };

    this.data.checklists.unshift(copy);
    sound.playClick();
    this.save();
    return copy;
  }

  deleteChecklist(checklistId) {
    this.ensureChecklists();
    this.data.checklists = this.data.checklists.filter(c => c.id !== checklistId);
    this.save();
  }

  addChecklistItem(checklistId, itemText) {
    this.ensureChecklists();
    const cl = this.data.checklists.find(c => c.id === checklistId);
    const cleanText = String(itemText || '').trim();
    if (!cl || !cleanText) return null;

    if (!Array.isArray(cl.items)) cl.items = [];
    const newItem = {
      id: `chi_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      text: cleanText,
      completed: false,
      rewarded: false
    };
    cl.items.push(newItem);
    this.save();
    return newItem;
  }

  toggleChecklistItem(checklistId, itemId) {
    this.ensureChecklists();
    const cl = this.data.checklists.find(c => c.id === checklistId);
    if (!cl || !Array.isArray(cl.items)) return null;

    const item = cl.items.find(i => i.id === itemId);
    if (!item) return null;

    item.completed = !item.completed;

    if (item.completed && !item.rewarded) {
      item.rewarded = true;
      this.addXP(10, `Checklist Step Done: ${item.text}`, 5);
    }

    const allDone = cl.items.length > 0 && cl.items.every(i => i.completed);
    if (allDone && !cl.rewardClaimed) {
      cl.rewardClaimed = true;
      this.addXP(30, `Completed Full Checklist: ${cl.title}`, 15);
      const dqEis = this.data.quests.find(q => q.id === 'dq_eisenhower');
      if (dqEis) {
        dqEis.progress += 1;
        if (dqEis.progress >= dqEis.target) dqEis.completed = true;
      }
      if (typeof window !== 'undefined' && window.confetti) {
        window.confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
      }
      this.addNotification(`✅ Checklist 100% Complete: "${cl.title}" (+30 XP & +15 Coins)!`, 'achievement');
    }

    this.save();
    return item;
  }

  deleteChecklistItem(checklistId, itemId) {
    this.ensureChecklists();
    const cl = this.data.checklists.find(c => c.id === checklistId);
    if (!cl || !Array.isArray(cl.items)) return;
    cl.items = cl.items.filter(i => i.id !== itemId);
    this.save();
  }

  clearCompletedChecklistItems(checklistId) {
    this.ensureChecklists();
    const cl = this.data.checklists.find(c => c.id === checklistId);
    if (!cl || !Array.isArray(cl.items)) return;
    cl.items = cl.items.filter(i => !i.completed);
    this.save();
  }

  // --- Student Library & Local Document Vault Actions ---

  ensureLibrary() {
    if (!this.data) return { folders: [], files: [] };
    if (!Array.isArray(this.data.libraryFolders)) {
      this.data.libraryFolders = [
        { id: "fld_general", name: "General Materials", icon: "📁", color: "indigo", parentId: "root", createdAt: new Date().toISOString().split('T')[0] }
      ];
    }
    if (!Array.isArray(this.data.libraryFiles)) {
      this.data.libraryFiles = [];
    }
    return {
      folders: this.data.libraryFolders,
      files: this.data.libraryFiles
    };
  }

  addLibraryFile(filePayload = {}) {
    this.ensureLibrary();
    const cleanName = String(filePayload.name || 'Untitled Document').trim();
    const size = Number(filePayload.fileSize) || 0;
    const formatSize = (bytes) => {
      if (!bytes || bytes <= 0) return '0 B';
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const newDoc = {
      id: filePayload.id || `doc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: cleanName,
      folderId: filePayload.folderId || 'root',
      category: filePayload.category || 'document', // document, slide, sheet, note, image, audio, code, other
      courseCode: String(filePayload.courseCode || 'General').trim().toUpperCase(),
      fileSize: size,
      fileSizeFormatted: filePayload.fileSizeFormatted || formatSize(size),
      mimeType: filePayload.mimeType || 'application/octet-stream',
      dataUrl: filePayload.dataUrl || null,
      textContent: typeof filePayload.textContent === 'string' ? filePayload.textContent : '',
      isStarred: Boolean(filePayload.isStarred),
      tags: Array.isArray(filePayload.tags) ? filePayload.tags : [],
      notes: String(filePayload.notes || '').trim(),
      createdAt: filePayload.createdAt || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    this.data.libraryFiles.unshift(newDoc);
    sound.playClick();
    this.addXP(20, `Added Study Material: ${cleanName}`, 10);
    this.addNotification(`📚 Material added to Library: "${cleanName}" (+20 XP & +10 Coins)`, 'achievement');
    this.save();
    return newDoc;
  }

  updateLibraryFile(fileId, updates = {}) {
    this.ensureLibrary();
    const file = this.data.libraryFiles.find(f => f.id === fileId);
    if (!file) return null;

    if (updates.name !== undefined) file.name = String(updates.name).trim();
    if (updates.folderId !== undefined) file.folderId = updates.folderId;
    if (updates.category !== undefined) file.category = updates.category;
    if (updates.courseCode !== undefined) file.courseCode = String(updates.courseCode).trim().toUpperCase();
    if (updates.tags !== undefined) file.tags = Array.isArray(updates.tags) ? updates.tags : [];
    if (updates.notes !== undefined) file.notes = String(updates.notes).trim();
    if (updates.textContent !== undefined) file.textContent = updates.textContent;
    if (updates.dataUrl !== undefined) file.dataUrl = updates.dataUrl;
    if (updates.isStarred !== undefined) file.isStarred = Boolean(updates.isStarred);
    file.updatedAt = new Date().toISOString().split('T')[0];

    this.save();
    return file;
  }

  deleteLibraryFile(fileId) {
    this.ensureLibrary();
    this.data.libraryFiles = this.data.libraryFiles.filter(f => f.id !== fileId);
    this.save();
  }

  toggleStarLibraryFile(fileId) {
    this.ensureLibrary();
    const file = this.data.libraryFiles.find(f => f.id === fileId);
    if (!file) return false;
    file.isStarred = !file.isStarred;
    this.save();
    return file.isStarred;
  }

  createLibraryFolder(folderPayload = {}) {
    this.ensureLibrary();
    const cleanName = String(folderPayload.name || 'New Folder').trim();
    const newFolder = {
      id: folderPayload.id || `fld_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: cleanName,
      icon: folderPayload.icon || '📁',
      color: folderPayload.color || 'indigo',
      parentId: folderPayload.parentId || 'root',
      createdAt: new Date().toISOString().split('T')[0]
    };
    this.data.libraryFolders.push(newFolder);
    sound.playClick();
    this.save();
    return newFolder;
  }

  deleteLibraryFolder(folderId) {
    this.ensureLibrary();
    this.data.libraryFolders = this.data.libraryFolders.filter(f => f.id !== folderId);
    // Move any files in that folder to root
    this.data.libraryFiles.forEach(f => {
      if (f.folderId === folderId) f.folderId = 'root';
    });
    this.save();
  }

  moveFileToFolder(fileId, targetFolderId) {
    this.ensureLibrary();
    const file = this.data.libraryFiles.find(f => f.id === fileId);
    if (!file) return false;
    file.folderId = targetFolderId || 'root';
    file.updatedAt = new Date().toISOString().split('T')[0];
    this.save();
    return true;
  }

  // --- Peer Direct Messages (DMs) & Document Sharing Actions ---

  ensureDirectMessages() {
    if (!this.data) return {};
    if (!this.data.directMessages || typeof this.data.directMessages !== 'object') {
      this.data.directMessages = {};
    }
    return this.data.directMessages;
  }

  getDirectMessages(conversationId) {
    this.ensureDirectMessages();
    return this.data.directMessages[conversationId] || [];
  }

  sendDirectMessage(conversationId, messagePayload = {}) {
    this.ensureDirectMessages();
    if (!this.data.directMessages[conversationId]) {
      this.data.directMessages[conversationId] = [];
    }

    const senderProfile = this.data.profile || {};
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullTime = `${now.toISOString().split('T')[0]} ${timeFormatted}`;

    const newMsg = {
      id: `dm_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      senderId: 'self',
      senderName: senderProfile.name || senderProfile.username || 'You',
      senderAvatar: senderProfile.avatar || '👩‍🎓',
      text: String(messagePayload.text || '').trim(),
      time: timeFormatted,
      timestamp: fullTime,
      sharedDoc: messagePayload.sharedDoc || null
    };

    this.data.directMessages[conversationId].push(newMsg);
    sound.playClick();

    if (newMsg.sharedDoc) {
      this.addXP(25, `Shared Study Material: ${newMsg.sharedDoc.name}`, 15);
      this.addNotification(`📤 Document shared in chat: "${newMsg.sharedDoc.name}" (+25 XP & +15 Coins)`, 'achievement');
    } else {
      this.addXP(10, 'Sent Direct Message to Peer', 5);
    }

    this.pushOnlineSocialAction('SEND_DIRECT_MESSAGE', {
      conversationId,
      message: newMsg
    });

    this.save();
    return newMsg;
  }

  receivePeerMessage(conversationId, peerStudent, replyText, sharedDoc = null) {
    this.ensureDirectMessages();
    if (!this.data.directMessages[conversationId]) {
      this.data.directMessages[conversationId] = [];
    }

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullTime = `${now.toISOString().split('T')[0]} ${timeFormatted}`;

    const newMsg = {
      id: `dm_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      senderId: peerStudent.id,
      senderName: peerStudent.name,
      senderAvatar: peerStudent.avatar || '👨‍🎓',
      text: replyText,
      time: timeFormatted,
      timestamp: fullTime,
      sharedDoc
    };

    this.data.directMessages[conversationId].push(newMsg);
    this.addNotification(`💬 New DM from ${peerStudent.name}: "${replyText.substring(0, 45)}..."`, 'social');
    this.save();
    return newMsg;
  }

  shareDocumentToDM(targetStudentId, docData, messageText = '') {
    const convId = `conv_${targetStudentId}`;
    const defaultText = messageText.trim() || `Here is a study document from my Library: ${docData.name}`;
    return this.sendDirectMessage(convId, {
      text: defaultText,
      sharedDoc: docData
    });
  }

  shareDocumentToGroup(groupId, docData, messageText = '') {
    if (!this.data.groupChats) this.data.groupChats = {};
    if (!this.data.groupChats[groupId]) this.data.groupChats[groupId] = [];

    const senderProfile = this.data.profile || {};
    const defaultText = messageText.trim() || `Shared a document with the squad: ${docData.name}`;
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg = {
      id: `msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      sender: senderProfile.name || senderProfile.username || 'You',
      senderId: this.currentUser?.id || 'self',
      avatar: senderProfile.avatar || '👩‍🎓',
      role: 'Member',
      text: defaultText,
      time: timeFormatted,
      sharedDoc: docData
    };

    this.data.groupChats[groupId].push(newMsg);
    sound.playClick();
    this.addXP(30, `Shared Document with Squad: ${docData.name}`, 15);
    this.addNotification(`👥 Shared "${docData.name}" to group chat (+30 XP & +15 Coins)!`, 'achievement');

    this.pushOnlineSocialAction('SEND_GROUP_MESSAGE', {
      groupId,
      message: newMsg
    });

    this.save();
    return newMsg;
  }

  saveSharedDocToLibrary(docData, folderId = 'root') {
    this.ensureLibrary();
    const cleanName = docData.name || 'Shared Document';
    const exists = this.data.libraryFiles.some(f => f.id === docData.id || f.name === cleanName);
    const finalName = exists ? `${cleanName.replace(/\.[^/.]+$/, '')} (Copy).${cleanName.split('.').pop()}` : cleanName;

    const newDoc = {
      id: `doc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: finalName,
      folderId: folderId || 'root',
      category: docData.category || 'document',
      courseCode: docData.courseCode || 'General',
      fileSize: docData.fileSize || 250000,
      fileSizeFormatted: docData.fileSizeFormatted || '250 KB',
      mimeType: docData.mimeType || 'application/pdf',
      dataUrl: docData.dataUrl || null,
      textContent: docData.textContent || '',
      isStarred: false,
      tags: Array.isArray(docData.tags) ? [...docData.tags, 'Shared'] : ['Shared'],
      notes: docData.notes ? `Saved from chat: ${docData.notes}` : 'Saved from peer chat share.',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    this.data.libraryFiles.unshift(newDoc);
    sound.playClick();
    this.addXP(15, `Saved Shared Material: ${finalName}`, 5);
    this.addNotification(`📥 Saved "${finalName}" into your Student Library (+15 XP)!`, 'achievement');
    this.save();
    return newDoc;
  }

  // --- Group Study Sessions (Synchronized Virtual Study Rooms) ---

  ensureGroupStudySessions() {
    if (!this.data) return [];
    if (!Array.isArray(this.data.groupStudySessions) || this.data.groupStudySessions.length === 0) {
      this.data.groupStudySessions = JSON.parse(JSON.stringify(INITIAL_GROUP_STUDY_SESSIONS));
    }
    if (this.data.activeGroupStudySessionId === undefined) {
      this.data.activeGroupStudySessionId = null;
    }
    return this.data.groupStudySessions;
  }

  getGroupStudySessions(groupId = null) {
    this.ensureGroupStudySessions();
    let list = this.data.groupStudySessions || [];
    if (groupId) {
      list = list.filter(s => s.groupId === groupId);
    }
    return list;
  }

  getActiveGroupStudySession() {
    this.ensureGroupStudySessions();
    if (!this.data.activeGroupStudySessionId) return null;
    const session = this.data.groupStudySessions.find(s => s.id === this.data.activeGroupStudySessionId);
    if (!session) {
      this.data.activeGroupStudySessionId = null;
      return null;
    }
    return session;
  }

  joinGroupStudySession(sessionId, focusStatus = "🔥 Deep Concentration") {
    this.ensureGroupStudySessions();
    const session = this.data.groupStudySessions.find(s => s.id === sessionId);
    if (!session) return null;

    const userId = this.currentUser?.id || 'self';
    const userName = this.data.profile.name || this.data.profile.username || 'You';
    const userAvatar = this.data.profile.avatar || '👨‍🎓';
    const rawFaculty = this.data.profile.faculty || 'FBK';
    const userFaculty = rawFaculty.match(/\(([^)]+)\)/)?.[1] || rawFaculty;

    if (!Array.isArray(session.participants)) session.participants = [];

    let userParticipant = session.participants.find(p => p.isUser || p.id === userId);
    if (!userParticipant) {
      userParticipant = {
        id: userId,
        name: userName,
        avatar: userAvatar,
        faculty: userFaculty,
        role: 'Member',
        status: focusStatus,
        isUser: true,
        joinedAt: 'Just now'
      };
      session.participants.push(userParticipant);
    } else {
      userParticipant.status = focusStatus;
      userParticipant.name = userName;
      userParticipant.avatar = userAvatar;
    }

    this.data.activeGroupStudySessionId = session.id;

    if (!Array.isArray(session.cheers)) session.cheers = [];
    session.cheers.push({
      id: 'ch_' + Date.now(),
      sender: userName,
      text: `👋 Joined the study session! Focus goal: ${focusStatus}`,
      time: 'Just now'
    });

    this.addNotification(`👥 Joined "${session.title}" with ${session.participants.length} peers!`, 'achievement');
    this.addXP(15, `Joined Group Study Session: ${session.title}`, 5);
    this.progressQuest('wq_squad_active', 1);

    // Simulate peer welcome cheer after 1.8 seconds
    setTimeout(() => {
      const cur = this.getActiveGroupStudySession();
      if (cur && cur.id === session.id) {
        const peer = cur.participants.find(p => !p.isUser) || { name: 'Farhan Hakim' };
        cur.cheers.push({
          id: 'ch_' + Date.now(),
          sender: peer.name,
          text: `Welcome ${userName}! Let's stay dialed in and crush this study sprint together! 🔥`,
          time: 'Just now'
        });
        this.save();
      }
    }, 1800);

    this.save();
    return session;
  }

  leaveGroupStudySession(sessionId = null) {
    this.ensureGroupStudySessions();
    const targetId = sessionId || this.data.activeGroupStudySessionId;
    if (!targetId) return false;

    const session = this.data.groupStudySessions.find(s => s.id === targetId);
    const userId = this.currentUser?.id || 'self';
    if (session && Array.isArray(session.participants)) {
      session.participants = session.participants.filter(p => !p.isUser && p.id !== userId);
    }

    if (this.data.activeGroupStudySessionId === targetId) {
      this.data.activeGroupStudySessionId = null;
    }

    this.addNotification('👋 Left the group study session.', 'info');
    this.save();
    return true;
  }

  createGroupStudySession(sessionPayload) {
    this.ensureGroupStudySessions();
    const cleanTitle = String(sessionPayload.title || 'Group Study Sprint').trim();
    const cleanSubject = String(sessionPayload.subject || 'Academic Focus').trim();
    const cleanGoal = String(sessionPayload.goal || 'Collaborative study revision').trim();
    const mins = Math.max(5, Math.min(120, Number(sessionPayload.durationMins) || 25));

    const targetGroup = (this.data.groups || []).find(g => g.id === sessionPayload.groupId) || {
      id: 'grp_custom',
      name: 'Campus Study Squad',
      avatar: '📚'
    };

    const userId = this.currentUser?.id || 'self';
    const userName = this.data.profile.name || this.data.profile.username || 'You';
    const userAvatar = this.data.profile.avatar || '👨‍🎓';
    const rawFaculty = this.data.profile.faculty || 'FBK';
    const userFaculty = rawFaculty.match(/\(([^)]+)\)/)?.[1] || rawFaculty;

    const newSession = {
      id: `gss_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      groupId: targetGroup.id,
      groupName: targetGroup.name,
      groupAvatar: targetGroup.avatar || '📚',
      title: cleanTitle,
      subject: cleanSubject,
      goal: cleanGoal,
      status: 'active',
      durationMins: mins,
      totalSeconds: mins * 60,
      secondsRemaining: mins * 60,
      host: {
        id: userId,
        name: userName,
        avatar: userAvatar,
        faculty: userFaculty
      },
      participants: [
        {
          id: userId,
          name: userName,
          avatar: userAvatar,
          faculty: userFaculty,
          role: 'Host',
          status: '🔥 Hosting group study sprint',
          isUser: true,
          joinedAt: 'Just now'
        }
      ],
      cheers: [
        { id: 'ch_' + Date.now(), sender: userName, text: `🚀 Started group study session: "${cleanTitle}". Welcome everyone!`, time: 'Just now' }
      ],
      startedAt: new Date().toISOString()
    };

    this.data.groupStudySessions.unshift(newSession);
    this.data.activeGroupStudySessionId = newSession.id;

    // Post announcement in squad chat
    if (!this.data.groupChats) this.data.groupChats = {};
    if (!this.data.groupChats[targetGroup.id]) this.data.groupChats[targetGroup.id] = [];
    this.data.groupChats[targetGroup.id].push({
      id: `msg_gss_${Date.now()}`,
      sender: userName,
      senderId: userId,
      avatar: userAvatar,
      role: 'Host',
      text: `📢 Started a Group Study Session: "${cleanTitle}" (${mins}m focus sprint)! Join in the Pomodoro room or Group Hub to study together! ⚡`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    this.addXP(30, `Hosted Group Study Session: ${cleanTitle}`, 10);
    this.addNotification(`⚡ Hosted new group study session: "${cleanTitle}"!`, 'achievement');
    this.progressQuest('wq_squad_active', 1);

    // Simulate squad peer joining after 2.5s
    setTimeout(() => {
      const cur = this.data.groupStudySessions.find(s => s.id === newSession.id);
      if (cur) {
        cur.participants.push({
          id: 'user_dir_1',
          name: 'Farhan Hakim',
          avatar: '👨‍🎓',
          faculty: 'FBK',
          role: 'Member',
          status: '✍️ Reviewing lecture notes',
          isUser: false,
          joinedAt: 'Just now'
        });
        cur.cheers.push({
          id: 'ch_' + Date.now(),
          sender: 'Farhan Hakim',
          text: `Saw your study session invite! Joining you now, let's stay focused! 💪`,
          time: 'Just now'
        });
        this.save();
      }
    }, 2500);

    this.save();
    return newSession;
  }

  sendSessionCheer(sessionId, cheerText) {
    this.ensureGroupStudySessions();
    const session = this.data.groupStudySessions.find(s => s.id === sessionId);
    if (!session) return null;

    const cleanCheer = String(cheerText || '').trim();
    if (!cleanCheer) return null;

    const userName = this.data.profile.name || this.data.profile.username || 'You';
    const cheerObj = {
      id: 'ch_' + Date.now(),
      sender: userName,
      text: cleanCheer,
      time: 'Just now'
    };

    if (!Array.isArray(session.cheers)) session.cheers = [];
    session.cheers.push(cheerObj);

    sound.playClick();
    this.save();

    // Peer cheer response after 1.6s
    setTimeout(() => {
      const cur = this.data.groupStudySessions.find(s => s.id === sessionId);
      if (cur) {
        const peer = cur.participants.find(p => !p.isUser) || { name: 'Farhan Hakim' };
        const responses = [
          "Keep pushing, we're in this together! 💪",
          "Locked in! Almost through this section. 🔥",
          "Thanks for the cheer! Stay hydrated! ☕",
          "Great energy! Let's hit our study goal today. 🚀"
        ];
        const reply = responses[Math.floor(Math.random() * responses.length)];
        cur.cheers.push({
          id: 'ch_' + Date.now(),
          sender: peer.name,
          text: reply,
          time: 'Just now'
        });
        this.save();
      }
    }, 1600);

    return cheerObj;
  }

  updateMySessionStatus(sessionId, statusText) {
    this.ensureGroupStudySessions();
    const session = this.data.groupStudySessions.find(s => s.id === sessionId);
    if (!session) return false;

    const userId = this.currentUser?.id || 'self';
    const participant = (session.participants || []).find(p => p.isUser || p.id === userId);
    if (participant) {
      participant.status = String(statusText || '🔥 Deep Focus').trim();
      this.save();
      return true;
    }
    return false;
  }

  completeGroupStudySession(sessionId) {
    this.ensureGroupStudySessions();
    const session = this.data.groupStudySessions.find(s => s.id === sessionId);
    if (!session) return null;

    session.status = 'completed';
    session.secondsRemaining = 0;

    const sessionMins = session.durationMins || 25;
    this.logPomodoroSession(sessionMins, session.subject || 'Group Study Sprint');

    // Collaborative bonus
    this.addXP(75, `Completed Group Study Session with Peers (${sessionMins}m)`, 20);

    // Boost squad XP on leaderboard
    const squad = (this.data.groups || []).find(g => g.id === session.groupId);
    if (squad) {
      squad.totalXP = (squad.totalXP || 0) + 25;
    }

    this.progressQuest('wq_squad_active', 1);
    this.progressQuest('dq_group_message', 1);

    if (this.data.activeGroupStudySessionId === sessionId) {
      this.data.activeGroupStudySessionId = null;
    }

    sound.playLevelUp();
    this.addNotification(`🎉 Completed group study sprint for ${session.subject}! +75 XP, +20 Coins & +25 Squad XP earned!`, 'achievement');

    this.save();
    return {
      session,
      xpEarned: 75,
      coinsEarned: 20,
      squadXpEarned: 25,
      minutes: sessionMins
    };
  }

  // --- Timetable & Calendar Actions ---

  setTimetablePdf(pdfDataUrl) {
    this.data.timetablePdf = pdfDataUrl;
    
    const ttQuest = this.data.quests.find(q => q.id === 'wq_timetable_sync');
    if (ttQuest) {
      ttQuest.progress = 1;
      ttQuest.completed = true;
    }

    this.addXP(50, "Uploaded Official Timetable PDF", 25);
    this.save();
  }

  setCalendarPdf(pdfDataUrl) {
    this.data.calendarPdf = pdfDataUrl;
    this.addXP(40, "Uploaded Academic Calendar PDF", 20);
    this.save();
  }

  addClass(classItem) {
    const code = classItem.code || 'FBK';
    const name = classItem.name || classItem.subject || 'Course Module';
    const subject = classItem.subject || `${code} ${name}`.trim();
    const newClass = {
      id: 'tt_' + Date.now(),
      day: classItem.day || 'Monday',
      code: code,
      name: name,
      subject: subject,
      timeStart: classItem.timeStart || '08:00',
      timeEnd: classItem.timeEnd || '10:00',
      venue: classItem.venue || 'Dewan Kuliah KSAJ',
      lecturer: classItem.lecturer || 'FBK Lecturer',
      color: classItem.color || '#DC2626'
    };
    this.data.timetable.push(newClass);
    this.save();
    return newClass;
  }

  deleteClass(classId) {
    this.data.timetable = this.data.timetable.filter(c => c.id !== classId);
    this.save();
  }

  addAcademicDate(dateItem) {
    this.data.academicDates.push({
      id: 'acad_' + Date.now(),
      date: dateItem.date,
      title: dateItem.title,
      category: dateItem.category || 'Academic',
      badgeColor: dateItem.badgeColor || 'bg-red-600 text-white'
    });
    this.save();
  }

  deleteAcademicDate(dateId) {
    this.data.academicDates = this.data.academicDates.filter(d => d.id !== dateId);
    this.save();
  }

  // --- Reminders Engine ---

  initReminderEngine() {
    setInterval(() => {
      this.checkScheduledReminders();
    }, 60000);
  }

  checkScheduledReminders() {
    const now = new Date();
    const currentHHMM = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    
    (this.data?.reminders || []).forEach(r => {
      if (r.enabled && r.time === currentHHMM) {
        this.addNotification(`⏰ Reminder: ${r.text}`, "info");
        sound.playTimerEnd();
      }
    });
  }

  addReminder(text, time) {
    this.data.reminders.push({
      id: Date.now(),
      text,
      time,
      enabled: true
    });
    this.save();
  }

  deleteReminder(id) {
    this.data.reminders = this.data.reminders.filter(r => r.id !== id);
    this.save();
  }

  // --- Streak & Day Transition ---

  checkDayTransition() {
    const today = new Date().toISOString().split('T')[0];
    if (this.data?.profile && this.data.profile.lastLogin !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      if (this.data.profile.lastLogin === yesterday) {
        this.data.profile.streak += 1;
      } else {
        this.data.profile.streak = 1;
      }
      this.data.profile.lastLogin = today;
      this.save();
    }
  }

  // --- Achievements Checker ---

  checkAchievements() {
    const { todayLogs, profile } = this.data;

    const hydro = this.data.achievements.find(a => a.id === 'hydration_master');
    if (hydro && !hydro.unlocked && todayLogs.waterIntake >= 2000) {
      hydro.unlocked = true;
      hydro.unlockedAt = new Date().toISOString().split('T')[0];
      this.addNotification("🏆 Achievement Unlocked: Hydration Champion!", "achievement");
    }

    const streakAch = this.data.achievements.find(a => a.id === 'streak_warrior_7');
    if (streakAch && !streakAch.unlocked) {
      streakAch.progress = profile.streak;
      if (profile.streak >= streakAch.target) {
        streakAch.unlocked = true;
        streakAch.unlockedAt = new Date().toISOString().split('T')[0];
        this.addNotification("🏆 Achievement Unlocked: 7-Day Streak Master!", "achievement");
      }
    }

    const exCount = (this.data.mentalHealth?.exerciseLog || []).length;
    const fitAch = this.data.achievements.find(a => a.id === 'campus_athlete');
    if (fitAch && !fitAch.unlocked) {
      fitAch.progress = exCount;
      if (exCount >= fitAch.target) {
        fitAch.unlocked = true;
        fitAch.unlockedAt = new Date().toISOString().split('T')[0];
        this.addNotification("🏆 Achievement Unlocked: Campus Athlete!", "achievement");
      }
    }
  }

  // --- Profile Updates ---

  updateProfile(profileUpdates) {
    this.data.profile = { ...this.data.profile, ...profileUpdates };
    
    if (this.currentUser) {
      if (this.currentUser.id.startsWith('guest')) {
        if (profileUpdates.name) this.currentUser.name = profileUpdates.name;
        if (profileUpdates.college) this.currentUser.college = profileUpdates.college;
        if (profileUpdates.faculty) this.currentUser.faculty = profileUpdates.faculty;
        if (profileUpdates.programme) this.currentUser.programme = profileUpdates.programme;
        if (profileUpdates.avatar) this.currentUser.avatar = profileUpdates.avatar;
        if (profileUpdates.photoUrl !== undefined) this.currentUser.photoUrl = profileUpdates.photoUrl;
      }
      const u = this.users.find(usr => usr.id === this.currentUser.id);
      if (u) {
        if (profileUpdates.name) u.name = profileUpdates.name;
        if (profileUpdates.college) u.college = profileUpdates.college;
        if (profileUpdates.faculty) u.faculty = profileUpdates.faculty;
        if (profileUpdates.programme) u.programme = profileUpdates.programme;
        if (profileUpdates.avatar) u.avatar = profileUpdates.avatar;
        if (profileUpdates.photoUrl !== undefined) u.photoUrl = profileUpdates.photoUrl;
        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(this.users));
      }
    }
    
    this.publishCurrentProfileOnline();
    this.save();
  }

  // --- Notifications ---

  addNotification(text, type = "info") {
    this.data.notifications.unshift({
      id: Date.now(),
      text,
      time: "Just now",
      type,
      read: false
    });
    if (this.data.notifications.length > 25) this.data.notifications.pop();
    this.save();
  }

  markNotificationsAsRead() {
    this.data.notifications.forEach(n => n.read = true);
    this.save();
  }

  toggleGroupJoin(groupId) {
    const grp = this.data.groups.find(g => g.id === groupId);
    if (grp) {
      grp.joined = !grp.joined;
      if (grp.joined) {
        grp.membersCount += 1;
        this.addNotification(`👥 Joined ${grp.name}!`, "achievement");
      } else {
        grp.membersCount = Math.max(1, grp.membersCount - 1);
      }
      this.save();
    }
  }

  // --- Public Forums, Blogs & Group Chats (Online Social Makeover) ---

  addForumPost(postData) {
    if (!this.data.forumPosts) this.data.forumPosts = JSON.parse(JSON.stringify(INITIAL_FORUM_POSTS));
    const newPost = {
      id: 'forum_' + Date.now(),
      authorId: this.currentUser?.id || 'user_curr',
      authorName: this.data.profile.name || this.data.profile.username,
      authorAvatar: this.data.profile.avatar || '👨‍🎓',
      authorFaculty: this.data.profile.faculty || 'FBK',
      authorTitle: this.data.profile.title || "Dean's Pride",
      category: sanitizeInput(postData.category || 'General'),
      title: sanitizeInput(postData.title.trim()),
      content: sanitizeInput(postData.content.trim()),
      createdAt: 'Just now',
      likes: 1,
      isLiked: true,
      replies: []
    };
    this.data.forumPosts.unshift(newPost);
    this.progressQuest('dq_forum_post', 1);
    this.progressQuest('wq_social_network', 1);
    this.progressQuest('mq_community_pillar', 1);
    this.addXP(30, "Published Campus Forum Post");
    this.pushOnlineSocialAction('ADD_FORUM_POST', newPost);
    this.save();
    return newPost;
  }

  addForumReply(postId, replyContent) {
    if (!this.data.forumPosts) this.data.forumPosts = JSON.parse(JSON.stringify(INITIAL_FORUM_POSTS));
    const post = this.data.forumPosts.find(p => p.id === postId);
    if (!post) return;
    if (!post.replies) post.replies = [];

    const newReply = {
      id: 'rep_' + Date.now(),
      authorId: this.currentUser?.id || 'user_curr',
      authorName: this.data.profile.name || this.data.profile.username,
      authorAvatar: this.data.profile.avatar || '👨‍🎓',
      authorFaculty: this.data.profile.faculty || 'FBK',
      content: sanitizeInput(replyContent.trim()),
      createdAt: 'Just now'
    };
    post.replies.push(newReply);
    this.progressQuest('dq_forum_post', 1);
    this.progressQuest('wq_social_network', 1);
    this.progressQuest('mq_community_pillar', 1);
    this.addXP(15, "Replied to Campus Forum Thread");
    this.pushOnlineSocialAction('ADD_FORUM_REPLY', { postId, reply: newReply });
    this.save();
    return newReply;
  }

  toggleForumLike(postId) {
    if (!this.data.forumPosts) this.data.forumPosts = JSON.parse(JSON.stringify(INITIAL_FORUM_POSTS));
    const post = this.data.forumPosts.find(p => p.id === postId);
    if (!post) return;
    if (post.isLiked) {
      post.likes = Math.max(0, post.likes - 1);
      post.isLiked = false;
    } else {
      post.likes += 1;
      post.isLiked = true;
      sound.playClick();
    }
    this.save();
  }

  addBlogPost(blogData) {
    if (!this.data.blogPosts) this.data.blogPosts = JSON.parse(JSON.stringify(INITIAL_BLOG_POSTS));
    const newBlog = {
      id: 'blog_' + Date.now(),
      authorId: this.currentUser?.id || 'user_curr',
      title: sanitizeInput(blogData.title.trim()),
      subtitle: blogData.subtitle ? sanitizeInput(blogData.subtitle.trim()) : 'Reflections from a UPSI Scholar',
      authorName: this.data.profile.name || this.data.profile.username,
      authorAvatar: this.data.profile.avatar || '👨‍🎓',
      authorRole: `${this.data.profile.faculty || 'FBK'} Scholar`,
      date: 'Today',
      readTime: `${Math.max(1, Math.ceil(blogData.content.length / 450))} min read`,
      likes: 1,
      isLiked: true,
      tags: blogData.tags || ['Campus Life', 'Student Voice'],
      content: sanitizeInput(blogData.content.trim())
    };
    this.data.blogPosts.unshift(newBlog);
    this.progressQuest('wq_blog_author', 1);
    this.progressQuest('mq_community_pillar', 1);
    this.addXP(40, "Published Student Blog Article");
    this.pushOnlineSocialAction('ADD_BLOG_POST', newBlog);
    this.save();
    return newBlog;
  }

  toggleBlogLike(blogId) {
    if (!this.data.blogPosts) this.data.blogPosts = JSON.parse(JSON.stringify(INITIAL_BLOG_POSTS));
    const blog = this.data.blogPosts.find(b => b.id === blogId);
    if (!blog) return;
    if (blog.isLiked) {
      blog.likes = Math.max(0, blog.likes - 1);
      blog.isLiked = false;
    } else {
      blog.likes += 1;
      blog.isLiked = true;
      this.progressQuest('wq_blog_author', 1);
      sound.playClick();
    }
    this.save();
  }

  sendGroupChatMessage(groupId, text, sharedDoc = null) {
    if (!this.data.groupChats) this.data.groupChats = JSON.parse(JSON.stringify(INITIAL_GROUP_CHATS));
    if (!this.data.groupChats[groupId]) this.data.groupChats[groupId] = [];

    const newMsg = {
      id: 'msg_' + Date.now(),
      senderId: this.currentUser?.id || 'user_curr',
      sender: this.data.profile.name || this.data.profile.username,
      avatar: this.data.profile.avatar || '👨‍🎓',
      role: 'Member',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sharedDoc: sharedDoc || null
    };
    this.data.groupChats[groupId].push(newMsg);
    this.progressQuest('dq_group_message', 1);
    this.progressQuest('wq_social_network', 1);
    this.progressQuest('mq_community_pillar', 1);
    if (sharedDoc) {
      this.addXP(30, `Shared Document with Squad: ${sharedDoc.name}`, 15);
      this.addNotification(`👥 Shared "${sharedDoc.name}" to group chat (+30 XP & +15 Coins)!`, 'achievement');
    } else {
      this.addXP(10, "Contributed to Squad Chat");
    }
    this.pushOnlineSocialAction('SEND_GROUP_MESSAGE', { groupId, message: newMsg });
    this.save();

    // Friendly automated peer reply to simulate active online community
    setTimeout(() => {
      if (this.data.groupChats && this.data.groupChats[groupId]) {
        const peerPool = sharedDoc ? [
          { sender: "Farhan Hakim", avatar: "👨‍🎓", text: `Terima kasih for sharing ${sharedDoc.name}! Downloading it now.` },
          { sender: "Siti Sarah", avatar: "👩‍🎓", text: `Super useful material, thank you! Just saved it into my library.` },
          { sender: "Aisyah Humaira", avatar: "🧑‍🎨", text: `Appreciate the notes squad! Let's conquer this semester!` }
        ] : [
          { sender: "Farhan Hakim", avatar: "👨‍🎓", text: "Mantap! Keep up the great effort!" },
          { sender: "Siti Sarah", avatar: "👩‍🎓", text: "Great initiative! Remember to stay hydrated everyone 💧" },
          { sender: "Khairul Anuar", avatar: "🏃‍♂️", text: "Awesome energy squad! See you all soon 🚀" },
          { sender: "Aisyah Humaira", avatar: "🧑‍🎨", text: "Thanks for sharing! Let's ace this week together ✨" }
        ];
        const pick = peerPool[Math.floor(Math.random() * peerPool.length)];
        this.data.groupChats[groupId].push({
          id: 'msg_peer_' + Date.now(),
          sender: pick.sender,
          avatar: pick.avatar,
          role: "Member",
          text: pick.text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.save();
      }
    }, 1200);

    return newMsg;
  }

  createSocialGroup(groupData) {
    if (!this.data.groups) this.data.groups = JSON.parse(JSON.stringify(INITIAL_GROUPS));
    const newGroup = {
      id: 'grp_' + Date.now(),
      name: groupData.name.trim(),
      description: groupData.description.trim(),
      category: groupData.category || 'Special Interest',
      membersCount: 1,
      totalXP: 250,
      rank: this.data.groups.length + 1,
      avatar: groupData.avatar || '🌟',
      joined: true
    };
    this.data.groups.push(newGroup);
    if (!this.data.groupChats) this.data.groupChats = JSON.parse(JSON.stringify(INITIAL_GROUP_CHATS));
    this.data.groupChats[newGroup.id] = [
      {
        id: 'msg_init_' + Date.now(),
        sender: this.data.profile.name || 'Founder',
        avatar: this.data.profile.avatar || '👑',
        role: 'Creator',
        text: `Welcome to ${newGroup.name}! Let's support each other and achieve excellence together.`,
        time: 'Just now'
      }
    ];
    this.progressQuest('wq_squad_active', 1);
    this.addXP(50, "Founded New Campus Social Squad");
    this.pushOnlineSocialAction('CREATE_GROUP', newGroup);
    this.save();
    return newGroup;
  }

  // --- Backup, Restore, Account Data Purge & Deactivation ---

  exportData() {
    return JSON.stringify({
      version: 'UPSIConnect+ SINOVET v3',
      exportedAt: new Date().toISOString(),
      accessibility: this.getAccessibility(),
      data: this.data
    }, null, 2);
  }

  importData(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      const targetData = parsed.data ? parsed.data : parsed;
      if (!targetData || !targetData.profile) return false;
      this.data = { ...this.data, ...targetData };
      if (parsed.accessibility) {
        this.updateAccessibility(parsed.accessibility);
      }
      this.save();
      return true;
    } catch (e) {
      console.error("Import failed:", e);
      return false;
    }
  }

  resetAllData() {
    if (this.currentUser) {
      localStorage.removeItem(`UPSICONNECT_USER_DATA_${this.currentUser.id}`);
      this.data = this.isGuest()
        ? this.getGuestPresetData(this.currentUser)
        : this.getCleanUserDefaultData(this.currentUser);
      this.save();
    }
  }

  purgeUserData() {
    if (!this.data) return;

    // Reset all personal activity logs, progress, schedules, and analytics while retaining account identity & unlocked cosmetics
    this.data.tasks = [];
    this.data.checklists = [];
    this.data.libraryFiles = [];
    this.data.libraryFolders = [
      { id: "fld_general", name: "General Materials", icon: "📁", color: "indigo", parentId: "root", createdAt: new Date().toISOString().split('T')[0] }
    ];
    this.data.directMessages = {};
    this.data.groupStudySessions = JSON.parse(JSON.stringify(INITIAL_GROUP_STUDY_SESSIONS));
    this.data.activeGroupStudySessionId = null;
    this.data.timetable = [];
    this.data.academicDates = [];
    this.data.timetablePdf = null;
    this.data.calendarPdf = null;
    this.data.reminders = [];
    this.data.todayLogs = {
      waterIntake: 0,
      sleepHours: 0,
      sleepQuality: 3,
      bedTime: '23:00',
      wakeTime: '07:00',
      exerciseMinutes: 0,
      exerciseType: '',
      caloriesBurned: 0,
      pomodoroSessions: 0,
      studyMinutes: 0,
      mood: 'calm',
      moodNote: ''
    };
    this.data.mentalHealth = {
      moodLog: [],
      gratitudeLog: [],
      exerciseLog: [],
      breathingCyclesCompleted: 0,
      meditationSessionsCompleted: 0
    };
    this.data.pomodoro = {
      totalMinutes: 0,
      sessionsCompleted: 0,
      todaySessions: 0,
      history: []
    };
    this.data.history = {
      water: [0, 0, 0, 0, 0, 0, 0],
      study: [0, 0, 0, 0, 0, 0, 0],
      sleep: [0, 0, 0, 0, 0, 0, 0],
      dates: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    };
    if (this.data.profile) {
      this.data.profile.xp = 0;
      this.data.profile.level = 1;
      this.data.profile.fitnessXp = 0;
      this.data.profile.fitnessLevel = 1;
      this.data.profile.streak = 1;
    }
    this.data.quests = this.data.quests.map(q => ({
      ...q,
      progress: 0,
      completed: false,
      claimed: false
    }));
    this.data.notifications = [
      {
        id: Date.now(),
        text: '⚠️ All personal logs, timetable, and study data have been purged successfully.',
        time: 'Just now',
        type: 'welcome',
        read: false
      }
    ];

    const purgeScope = this.isGuest() ? 'guest' : (this.currentUser?.id || 'default');
    try {
      localStorage.removeItem(`UPSICONNECT_CHATBOT_API_CFG_V1_${String(purgeScope).replace(/[^a-zA-Z0-9_-]/g, '_')}`);
    } catch (e) {}

    this.save();
    this.publishCurrentProfileOnline();
    this.notify({ type: 'DATA_PURGED' });
  }

  // --- Login Screen Community Reviews ("LEAVE US A REVIEW") ---

  loadReviews() {
    try {
      localStorage.removeItem('UPSICONNECT_REVIEWS_V1');
      const raw = localStorage.getItem(STORAGE_REVIEWS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(r => r && !String(r.id || '').startsWith('rev_seed_'));
        }
      }
    } catch (e) {}
    return [];
  }

  getReviews() {
    if (!Array.isArray(this.reviews)) {
      this.reviews = this.loadReviews();
    }
    return this.reviews;
  }

  addReview({ username, comment, rating = 5, avatar = '🎓' }) {
    const cleanUsername = sanitizeInput(String(username || '')).replace(/^@+/, '');
    const cleanComment = sanitizeInput(String(comment || ''));
    if (!cleanUsername) throw new Error('Please enter your username.');
    if (!cleanComment) throw new Error('Please write a review before submitting.');

    const cleanRating = Math.min(5, Math.max(1, parseInt(rating, 10) || 5));
    const nowStr = new Date().toLocaleDateString('en-MY', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const newReview = {
      id: 'rev_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      username: cleanUsername,
      avatar: avatar || '🎓',
      rating: cleanRating,
      comment: cleanComment,
      createdAt: nowStr
    };

    this.reviews = [newReview, ...this.getReviews()];
    if (this.reviews.length > 200) {
      this.reviews = this.reviews.slice(0, 200);
    }

    try {
      localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(this.reviews));
    } catch (e) {}

    this.pushOnlineSocialAction('ADD_REVIEW', newReview);
    this.notify({ type: 'REVIEW_ADDED', review: newReview });
    return newReview;
  }

  deactivateAccount() {
    if (!this.currentUser) return;
    const userId = this.currentUser.id;

    // Remove from online social directory as well
    this.onlineSocialProfiles = (this.onlineSocialProfiles || []).filter(p => p.id !== userId);
    this.pushOnlineSocialAction('REMOVE_PROFILE', { id: userId });

    // Remove specific user storage
    localStorage.removeItem(`UPSICONNECT_USER_DATA_${userId}`);
    localStorage.removeItem(`UPSICONNECT_CHATBOT_API_CFG_V1_${String(userId).replace(/[^a-zA-Z0-9_-]/g, '_')}`);
    localStorage.removeItem(STORAGE_SESSION_KEY);

    // Remove from registered users array
    this.users = this.users.filter(u => u.id !== userId);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(this.users));

    this.currentUser = null;
    this.data = this.getCleanUserDefaultData({});
    this.applyThemePalette();
    this.notify({ type: 'ACCOUNT_DEACTIVATED' });
  }
}

export const state = new AppState();
