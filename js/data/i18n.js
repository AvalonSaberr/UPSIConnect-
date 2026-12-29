/**
 * UPSIConnect+ Internationalization (i18n) System
 * Provides seamless English and Bahasa Melayu translations across all modules.
 */

export const translations = {
  en: {
    // Brand & App
    appName: "UPSIConnect+",
    tagline: "Student Wellness & Productivity Hub",
    university: "Universiti Pendidikan Sultan Idris",
    
    // Navigation
    navDashboard: "Dashboard",
    navPomodoro: "Pomodoro & Minigames",
    navEisenhower: "Eisenhower Matrix",
    navChecklists: "Checklists & Deadlines",
    navLibrary: "Student Library",
    navTimetable: "Timetable & PDF",
    navMentalHealth: "Mental Health",
    navQuests: "Quests & Rewards",
    navGamification: "Ranks & Social",
    navShop: "UPSI Shop",
    navCalendar: "Academic Calendar",
    navChatbot: "AI Wellness Coach",
    navReports: "Analytics & Reports",
    navProfile: "Profile & Showcase",
    navSettings: "Settings",
    navLogout: "Log Out",

    // Header
    level: "Lvl",
    streakDays: "Days",
    notifications: "Notifications",
    markAllRead: "Mark All as Read",
    noNotifications: "No new notifications.",
    undo: "Undo",
    redo: "Redo",
    coins: "UPSI Coins",

    // Dashboard
    welcomeBack: "Welcome back",
    studentPortal: "UPSI Student Hub",
    profileSpotlight: "Student Character Profile",
    quickActions: "Quick Feature Navigator",
    todaySchedule: "Today's Schedule",
    noClassesToday: "No classes scheduled for today! Enjoy your self-study time.",
    activeQuests: "Active Quests",
    mentalHealthCheckin: "Daily Wellness Pulse",
    howAreYouFeeling: "How are you feeling today?",
    urgentTasks: "Priority Tasks (Do First)",
    noUrgentTasks: "All caught up! No urgent tasks pending.",
    viewAll: "View All",

    // Mental Health
    mhTitle: "Mental Health & Well-Being Center",
    mhSubtitle: "Mindfulness, stress management, mood tracking, and campus support resources.",
    tabMood: "Mood Tracker",
    tabExercise: "Exercise & Fitness",
    tabBreathing: "Breathing Exercise",
    tabMeditation: "Guided Meditation",
    tabGratitude: "Gratitude Journal",
    tabSleep: "Sleep Quality",
    tabAssessment: "Wellness Check",
    tabResources: "Campus Resources",

    // Exercise Log
    exerciseTitle: "Campus Physical Fitness & Workout Log",
    exerciseSubtitle: "Track campus runs, sports, gym sessions, and outdoor workouts around UPSI.",
    logExerciseBtn: "Log Physical Workout",
    activityType: "Exercise Activity Type",
    durationMins: "Duration (Minutes)",
    intensity: "Workout Intensity",
    caloriesBurned: "Estimated Calories (kcal)",
    exerciseNotes: "Workout Reflection / Notes (Optional)",
    todaysActiveMinutes: "Active Minutes Today",
    todaysCaloriesBurned: "Calories Burned",
    workoutsLogged: "Workouts Logged",
    recentWorkouts: "Recent Campus Workout History",
    noWorkoutsLogged: "No workouts recorded today. Log a walk around Tasik UPSI or a gym session!",
    quickPresets: "1-Click UPSI Campus Presets",
    
    // Mood Tracker
    moodHappy: "Happy & Energetic",
    moodCalm: "Calm & Peaceful",
    moodNeutral: "Neutral & Steady",
    moodAnxious: "Anxious & Stressed",
    moodSad: "Tired & Low",
    logMoodBtn: "Log Today's Mood",
    moodHistory: "Mood Journey & Timeline",
    moodNotesPlaceholder: "What's on your mind? (Optional notes...)",
    
    // Breathing
    breathingTitle: "4-7-8 Relaxing Breath Technique",
    breathingDesc: "Inhale through your nose for 4s, hold your breath for 7s, and exhale slowly for 8s to calm your nervous system.",
    inhale: "Inhale...",
    hold: "Hold...",
    exhale: "Exhale...",
    startExercise: "Start Exercise",
    stopExercise: "Stop Exercise",
    cyclesCompleted: "Cycles Completed",

    // Meditation
    meditationTitle: "Mindful Reset Sessions",
    med5min: "5-Min Quick Reset",
    med10min: "10-Min Deep Focus & Calm",
    med15min: "15-Min Body Scan & Release",
    startMeditation: "Start Session",

    // Gratitude
    gratitudePrompt: "What are 3 things you are grateful for today?",
    gratitudePlaceholder: "Write down your reflections, small wins, or moments of peace...",
    saveGratitude: "Save Journal Entry",
    gratitudeHistory: "Past Gratitude Reflections",

    // Shop
    shopTitle: "UPSI Coins Custom Shop",
    shopSubtitle: "Spend your earned UPSI coins on custom student profile namecards, UI themes, borders, glowing avatar frames, and honorary titles!",
    myBalance: "Your Balance",
    categoryAll: "All Items",
    categoryThemes: "Profile Namecards",
    categoryBorders: "Profile Borders",
    categoryFrames: "Avatar Frames",
    categoryTitles: "Titles & Badges",
    owned: "Owned",
    equipped: "Equipped",
    equip: "Equip",
    unequip: "Unequip",
    buyFor: "Buy for",
    notEnoughCoins: "Not Enough Coins",
    previewItem: "Preview in Real-Time",
    catalogTab: "My Inventory",
    shopTab: "Item Shop",

    // Quests
    questsTitle: "Quests & Daily Challenges",
    questsSubtitle: "Complete daily, weekly, and monthly missions to earn XP, UPSI coins, and exclusive cosmetic trophies!",
    tabDaily: "Daily Quests",
    tabWeekly: "Weekly Quests",
    tabMonthly: "Monthly Quests",
    claimReward: "Claim Reward",
    claimed: "Claimed",
    rewardXP: "XP",
    rewardCoins: "Coins",
    customQuestBtn: "+ Add Custom Quest",

    // Timetable
    timetableTitle: "Academic Timetable & Schedule",
    timetableSubtitle: "Upload your official UPSI PDF timetable or build your weekly class schedule.",
    uploadPdfBtn: "Upload PDF Timetable",
    viewPdf: "View Uploaded PDF",
    noPdfUploaded: "No PDF timetable uploaded yet. Upload your actual schedule PDF for quick reference!",
    addClass: "+ Add Class",
    syncToDashboard: "Sync to Dashboard",

    // Calendar
    calendarTitle: "UPSI Academic Calendar",
    calendarSubtitle: "Official semester milestones, important dates, and MyGuru portal sync.",
    openMyGuru: "Launch MyGuru Portal",
    uploadCalendarPdf: "Upload Academic Calendar PDF",
    importantDates: "Key Semester Dates (2026/2027)",
    upsiOfficialPortals: "Official UPSI Portals & Services",
    upsiOfficialPortalsDesc: "Direct one-click access to official university learning systems, student portals, and counseling services.",
    portalMyGuru: "MyGURU Portal",
    portalMyGuruDesc: "Lecture notes, quizzes & Turnitin submissions",
    portalMyUpsiStudent: "MyUPSIStudent Portal",
    portalMyUpsiStudentDesc: "Course registration, student records & exam results",
    portalUnitKaunseling: "Unit Kaunseling UPSI",
    portalUnitKaunselingDesc: "Confidential student counseling & wellness services",
    portalUpsiMain: "UPSI Main Portal",
    portalUpsiMainDesc: "Official news, announcements & circulars",
    portalPku: "Pusat Kesihatan PKU",
    portalPkuDesc: "Student clinic appointments & health consultations",

    // Pomodoro
    pomoTitle: "Pomodoro Focus & Study Room",
    pomoSubtitle: "Enhance deep study with curated lofi tracks, procedural ambient soundscapes, and recall quizzes.",
    focusTime: "Focus Session",
    shortBreak: "Short Break",
    longBreak: "Long Break",
    startTimer: "Start",
    pauseTimer: "Pause",
    resetTimer: "Reset",
    lofiTracks: "Lofi Study Beats",
    ambientSounds: "Ambient Soundscapes",
    takeQuiz: "Post-Study Recall Quiz",
    groupStudySessions: "Group Study Sessions",
    joinStudySession: "Join Study Session",
    hostStudySession: "Host Group Session",

    // Profile & Showcase
    profileTitle: "Student Profile & Showcase",
    profileSubtitle: "Customize your student identity, college, faculty, and showcase your achievements.",
    editProfile: "Edit Profile",
    saveChanges: "Save Profile",
    username: "Username / Full Name",
    matricNo: "Matriculation No.",
    college: "Residential College",
    faculty: "Faculty",
    programme: "Degree / Programme",
    uploadAvatar: "Upload Profile Picture",
    showcaseTitle: "Public Student Showcase",
    statsOverview: "Student Statistics",
    achievementsTab: "Achievements & Badges",

    // Settings
    settingsTitle: "Application Settings",
    langSetting: "Language / Bahasa",
    themeSetting: "Theme Mode",
    themeLight: "Light Mode",
    themeDark: "Dark Mode",
    notifSetting: "Reminders & Notifications",
    enableReminders: "Enable Study & Hydration Reminders",
    accountSetting: "Account & Data",
    exportData: "Export JSON Data",
    importData: "Import JSON Data",
    resetData: "Reset All App Data",

    // Auth
    signIn: "Sign In",
    signUp: "Create Account",
    email: "Email Address",
    password: "Password",
    confirmPassword: "Confirm Password",
    guestMode: "Continue as Guest / Demo",
    alreadyHaveAccount: "Already have an account? Sign In",
    dontHaveAccount: "Don't have an account? Sign Up"
  },

  ms: {
    // Brand & App
    appName: "UPSIConnect+",
    tagline: "Hab Kesejahteraan & Produktiviti Mahasiswa",
    university: "Universiti Pendidikan Sultan Idris",
    
    // Navigation
    navDashboard: "Papan Pemuka",
    navPomodoro: "Pomodoro & Permainan",
    navEisenhower: "Matriks Eisenhower",
    navChecklists: "Senarai Semak",
    navLibrary: "Perpustakaan & Bahan",
    navTimetable: "Jadual Waktu & PDF",
    navMentalHealth: "Kesihatan Mental",
    navQuests: "Misi & Ganjaran",
    navGamification: "Pangkat & Sosial",
    navShop: "Kedai UPSI",
    navCalendar: "Kalendar Akademik",
    navChatbot: "Jurulatih AI Kesejahteraan",
    navReports: "Analisis & Laporan",
    navProfile: "Profil & Pameran",
    navSettings: "Tetapan",
    navLogout: "Log Keluar",

    // Header
    level: "Tahap",
    streakDays: "Hari",
    notifications: "Notifikasi",
    markAllRead: "Tanda Semua Dibaca",
    noNotifications: "Tiada notifikasi baru.",
    undo: "Buat Asal",
    redo: "Buat Semula",
    coins: "Syiling UPSI",

    // Dashboard
    welcomeBack: "Selamat kembali",
    studentPortal: "Hab Mahasiswa UPSI",
    profileSpotlight: "Profil Karakter Mahasiswa",
    quickActions: "Pintasan Ciri Pantas",
    todaySchedule: "Jadual Kuliah Hari Ini",
    noClassesToday: "Tiada kelas dijadualkan hari ini! Selamat mengulang kaji secara kendiri.",
    activeQuests: "Misi Sedang Berjalan",
    mentalHealthCheckin: "Denyut Kesejahteraan Harian",
    howAreYouFeeling: "Bagaimana perasaan anda hari ini?",
    urgentTasks: "Tugasan Utama (Lakukan Dahulu)",
    noUrgentTasks: "Semua selesai! Tiada tugasan mendesak yang belum siap.",
    viewAll: "Lihat Semua",

    // Mental Health
    mhTitle: "Pusat Kesihatan Mental & Kesejahteraan",
    mhSubtitle: "Ketenangan minda, pengurusan stres, penjejak emosi, dan bantuan kaunseling kampus.",
    tabMood: "Penjejak Emosi",
    tabExercise: "Senaman & Kecergasan",
    tabBreathing: "Latihan Pernafasan",
    tabMeditation: "Meditasi Berpandu",
    tabGratitude: "Jurnal Kesyukuran",
    tabSleep: "Kualiti Tidur",
    tabAssessment: "Semakan Kesejahteraan",
    tabResources: "Sumber Kampus",

    // Exercise Log
    exerciseTitle: "Log Senaman & Kecergasan Kampus",
    exerciseSubtitle: "Pantau larian kampus, sukan, sesi gim, dan aktiviti luar sekitar UPSI.",
    logExerciseBtn: "Catat Aktiviti Senaman",
    activityType: "Jenis Aktiviti Fizikal",
    durationMins: "Tempoh Masa (Minit)",
    intensity: "Tahap Intensiti",
    caloriesBurned: "Anggaran Kalori (kcal)",
    exerciseNotes: "Refleksi / Catatan Senaman (Pilihan)",
    todaysActiveMinutes: "Minit Aktif Hari Ini",
    todaysCaloriesBurned: "Kalori Dibakar",
    workoutsLogged: "Senaman Dicatat",
    recentWorkouts: "Rekod Senaman Kampus Terkini",
    noWorkoutsLogged: "Tiada rekod senaman hari ini. Catat larian di Tasik UPSI atau sesi gim!",
    quickPresets: "Pratetap Pantas 1-Klik Kampus UPSI",
    
    // Mood Tracker
    moodHappy: "Gembira & Bertenaga",
    moodCalm: "Tenang & Damai",
    moodNeutral: "Biasa & Stabil",
    moodAnxious: "Gelisah & Tertekan",
    moodSad: "Penat & Murung",
    logMoodBtn: "Catat Emosi Hari Ini",
    moodHistory: "Garis Masa & Rekod Emosi",
    moodNotesPlaceholder: "Apa yang bermain di fikiran anda? (Catatan pilihan...)",
    
    // Breathing
    breathingTitle: "Teknik Pernafasan 4-7-8",
    breathingDesc: "Tarik nafas selama 4s, tahan selama 7s, dan hembus perlahan-lahan selama 8s untuk menenangkan sistem saraf.",
    inhale: "Tarik Nafas...",
    hold: "Tahan...",
    exhale: "Hembus Nafas...",
    startExercise: "Mula Latihan",
    stopExercise: "Henti Latihan",
    cyclesCompleted: "Kitaran Selesai",

    // Meditation
    meditationTitle: "Sesi Ketenangan Minda",
    med5min: "5-Minit Reset Pantas",
    med10min: "10-Minit Ketenangan Mendalam",
    med15min: "15-Minit Imbasan Tubuh",
    startMeditation: "Mula Sesi",

    // Gratitude
    gratitudePrompt: "Apakah 3 perkara yang anda syukuri hari ini?",
    gratitudePlaceholder: "Tuliskan refleksi, kejayaan kecil, atau detik ketenangan anda...",
    saveGratitude: "Simpan Catatan Jurnal",
    gratitudeHistory: "Refleksi Kesyukuran Lepas",

    // Shop
    shopTitle: "Kedai Kustom Syiling UPSI",
    shopSubtitle: "Gunakan syiling UPSI untuk kad nama profil tersuai, tema warna UI, bingkai profil, bingkai avatar, dan gelaran!",
    myBalance: "Baki Anda",
    categoryAll: "Semua Item",
    categoryThemes: "Kad Nama Profil",
    categoryBorders: "Bingkai Profil",
    categoryFrames: "Bingkai Avatar",
    categoryTitles: "Gelaran & Lencana",
    owned: "Dimiliki",
    equipped: "Dipakai",
    equip: "Pakai",
    unequip: "Tanggalkan",
    buyFor: "Beli dengan",
    notEnoughCoins: "Syiling Tidak Mencukupi",
    previewItem: "Pratonton Masa Nyata",
    catalogTab: "Inventori Saya",
    shopTab: "Kedai Item",

    // Quests
    questsTitle: "Misi & Cabaran Harian",
    questsSubtitle: "Selesaikan misi harian, mingguan, dan bulanan untuk raih XP, syiling UPSI, serta trofi kosmetik eksklusif!",
    tabDaily: "Misi Harian",
    tabWeekly: "Misi Mingguan",
    tabMonthly: "Misi Bulanan",
    claimReward: "Tuntut Ganjaran",
    claimed: "Dituntut",
    rewardXP: "XP",
    rewardCoins: "Syiling",
    customQuestBtn: "+ Tambah Misi Kustom",

    // Timetable
    timetableTitle: "Jadual Waktu Akademik",
    timetableSubtitle: "Muat naik jadual waktu PDF rasmi UPSI atau bina jadual kuliah mingguan anda.",
    uploadPdfBtn: "Muat Naik PDF Jadual",
    viewPdf: "Lihat PDF Dimuat Naik",
    noPdfUploaded: "Tiada PDF jadual waktu dimuat naik lagi. Muat naik PDF jadual sebenar anda!",
    addClass: "+ Tambah Kelas",
    syncToDashboard: "Segerak ke Papan Pemuka",

    // Calendar
    calendarTitle: "Kalendar Akademik UPSI",
    calendarSubtitle: "Tarikh penting semester, cuti, dan integrasi portal MyGuru.",
    openMyGuru: "Buka Portal MyGuru",
    uploadCalendarPdf: "Muat Naik PDF Kalendar Akademik",
    importantDates: "Tarikh Utama Semester (2026/2027)",
    upsiOfficialPortals: "Portal & Perkhidmatan Rasmi UPSI",
    upsiOfficialPortalsDesc: "Pintasan terus ke sistem pembelajaran rasmi, portal pelajar, dan perkhidmatan kaunseling universiti.",
    portalMyGuru: "Portal MyGURU",
    portalMyGuruDesc: "Nota kuliah, kuiz & penghantaran Turnitin",
    portalMyUpsiStudent: "Portal MyUPSIStudent",
    portalMyUpsiStudentDesc: "Pendaftaran kursus, rekod pelajar & keputusan peperiksaan",
    portalUnitKaunseling: "Unit Kaunseling UPSI",
    portalUnitKaunselingDesc: "Khidmat kaunseling & kesejahteraan pelajar sulit",
    portalUpsiMain: "Portal Rasmi UPSI",
    portalUpsiMainDesc: "Berita rasmi, pekeliling & pengumuman universiti",
    portalPku: "Pusat Kesihatan PKU",
    portalPkuDesc: "Temujanji klinik kampus & rawatan kesihatan pelajar",

    // Pomodoro
    pomoTitle: "Bilik Fokus Pomodoro",
    pomoSubtitle: "Kekalkan fokus belajar dengan lagu lofi pilihan, bunyi suasana alam, dan kuiz ingatan.",
    focusTime: "Sesi Fokus",
    shortBreak: "Rehat Pendek",
    longBreak: "Rehat Panjang",
    startTimer: "Mula",
    pauseTimer: "Jeda",
    resetTimer: "Tetap Semula",
    lofiTracks: "Lagu Lofi Belajar",
    ambientSounds: "Bunyi Suasana Alam",
    takeQuiz: "Kuiz Ingatan Selepas Belajar",
    groupStudySessions: "Sesi Belajar Kumpulan",
    joinStudySession: "Sertai Sesi Belajar",
    hostStudySession: "Cipta Sesi Belajar",

    // Profile & Showcase
    profileTitle: "Profil & Pameran Mahasiswa",
    profileSubtitle: "Kustomkan identiti mahasiswa, kolej kediaman, fakulti, dan pamerkan pencapaian anda.",
    editProfile: "Sunting Profil",
    saveChanges: "Simpan Profil",
    username: "Nama Pengguna / Nama Penuh",
    matricNo: "No. Matrik",
    college: "Kolej Kediaman",
    faculty: "Fakulti",
    programme: "Ijazah / Program",
    uploadAvatar: "Muat Naik Gambar Profil",
    showcaseTitle: "Pameran Mahasiswa Awam",
    statsOverview: "Statistik Mahasiswa",
    achievementsTab: "Pencapaian & Lencana",

    // Settings
    settingsTitle: "Tetapan Aplikasi",
    langSetting: "Pilihan Bahasa",
    themeSetting: "Mod Tema",
    themeLight: "Mod Cerah",
    themeDark: "Mod Gelap",
    notifSetting: "Peringatan & Notifikasi",
    enableReminders: "Aktifkan Peringatan Ulang Kaji & Minum Air",
    accountSetting: "Akaun & Data",
    exportData: "Eksport Data JSON",
    importData: "Import Data JSON",
    resetData: "Tetap Semula Semua Data",

    // Auth
    signIn: "Log Masuk",
    signUp: "Daftar Akaun",
    email: "Alamat E-mel",
    password: "Kata Laluan",
    confirmPassword: "Sahkan Kata Laluan",
    guestMode: "Teruskan Sebagai Tetamu / Demo",
    alreadyHaveAccount: "Sudah mempunyai akaun? Log Masuk",
    dontHaveAccount: "Belum mempunyai akaun? Daftar Sekarang"
  }
};

let currentLang = localStorage.getItem('UPSICONNECT_LANG') || 'en';

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (translations[lang]) {
    currentLang = lang;
    localStorage.setItem('UPSICONNECT_LANG', lang);
    document.documentElement.lang = lang;
    const langLabel = document.getElementById('lang-label');
    if (langLabel) {
      langLabel.textContent = lang === 'ms' ? 'BM' : lang.toUpperCase();
    }
  }
}

export function t(key) {
  const langDict = translations[currentLang] || translations.en;
  return langDict[key] || translations.en[key] || key;
}
