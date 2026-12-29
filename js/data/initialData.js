/**
 * UPSIConnect+ Initial Data & Knowledge Seed
 * Universiti Pendidikan Sultan Idris (UPSI) - Student Wellness & Productivity Hub
 */

export const UPSI_COLLEGES = [
  "Harun Aminurrashid College (KHAR)",
  "Ungku Omar College (KUO)",
  "Awang Had Salleh College (KAHS)",
  "Aminuddin Baki College (KAB)",
  "Za'ba College (KZ)",
  "Off-Campus and Community Accommodation"
];

export const UPSI_COLLEGES_DETAILS = [
  {
    name: "Harun Aminurrashid College (KHAR)",
    code: "KHAR",
    description: "A vibrant hub for student creativity, community connection, and leadership activities."
  },
  {
    name: "Ungku Omar College (KUO)",
    code: "KUO",
    description: "Offers a dynamic and active student living lifestyle."
  },
  {
    name: "Awang Had Salleh College (KAHS)",
    code: "KAHS",
    description: "Known for a lively campus community spirit and modern living facilities."
  },
  {
    name: "Aminuddin Baki College (KAB)",
    code: "KAB",
    description: "Serves as an active community hub and houses members of the military/PALAPES student groups."
  },
  {
    name: "Za'ba College (KZ)",
    code: "KZ",
    description: "Blends traditional campus heritage with modern residential amenities."
  },
  {
    name: "Off-Campus and Community Accommodation",
    code: "Off-Campus",
    description: "Private rentals, off-campus residential apartments, and community accommodation."
  }
];

export const UPSI_FACULTIES = [
  {
    code: "FKMT",
    name: "Faculty of Computing and Meta-Technology (FKMT)",
    programmes: [
      "Bachelor Of Software Engineering (Educational Software) With Honours",
      "Bachelor Of Computer Science And Internet Of Things Technology With Honours",
      "Bachelor Of Education (Information Technology) With Honours",
      "Bachelor Of Education (Multimedia) With Honours",
      "Bachelor Of Education (Computer Aided Design Technology) With Honours",
      "Diploma In Computer Science",
      "Diploma In Game Design And Development"
    ]
  },
  {
    code: "FBK",
    name: "Faculty of Languages and Communication (FBK)",
    programmes: [
      "Bachelor Of Education (Teaching English As A Second Language) With Honours",
      "Bachelor Of Education (Malay Language) With Honours",
      "Bachelor Of Education (Malay Literature) With Honours",
      "Bachelor Of Arabic With Education",
      "Bachelor Of Chinese With Education",
      "Bachelor Of Education (Tamil Language) With Honours",
      "Bachelor Of Education (Ethnic Language) With Honours",
      "Bachelor Of Communication (Social Communication) With Honours",
      "Bachelor Of Communication (Content Development) With Honours",
      "Diploma In English"
    ]
  },
  {
    code: "FPM",
    name: "Faculty of Human Development (FPM)",
    programmes: [
      "Bachelor of Education (Early Childhood) with Honours",
      "Bachelor of Education (Guidance and Counseling) with Honours",
      "Bachelor of Education (Special Education) with Honours",
      "Bachelor of Psychology with Honours",
      "Diploma in Early Childhood Education"
    ]
  },
  {
    code: "FSM",
    name: "Faculty of Science and Mathematics (FSM)",
    programmes: [
      "Bachelor Of Education (Biology) With Honours",
      "Bachelor Of Education (Physics) With Honours",
      "Bachelor Of Education (Chemistry) With Honours",
      "Bachelor Of Education (Science) With Honours",
      "Bachelor Of Education (Mathematics) With Honours",
      "Bachelor Of Science (Mathematics) With Honours",
      "Diploma In Science",
      "Diploma In Science (Mathematics)",
      "Diploma In Laboratory Technology"
    ]
  },
  {
    code: "FSKIK",
    name: "Faculty of Arts, Sustainability and Creative Industry (FSKIK)",
    programmes: [
      "Bachelor of Education (Arts) with Honours",
      "Bachelor of Design (Animation) with Honours",
      "Bachelor of Design (Advertising) with Honours",
      "Bachelor of Design (Digital Games) with Honours"
    ]
  },
  {
    code: "FMSP",
    name: "Faculty of Music and Performing Arts (FMSP)",
    programmes: [
      "Bachelor of Education (Music) With Honours",
      "Bachelor of Performing Arts (Dance) With Honours",
      "Bachelor of Performing Arts (Theatre) With Honours",
      "Diploma in Music",
      "Diploma in Dance",
      "Diploma in Theatre"
    ]
  },
  {
    code: "FPE",
    name: "Faculty of Management and Economics (FPE)",
    programmes: [
      "Bachelor of Education (Business Management) With Honours",
      "Bachelor of Education (Accounting) With Honours",
      "Bachelor of Education (Economics) With Honours",
      "Diploma in Entrepreneurship"
    ]
  },
  {
    code: "FSK",
    name: "Faculty of Human Sciences (FSK)",
    programmes: [
      "Bachelor of Education (Geography) with Honours",
      "Bachelor of Education (History) with Honours",
      "Bachelor of Education (Moral Education) with Honours",
      "Bachelor of Education (Islamic Education) with Honours",
      "Bachelor of Malaysian Studies with Education",
      "Bachelor of Education Tahfiz Al-Quran and Qira’at with Honours",
      "Diploma in Turath Islami"
    ]
  },
  {
    code: "FSSK",
    name: "Faculty of Sports Science and Coaching (FSSK)",
    programmes: [
      "Bachelor of Education (Sport Science) with Honours",
      "Bachelor of Education (Physical Education) with Honours",
      "Bachelor of Education (Coaching Science) with Honours",
      "Bachelor of Sport Science (Coaching Science) with Honours",
      "Bachelor of Sport Science (Sport Rehabilitation) with Honours",
      "Diploma in Sports Science and Coaching",
      "Pre - Diploma in Sports Science and Coaching"
    ]
  },
  {
    code: "FTV",
    name: "Faculty of Technical and Vocational (FTV)",
    programmes: [
      "Bachelor of Education in Technology Design",
      "Bachelor of Education in Invention",
      "Bachelor of Education (Home Economics)",
      "Bachelor of Education in Agricultural Science",
      "Bachelor of Education in Agricultural Development"
    ]
  }
];

// Clean baseline profile for newly created user accounts (0 preset levels, 0 preset inventory)
export const INITIAL_PROFILE = {
  id: "user_default_1",
  name: "New Student",
  username: "student_upsi",
  email: "student@siswa.upsi.edu.my",
  matricNo: "D20241098765",
  college: "Ungku Omar College (KUO)",
  faculty: "Faculty of Languages and Communication (FBK)",
  programme: "Bachelor Of Education (Teaching English As A Second Language) With Honours",
  campus: "Kampus Sultan Abdul Jalil (KSAJ)",
  semester: "Semester 1",
  avatar: "👩‍🎓",
  photoUrl: null,
  title: "Freshman Explorer",
  equipped: {
    border: null,
    frame: null,
    title: "title_freshman",
    badge: null,
    theme: "theme_upsi_royal"
  },
  inventory: ["title_freshman", "theme_upsi_royal"],
  xp: 0,
  level: 1,
  fitnessLevel: 1,
  fitnessXp: 0,
  coins: 100, // Starter welcome gift
  streak: 1,
  lastLogin: new Date().toISOString().split('T')[0],
  lastClaimedRewardDate: null,
  rewardStreakDay: 1,
  friends: ["user_dir_1", "user_dir_2"],
  dailyWaterGoal: 2000,
  dailySleepGoal: 8,
  dailyStudyGoal: 180,
  bio: "Excited to embark on my academic and wellness journey at UPSI! 🌿"
};

/**
 * Official UPSI Composite Rank Tiers (Tier I Cadet -> Tier VI Supreme)
 * Formula: Composite Score = (Student Academic Level * 1.0) + (Physical Fitness Level * 1.5)
 */
export const RANK_TIERS = [
  {
    id: "rank_tier_1",
    order: 1,
    tier: "Tier I (Cadet)",
    title: "Iron Scholar Cadet",
    shortTitle: "Iron Cadet",
    icon: "🛡️📖",
    minScore: 0,
    exampleLevels: "Starter Rank (Study Lv.1 + Fit Lv.1)",
    badgeClass: "bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-sm",
    borderClass: "border-slate-600 dark:border-slate-700",
    pillClass: "bg-slate-700/30 text-slate-300 border border-slate-600/40",
    desc: "Embarking on the UPSIConnect+ wellness and productivity journey."
  },
  {
    id: "rank_tier_2",
    order: 2,
    tier: "Tier II (Pioneer)",
    title: "Bronze Academic Ranger",
    shortTitle: "Bronze Ranger",
    icon: "🥉🌿",
    minScore: 7,
    exampleLevels: "e.g., Study Lv.4 + Fit Lv.2",
    badgeClass: "bg-gradient-to-r from-amber-700 via-amber-800 to-amber-900 text-amber-100 shadow-md",
    borderClass: "border-amber-700 dark:border-amber-600",
    pillClass: "bg-amber-700/20 text-amber-300 border border-amber-600/40",
    desc: "Building steady habits in both study routines and daily movement."
  },
  {
    id: "rank_tier_3",
    order: 3,
    tier: "Tier III (Ranger)",
    title: "Silver Scholar-Athlete",
    shortTitle: "Silver Ranger",
    icon: "🥈🌟",
    minScore: 14,
    exampleLevels: "e.g., Study Lv.7 + Fit Lv.5",
    badgeClass: "bg-gradient-to-r from-slate-200 via-slate-300 to-slate-400 text-slate-800 shadow-md font-black",
    borderClass: "border-slate-400 dark:border-slate-500",
    pillClass: "bg-slate-300/20 text-slate-200 border border-slate-400/40",
    desc: "Consistent study hours paired with regular physical workouts."
  },
  {
    id: "rank_tier_4",
    order: 4,
    tier: "Tier IV (Vanguard)",
    title: "Gold Campus Vanguard",
    shortTitle: "Gold Vanguard",
    icon: "🥇🔥",
    minScore: 22,
    exampleLevels: "e.g., Study Lv.10 + Fit Lv.8",
    badgeClass: "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 shadow-md shadow-amber-500/30 font-black",
    borderClass: "border-amber-400 dark:border-amber-500",
    pillClass: "bg-amber-400/20 text-yellow-300 border border-amber-400/40",
    desc: "High productivity balance and active wellness lifestyle."
  },
  {
    id: "rank_tier_5",
    order: 5,
    tier: "Tier V (Master)",
    title: "Platinum Mind & Body Master",
    shortTitle: "Platinum Master",
    icon: "🎖️⚡",
    minScore: 32,
    exampleLevels: "e.g., Study Lv.14 + Fit Lv.12",
    badgeClass: "bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 text-white shadow-lg shadow-purple-500/30",
    borderClass: "border-purple-400 dark:border-purple-500",
    pillClass: "bg-purple-500/20 text-purple-300 border border-purple-400/40",
    desc: "Advanced scholar with strong physical endurance and focus."
  },
  {
    id: "rank_tier_6",
    order: 6,
    tier: "Tier VI (Supreme)",
    title: "Diamond Suluh Budiman Luminary",
    shortTitle: "Diamond Luminary",
    icon: "💎👑",
    minScore: 45,
    exampleLevels: "e.g., Study Lv.21 + Fit Lv.16",
    badgeClass: "bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/30",
    borderClass: "border-cyan-400 dark:border-cyan-500",
    pillClass: "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40",
    desc: "Top academic mastery and peak campus athletic conditioning."
  }
];

/**
 * Calculates Student Rank according to both Student Academic Level & Fitness Level
 * Shows comprehensive composite tier, rank title, icon, and styling.
 */
export function calculateRankInfo(studentLevel = 1, fitnessLevel = 1) {
  const sLvl = Math.max(1, parseInt(studentLevel) || 1);
  const fLvl = Math.max(1, parseInt(fitnessLevel) || 1);
  const score = Number(((sLvl * 1.0) + (fLvl * 1.5)).toFixed(1));

  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (score >= RANK_TIERS[i].minScore) {
      return {
        ...RANK_TIERS[i],
        score
      };
    }
  }

  return {
    ...RANK_TIERS[0],
    score
  };
}

/**
 * Returns all 6 official ranks along with live unlock status & next-tier progress
 */
export function getAllRanksProgress(studentLevel = 1, fitnessLevel = 1) {
  const sLvl = Math.max(1, parseInt(studentLevel) || 1);
  const fLvl = Math.max(1, parseInt(fitnessLevel) || 1);
  const score = Number(((sLvl * 1.0) + (fLvl * 1.5)).toFixed(1));
  const currentRank = calculateRankInfo(sLvl, fLvl);
  const currentIdx = RANK_TIERS.findIndex(r => r.id === currentRank.id);
  const nextRank = currentIdx >= 0 && currentIdx < RANK_TIERS.length - 1 ? RANK_TIERS[currentIdx + 1] : null;

  let progressPct = 100;
  let pointsToNext = 0;
  if (nextRank) {
    const span = Math.max(1, nextRank.minScore - currentRank.minScore);
    const gained = Math.max(0, score - currentRank.minScore);
    progressPct = Math.min(100, Math.round((gained / span) * 100));
    pointsToNext = Number(Math.max(0, nextRank.minScore - score).toFixed(1));
  }

  const tiers = RANK_TIERS.map(r => ({
    ...r,
    isUnlocked: score >= r.minScore,
    unlocked: score >= r.minScore,
    isCurrent: r.id === currentRank.id,
    pointsNeeded: Number(Math.max(0, r.minScore - score).toFixed(1))
  }));

  return {
    studentLevel: sLvl,
    fitnessLevel: fLvl,
    score,
    currentRank,
    nextRank,
    pointsToNext,
    progressPct,
    tiers
  };
}

// Quick-Start Templates for Custom Student Checklists
export const CHECKLIST_TEMPLATES = [
  {
    id: "tpl_assignment",
    label: "📄 Assignment Submission",
    title: "Course Assignment & MyGuru Submission",
    category: "Assignment",
    priority: "high",
    notes: "Verify formatting, citations, and Turnitin similarity before deadline.",
    items: [
      "Read assignment rubric & highlight key grading criteria",
      "Gather 5 peer-reviewed journal references (Tuanku Bainun Library)",
      "Complete full draft & body sections",
      "Format citations in APA 7th Edition & proofread",
      "Check Turnitin similarity (<15%) & upload final PDF on MyGuru"
    ]
  },
  {
    id: "tpl_deadline",
    title: "48-Hour Urgent Deadline Sprint",
    label: "⏰ Urgent Deadline Sprint",
    category: "Deadline",
    priority: "high",
    notes: "Final pre-submission verification checklist.",
    items: [
      "Confirm cover page details (Name, Matric No., Group, Lecturer)",
      "Cross-check all compulsory questions / sections are answered",
      "Export clean PDF & verify file opens without formatting errors",
      "Submit to portal & save submission receipt screenshot"
    ]
  },
  {
    id: "tpl_exam",
    label: "📚 Final Exam Revision",
    title: "Final Exam Active Recall Checklist",
    category: "Exam Prep",
    priority: "medium",
    notes: "Active recall + past-year paper practice.",
    items: [
      "Summarize Lecture Weeks 1–7 key concepts on 1-page mind map",
      "Summarize Lecture Weeks 8–14 key concepts & formulas",
      "Complete 2 past-year UPSI exam papers under timed conditions",
      "Review weak topics with Pomodoro Recall Quiz",
      "Pack exam slip, matric card & stationery the night before"
    ]
  },
  {
    id: "tpl_group",
    label: "👥 Group Project",
    title: "Group Presentation & Report Milestones",
    category: "Group Project",
    priority: "medium",
    notes: "Coordinate roles early and rehearse slides together.",
    items: [
      "Assign rubric sections & internal mini-deadlines to all members",
      "Compile individual parts into master Google Doc / Word file",
      "Design clean presentation slides (max 10–12 slides)",
      "Run 15-minute group rehearsal & Q&A prep",
      "Submit group report & slide deck"
    ]
  }
];


// 7-Day Daily Login Check-in Reward Progression
export const DAILY_LOGIN_REWARDS = [
  { day: 1, coins: 20, xp: 20, icon: "🪙", title: "Day 1 Welcome" },
  { day: 2, coins: 30, xp: 25, icon: "🪙", title: "Day 2 Momentum" },
  { day: 3, coins: 40, xp: 30, icon: "🪙", title: "Day 3 Focus" },
  { day: 4, coins: 50, xp: 40, icon: "💎", title: "Day 4 Consistency" },
  { day: 5, coins: 60, xp: 50, icon: "🔥", title: "Day 5 Determination" },
  { day: 6, coins: 80, xp: 60, icon: "⭐", title: "Day 6 Champion" },
  { day: 7, coins: 120, xp: 100, icon: "👑", title: "Day 7 Grand Jackpot" }
];

// Curated 100% Non-Copyrighted Music Catalog (YouTube Audio Library / Creative Commons / Public Domain)
export const STUDY_MUSIC_LIBRARY = [
  // 1. LOFI BEATS (YouTube Audio Library & CC-BY Chillhop - Local MP3)
  {
    id: "lofi_1",
    genre: "lofi",
    genreName: "Lofi Beats",
    title: "Snowfall (YouTube Chillhop)",
    artist: "Dreamscape (YouTube Non-Copyrighted)",
    source: "YouTube Audio Library (MP3 File)",
    synthType: "lofi_chill",
    url: "./audio/lofi_1.mp3",
    icon: "❄️"
  },
  {
    id: "lofi_2",
    genre: "lofi",
    genreName: "Lofi Beats",
    title: "Dreamlight Lofi",
    artist: "Dreamscape (YouTube Non-Copyrighted)",
    source: "YouTube Audio Library (MP3 File)",
    synthType: "lofi_chill",
    url: "./audio/lofi_2.mp3",
    icon: "✨"
  },
  {
    id: "lofi_3",
    genre: "lofi",
    genreName: "Lofi Beats",
    title: "This Sunset Feeling",
    artist: "Dreamscape (YouTube Non-Copyrighted)",
    source: "YouTube Audio Library (MP3 File)",
    synthType: "lofi_synth",
    url: "./audio/lofi_3.mp3",
    icon: "🌅"
  },
  {
    id: "lofi_4",
    genre: "lofi",
    genreName: "Lofi Beats",
    title: "Returning Home",
    artist: "Lofi Study Lab (YouTube Non-Copyrighted)",
    source: "YouTube Audio Library (MP3 File)",
    synthType: "lofi_mellow",
    url: "./audio/lofi_4.mp3",
    icon: "☕"
  },

  // 2. SMOOTH JAZZ (Royalty Free & Creative Commons Jazz - Local MP3)
  {
    id: "jazz_1",
    genre: "jazz",
    genreName: "Smooth Jazz",
    title: "Cool Vibes (Smooth Lounge)",
    artist: "Kevin MacLeod (Royalty Free Non-Copyrighted)",
    source: "Incompetech Creative Commons (MP3 File)",
    synthType: "jazz_smooth",
    url: "./audio/jazz_1.mp3",
    icon: "🎷"
  },
  {
    id: "jazz_2",
    genre: "jazz",
    genreName: "Smooth Jazz",
    title: "Sunny Bossa Nova",
    artist: "Jonny Wolf & Erwin Do (Royalty Free Non-Copyrighted)",
    source: "Royalty Free Non-Copyrighted (MP3 File)",
    synthType: "jazz_night",
    url: "./audio/jazz_2.mp3",
    icon: "🎺"
  },
  {
    id: "jazz_3",
    genre: "jazz",
    genreName: "Smooth Jazz",
    title: "Midnight Blues Lounge",
    artist: "Forgotten Murals (Royalty Free Non-Copyrighted)",
    source: "Royalty Free Non-Copyrighted (MP3 File)",
    synthType: "jazz_smooth",
    url: "./audio/jazz_3.mp3",
    icon: "🎶"
  },
  {
    id: "jazz_4",
    genre: "jazz",
    genreName: "Smooth Jazz",
    title: "Warm Acoustic Guitar Jazz",
    artist: "Skipclass (Royalty Free Non-Copyrighted)",
    source: "Royalty Free Non-Copyrighted (MP3 File)",
    synthType: "jazz_smooth",
    url: "./audio/jazz_4.mp3",
    icon: "🎸"
  },

  // 3. CLASSICAL MASTERWORKS (Public Domain & YouTube Classical Archive - Local MP3)
  {
    id: "classical_1",
    genre: "classical",
    genreName: "Classical Masterworks",
    title: "Clair de Lune (Claude Debussy)",
    artist: "Claude Debussy (Public Domain / Non-Copyrighted)",
    source: "Public Domain Masterworks (MP3 File)",
    synthType: "classical_debussy",
    url: "./audio/classical_1.mp3",
    icon: "🎻"
  },
  {
    id: "classical_2",
    genre: "classical",
    genreName: "Classical Masterworks",
    title: "Moonlight Sonata (Ludwig van Beethoven)",
    artist: "Ludwig van Beethoven (Public Domain / Non-Copyrighted)",
    source: "Public Domain Masterworks (MP3 File)",
    synthType: "classical_beethoven",
    url: "./audio/classical_2.mp3",
    icon: "🎹"
  },
  {
    id: "classical_3",
    genre: "classical",
    genreName: "Classical Masterworks",
    title: "Hungarian Rhapsody No. 2 (Franz Liszt)",
    artist: "Franz Liszt (Public Domain / Non-Copyrighted)",
    source: "Public Domain Masterworks (MP3 File)",
    synthType: "piano_reverie",
    url: "./audio/classical_3.mp3",
    icon: "🎼"
  }
];

export const LOFI_TRACKS = STUDY_MUSIC_LIBRARY;

// Steam-Style Custom Shop Items Catalog (Categorized)
export const SHOP_ITEMS = [
  // 1. Profile Namecards & Themes (Student Identity & Showcase Customization)
  {
    id: "theme_upsi_royal",
    name: "UPSI Royal Crimson (Default)",
    category: "themes",
    price: 0,
    icon: "🏛️",
    previewClass: "bg-gradient-to-r from-red-800 via-red-600 to-amber-500",
    description: "Official crimson maroon and yellow gold UPSI heritage palette."
  },
  {
    id: "theme_gold_budiman",
    name: "Suluh Budiman Radiant Gold",
    category: "themes",
    price: 60,
    icon: "🌟",
    previewClass: "bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-400",
    description: "Radiant golden and amber sunshine theme inspiring academic brilliance."
  },
  {
    id: "theme_midnight_onyx",
    name: "Midnight Scholar Onyx",
    category: "themes",
    price: 80,
    icon: "🌑",
    previewClass: "bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800",
    description: "Sleek obsidian stealth black and cool dark slate for late-night focus."
  },
  {
    id: "theme_emerald_zen",
    name: "Emerald Forest & Tasik UPSI",
    category: "themes",
    price: 70,
    icon: "🌿",
    previewClass: "bg-gradient-to-r from-emerald-700 via-teal-600 to-green-500",
    description: "Calming botanical green inspired by Tasik UPSI and nature."
  },
  {
    id: "theme_cyber_neon",
    name: "Cyber Neon Luminary",
    category: "themes",
    price: 100,
    icon: "⚡",
    previewClass: "bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600",
    description: "Futuristic high-voltage cyan and violet neon theme for tech & language innovators."
  },
  {
    id: "theme_sakura_blossom",
    name: "Sakura Blossom Pastel",
    category: "themes",
    price: 75,
    icon: "🌸",
    previewClass: "bg-gradient-to-r from-pink-500 via-rose-400 to-pink-300",
    description: "Gentle pastel rose pink aesthetic bringing calmness and joy."
  },
  {
    id: "theme_oceanic_breeze",
    name: "Oceanic Breeze Teal",
    category: "themes",
    price: 65,
    icon: "🌊",
    previewClass: "bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-500",
    description: "Refreshing deep marine blue and ocean teal waves."
  },
  {
    id: "theme_sunset_amber",
    name: "Tanjung Malim Twilight Sunset",
    category: "themes",
    price: 85,
    icon: "🌅",
    previewClass: "bg-gradient-to-r from-rose-700 via-amber-500 to-yellow-400",
    description: "Warm twilight sunset gradients over the scenic hills of Muallim."
  },
  {
    id: "theme_aurora_mystic",
    name: "Mystic Arctic Aurora",
    category: "themes",
    price: 95,
    icon: "🌌",
    previewClass: "bg-gradient-to-r from-emerald-800 via-teal-600 to-purple-700",
    description: "Cosmic emerald green and violet auroral ribbons flowing across the sky."
  },
  {
    id: "theme_galaxy_nebula",
    name: "Cosmic Galaxy Nebula",
    category: "themes",
    price: 110,
    icon: "🪐",
    previewClass: "bg-gradient-to-r from-purple-900 via-fuchsia-600 to-pink-500",
    description: "Deep celestial violet and magenta star cluster nebula."
  },
  {
    id: "theme_bitarasiswa_cafe",
    name: "Bitarasiswa Velvet Espresso",
    category: "themes",
    price: 60,
    icon: "☕",
    previewClass: "bg-gradient-to-r from-amber-950 via-yellow-900 to-amber-700",
    description: "Cozy warm mocha, caramel, and artisan coffeehouse tones."
  },
  {
    id: "theme_rainy_malim",
    name: "Tanjung Malim Rainy Twilight",
    category: "themes",
    price: 70,
    icon: "🌧️",
    previewClass: "bg-gradient-to-r from-slate-800 via-slate-700 to-sky-600",
    description: "Soothing petrichor, cool slate, and rain-soaked evening ambiance."
  },

  // 2. Profile Borders
  {
    id: "border_gold",
    name: "Golden Prestige Edge",
    category: "borders",
    price: 50,
    icon: "✨",
    previewClass: "border-2 border-amber-400 shadow-lg shadow-amber-400/20",
    description: "A refined radiant golden trim that exudes academic prestige."
  },
  {
    id: "border_neon_cyber",
    name: "Cyber Neon Circuit",
    category: "borders",
    price: 80,
    icon: "⚡",
    previewClass: "border-2 border-cyan-400 shadow-lg shadow-cyan-400/30",
    description: "Futuristic pulsating cyan neon aura for tech enthusiasts."
  },
  {
    id: "border_royal_maroon",
    name: "UPSI Royal Heritage",
    category: "borders",
    price: 120,
    icon: "🏛️",
    previewClass: "border-2 border-rose-700 shadow-lg shadow-rose-900/30",
    description: "The distinguished maroon crest celebrating UPSI's century of legacy."
  },
  {
    id: "border_sakura_zen",
    name: "Sakura Blossom Drift",
    category: "borders",
    price: 90,
    icon: "🌸",
    previewClass: "border-2 border-pink-300 shadow-lg shadow-pink-300/30",
    description: "Gentle pink aesthetic border providing calm and mental balance."
  },
  {
    id: "border_emerald_growth",
    name: "Emerald Scholar Aura",
    category: "borders",
    price: 70,
    icon: "🌿",
    previewClass: "border-2 border-emerald-400 shadow-lg shadow-emerald-400/20",
    description: "Vibrant emerald green symbolizing growth, balance, and vitality."
  },

  // 3. Avatar Frames
  {
    id: "frame_diamond",
    name: "Diamond Prismatic Frame",
    category: "frames",
    price: 60,
    icon: "💎",
    previewClass: "ring-4 ring-cyan-400 ring-offset-2 ring-offset-slate-900",
    description: "A sparkling crystalline frame that turns your avatar into a gem."
  },
  {
    id: "frame_starburst",
    name: "Star Glory Frame",
    category: "frames",
    price: 75,
    icon: "⭐",
    previewClass: "ring-4 ring-amber-400 ring-offset-2 ring-offset-slate-900",
    description: "Bright golden starlight encircling your avatar."
  },
  {
    id: "frame_upsi_shield",
    name: "Suluh Budiman Shield",
    category: "frames",
    price: 100,
    icon: "🛡️",
    previewClass: "ring-4 ring-rose-600 ring-offset-2 ring-offset-slate-900",
    description: "Honorary badge frame inscribed with UPSI's torch of knowledge."
  },
  {
    id: "frame_neon_pulse",
    name: "Quantum Pulse Frame",
    category: "frames",
    price: 50,
    icon: "🔮",
    previewClass: "ring-4 ring-purple-500 ring-offset-2 ring-offset-slate-900",
    description: "Mystic purple neon ring with glowing pulses."
  },
  {
    id: "frame_minimal_leaf",
    name: "Zen Leaf Ring",
    category: "frames",
    price: 40,
    icon: "🍃",
    previewClass: "ring-4 ring-teal-400 ring-offset-2 ring-offset-slate-900",
    description: "Minimalist organic ring for mindful students."
  },

  // 4. Titles
  {
    id: "title_freshman",
    name: "Freshman Explorer",
    category: "titles",
    price: 0,
    icon: "🌱",
    tagColor: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border border-teal-400",
    description: "Beginning the exciting university journey."
  },
  {
    id: "title_deans_pride",
    name: "Dean's Pride",
    category: "titles",
    price: 150,
    icon: "📜",
    tagColor: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-400",
    description: "Reserved for high-achieving scholars aiming for top academic honors."
  },
  {
    id: "title_wellness_guru",
    name: "Wellness Guru",
    category: "titles",
    price: 120,
    icon: "🧘",
    tagColor: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border border-teal-400",
    description: "Awarded to masters of mental peace, hydration, and mindful living."
  },
  {
    id: "title_night_owl",
    name: "Midnight Architect",
    category: "titles",
    price: 80,
    icon: "🦉",
    tagColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-400",
    description: "For the diligent night owls coding and reviewing under the moonlight."
  },
  {
    id: "title_campus_explorer",
    name: "Tasik UPSI Explorer",
    category: "titles",
    price: 70,
    icon: "🏃‍♂️",
    tagColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-400",
    description: "Recognizing students who stay physically active around KSAS & KSAJ."
  },
  {
    id: "title_linguist",
    name: "Language & Linguistics Virtuoso",
    category: "titles",
    price: 100,
    icon: "✍️",
    tagColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-400",
    description: "For articulate writers, orators, and language scholars at FBK."
  }
];

export const TITLES_LIST = [
  { id: "title_freshman", name: "Freshman Explorer", reqLevel: 1, icon: "🌱" },
  { id: "title_study_novice", name: "Study Novice", reqLevel: 2, icon: "📖" },
  { id: "title_focused_scholar", name: "Focused Scholar", reqLevel: 3, icon: "🎯" },
  { id: "title_hydration_hero", name: "Hydration Hero", reqLevel: 5, icon: "💧" },
  { id: "title_wellness_warrior", name: "Wellness Warrior", reqLevel: 8, icon: "🛡️" },
  { id: "title_eisenhower_master", name: "Eisenhower Master", reqLevel: 12, icon: "⚡" },
  { id: "title_deans_list", name: "Dean's List Aspirant", reqLevel: 15, icon: "📜" },
  { id: "title_mindful_mentor", name: "Mindful Mentor", reqLevel: 20, icon: "🧘" },
  { id: "title_upsi_legend", name: "UPSI Campus Legend", reqLevel: 30, icon: "👑" }
];

export const AVATARS_LIST = [
  "👩‍🎓", "👨‍🎓", "👩‍💻", "👨‍💻", "👩‍🔬", "👨‍🔬", "🧑‍🎨", "🧑‍🏫", "🏃‍♀️", "🏃‍♂️", "🧘‍♀️", "🧘‍♂️", "🦉", "🦁", "🌟", "📚", "🎨", "🔬", "💻", "🌿", "🏆", "🎓", "👑", "⚡"
];

// Rich, Expanded Quests Catalog (Daily, Weekly, Monthly)
export const INITIAL_QUESTS = [
  // --- DAILY QUESTS (9 Active Options) ---
  {
    id: "dq_water",
    type: "daily",
    category: "health",
    title: "Daily Hydration Champion",
    description: "Drink and log at least 1,500 ml of pure water today.",
    difficulty: "easy",
    xp: 30,
    coins: 10,
    target: 1500,
    unit: "ml",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "💧"
  },
  {
    id: "dq_pomodoro",
    type: "daily",
    category: "study",
    title: "Pomodoro Focus Sprint",
    description: "Complete 2 deep focus Pomodoro intervals with study music.",
    difficulty: "medium",
    xp: 50,
    coins: 15,
    target: 2,
    unit: "sessions",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "⏱️"
  },
  {
    id: "dq_breathing",
    type: "daily",
    category: "mental",
    title: "Mindful 4-7-8 Breath Reset",
    description: "Complete at least 3 cycles of guided 4-7-8 calming breathwork.",
    difficulty: "easy",
    xp: 35,
    coins: 10,
    target: 3,
    unit: "cycles",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🧘"
  },
  {
    id: "dq_sleep",
    type: "daily",
    category: "health",
    title: "Restful Sleep Check-In",
    description: "Log at least 7.0 hours of restorative night sleep.",
    difficulty: "medium",
    xp: 45,
    coins: 15,
    target: 7,
    unit: "hours",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🌙"
  },
  {
    id: "dq_gratitude",
    type: "daily",
    category: "mental",
    title: "Gratitude Journal Reflection",
    description: "Record 1 positive reflection in your personal gratitude log.",
    difficulty: "easy",
    xp: 30,
    coins: 10,
    target: 1,
    unit: "entry",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "📝"
  },
  {
    id: "dq_eisenhower",
    type: "daily",
    category: "productivity",
    title: "Priority Crusher",
    description: "Complete 1 urgent & important 'Do First' assignment task.",
    difficulty: "hard",
    xp: 60,
    coins: 20,
    target: 1,
    unit: "task",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🔥"
  },
  {
    id: "dq_campus_walk",
    type: "daily",
    category: "health",
    title: "Tasik UPSI Step Count",
    description: "Log at least 20 minutes of outdoor walking or exercise.",
    difficulty: "medium",
    xp: 40,
    coins: 15,
    target: 20,
    unit: "mins",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🏃‍♂️"
  },
  {
    id: "dq_mood_check",
    type: "daily",
    category: "mental",
    title: "Emotional Wellness Pulse",
    description: "Check in with your mood state and emotional note today.",
    difficulty: "easy",
    xp: 25,
    coins: 10,
    target: 1,
    unit: "checkin",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🌿"
  },
  {
    id: "dq_coach_chat",
    type: "daily",
    category: "mental",
    title: "AI Wellness Coach Dialogue",
    description: "Ask Dr. Budi one wellness question for academic stress advice.",
    difficulty: "easy",
    xp: 30,
    coins: 10,
    target: 1,
    unit: "dialogue",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🤖"
  },
  {
    id: "dq_break_minigame",
    type: "daily",
    category: "study",
    title: "Pomodoro Break Gamer",
    description: "Play a 5 or 10-minute interval break minigame (Wordle, Tetris, or Sudoku).",
    difficulty: "easy",
    xp: 40,
    fitnessXp: 10,
    coins: 15,
    target: 1,
    unit: "game",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🎮"
  },
  {
    id: "dq_fitness_boost",
    type: "daily",
    category: "fitness",
    title: "Campus Fitness Workout",
    description: "Log at least 1 physical workout, run, or cardio routine to raise your Fitness Level.",
    difficulty: "medium",
    xp: 50,
    fitnessXp: 50,
    coins: 20,
    target: 1,
    unit: "workout",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🏋️‍♂️"
  },
  {
    id: "dq_forum_post",
    type: "daily",
    category: "social",
    title: "Campus Public Voice",
    description: "Publish a thread or reply to fellow scholars in the UPSI Public Forum.",
    difficulty: "easy",
    xp: 35,
    coins: 15,
    target: 1,
    unit: "post",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "💬"
  },
  {
    id: "dq_group_message",
    type: "daily",
    category: "social",
    title: "Squad Chat Collaborator",
    description: "Send an encouraging message to your peers in a Social Group Chat.",
    difficulty: "easy",
    xp: 30,
    coins: 10,
    target: 1,
    unit: "message",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🤝"
  },
  {
    id: "dq_profile_visit",
    type: "daily",
    category: "social",
    title: "Fellow Scholar Spotlight",
    description: "View another student's profile card in Ranks, Friends, Groups, or Forums.",
    difficulty: "easy",
    xp: 25,
    coins: 10,
    target: 1,
    unit: "profile",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "👤"
  },

  // --- WEEKLY QUESTS (7 Active Options) ---
  {
    id: "wq_study_marathon",
    type: "weekly",
    category: "study",
    title: "Weekly Academic Marathon",
    description: "Log a cumulative total of 10 hours (600 mins) of focused revision.",
    difficulty: "hard",
    xp: 200,
    coins: 60,
    target: 600,
    unit: "mins",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "📚"
  },
  {
    id: "wq_timetable_sync",
    type: "weekly",
    category: "productivity",
    title: "Timetable Schedule Master",
    description: "Add classes or upload your official MyGuru semester timetable PDF.",
    difficulty: "medium",
    xp: 120,
    coins: 40,
    target: 1,
    unit: "sync",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "📅"
  },
  {
    id: "wq_hydration_streak",
    type: "weekly",
    category: "health",
    title: "5-Day Hydration Consistency",
    description: "Meet your daily 2,000ml water goal on 5 distinct days this week.",
    difficulty: "hard",
    xp: 160,
    coins: 50,
    target: 5,
    unit: "days",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🌊"
  },
  {
    id: "wq_mindfulness_series",
    type: "weekly",
    category: "mental",
    title: "Zen Master Meditation Week",
    description: "Complete 3 guided meditation or deep breathing resets this week.",
    difficulty: "medium",
    xp: 150,
    coins: 45,
    target: 3,
    unit: "sessions",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "✨"
  },
  {
    id: "wq_task_takedown",
    type: "weekly",
    category: "productivity",
    title: "Eisenhower 10-Task Sweep",
    description: "Conquer and mark completed 10 tasks across all matrix quadrants.",
    difficulty: "hard",
    xp: 220,
    coins: 70,
    target: 10,
    unit: "tasks",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "⚡"
  },
  {
    id: "wq_squad_active",
    type: "weekly",
    category: "social",
    title: "Squad Collaboration Spirit",
    description: "Join a residential college squad and connect with 2 campus friends.",
    difficulty: "medium",
    xp: 130,
    coins: 35,
    target: 1,
    unit: "joined",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "👥"
  },
  {
    id: "wq_music_explorer",
    type: "weekly",
    category: "study",
    title: "Soundscape Explorer",
    description: "Complete 3 study sessions using Lofi, Classical, Piano, or Jazz.",
    difficulty: "medium",
    xp: 140,
    coins: 40,
    target: 3,
    unit: "tracks",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🎵"
  },
  {
    id: "wq_fitness_streak",
    type: "weekly",
    category: "fitness",
    title: "Campus Athletic Conditioning",
    description: "Earn at least 200 Fitness XP this week to boost your official Rank Tier.",
    difficulty: "hard",
    xp: 180,
    fitnessXp: 120,
    coins: 60,
    target: 200,
    unit: "fitnessXP",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🏅"
  },
  {
    id: "wq_break_trio",
    type: "weekly",
    category: "study",
    title: "Break Minigame Triad",
    description: "Play Wordle, Tetris, and Sudoku across your Pomodoro interval breaks.",
    difficulty: "medium",
    xp: 160,
    coins: 50,
    target: 3,
    unit: "games",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🧩"
  },
  {
    id: "wq_social_network",
    type: "weekly",
    category: "social",
    title: "Campus Social Connector",
    description: "View other students' profiles and contribute to 2 public discussions or group chats.",
    difficulty: "medium",
    xp: 150,
    coins: 45,
    target: 2,
    unit: "interactions",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🌐"
  },
  {
    id: "wq_blog_author",
    type: "weekly",
    category: "social",
    title: "Campus Thought Leader",
    description: "Publish an inspiring student blog article or read & applaud 2 community blogs.",
    difficulty: "medium",
    xp: 140,
    coins: 45,
    target: 1,
    unit: "article",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "✍️"
  },

  // --- MONTHLY QUESTS (6 Active Options) ---
  {
    id: "mq_quiz_ace",
    type: "monthly",
    category: "study",
    title: "Monthly Recall Champion",
    description: "Score 100% in at least 5 post-study Pomodoro recall quizzes.",
    difficulty: "hard",
    xp: 350,
    coins: 100,
    cosmeticReward: "title_deans_pride",
    target: 5,
    unit: "quizzes",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🧠"
  },
  {
    id: "mq_streak_warrior",
    type: "monthly",
    category: "productivity",
    title: "Monthly Iron Consistency",
    description: "Maintain an active daily study & wellness login streak of 20 days.",
    difficulty: "hard",
    xp: 450,
    coins: 150,
    cosmeticReward: "border_neon_cyber",
    target: 20,
    unit: "days",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🏆"
  },
  {
    id: "mq_shop_enthusiast",
    type: "monthly",
    category: "gamification",
    title: "UPSI Coin Collector & Stylist",
    description: "Earn 500 total UPSI Coins and equip 2 customization items.",
    difficulty: "medium",
    xp: 300,
    coins: 80,
    target: 500,
    unit: "coins",
    progress: 100,
    completed: false,
    claimed: false,
    icon: "🪙"
  },
  {
    id: "mq_deans_list_hours",
    type: "monthly",
    category: "study",
    title: "Dean's List 30-Hour Revision",
    description: "Log 1,800 minutes (30 hours) of focused revision over the month.",
    difficulty: "hard",
    xp: 500,
    coins: 200,
    cosmeticReward: "frame_diamond",
    target: 1800,
    unit: "mins",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "📜"
  },
  {
    id: "mq_matrix_master",
    type: "monthly",
    category: "productivity",
    title: "Master of All 4 Quadrants",
    description: "Clear at least 25 tasks across Do First, Schedule, and Delegate.",
    difficulty: "hard",
    xp: 400,
    coins: 120,
    target: 25,
    unit: "tasks",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🎯"
  },
  {
    id: "mq_wellness_champion",
    type: "monthly",
    category: "mental",
    title: "Mental Balance Guardian",
    description: "Log 30 distinct daily check-ins for sleep, hydration, and mood.",
    difficulty: "hard",
    xp: 420,
    coins: 130,
    cosmeticReward: "border_emerald_growth",
    target: 30,
    unit: "days",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "👑"
  },
  {
    id: "mq_scholar_athlete",
    type: "monthly",
    category: "fitness",
    title: "Suluh Budiman Scholar-Athlete",
    description: "Reach Fitness Level 5 or log 600 cumulative Fitness XP over the semester.",
    difficulty: "hard",
    xp: 480,
    fitnessXp: 200,
    coins: 160,
    cosmeticReward: "title_campus_explorer",
    target: 600,
    unit: "fitnessXP",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "💎"
  },
  {
    id: "mq_community_pillar",
    type: "monthly",
    category: "social",
    title: "UPSI Online Community Pillar",
    description: "Publish 10 helpful forum posts, replies, blogs, or group chat messages.",
    difficulty: "medium",
    xp: 360,
    coins: 110,
    target: 10,
    unit: "posts",
    progress: 0,
    completed: false,
    claimed: false,
    icon: "🏛️"
  }
];

export const INITIAL_ACHIEVEMENTS = [
  {
    id: "first_pomodoro",
    title: "Focus Initiate",
    description: "Completed your first Pomodoro study session.",
    icon: "⏱️",
    badgeType: "bronze",
    category: "productivity",
    unlocked: false,
    progress: 0,
    target: 1
  },
  {
    id: "hydration_master",
    title: "Hydration Champion",
    description: "Logged 2,000ml of water in a single day.",
    icon: "💧",
    badgeType: "silver",
    category: "health",
    unlocked: false,
    progress: 0,
    target: 2000
  },
  {
    id: "sleep_guardian",
    title: "Sleep Guardian",
    description: "Achieved a full 8-hour restful sleep check-in.",
    icon: "🌙",
    badgeType: "bronze",
    category: "health",
    unlocked: false,
    progress: 0,
    target: 8
  },
  {
    id: "eisenhower_pro",
    title: "Matrix Strategist",
    description: "Sorted and finished 5 tasks in the Eisenhower Matrix.",
    icon: "⚡",
    badgeType: "silver",
    category: "productivity",
    unlocked: false,
    progress: 0,
    target: 5
  },
  {
    id: "campus_athlete",
    title: "Campus Athlete",
    description: "Logged 3 physical workouts or campus fitness runs.",
    icon: "🏃‍♂️",
    badgeType: "gold",
    category: "health",
    unlocked: false,
    progress: 0,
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
  },
  {
    id: "streak_warrior_7",
    title: "7-Day Streak Master",
    description: "Maintained a 7-day continuous activity streak.",
    icon: "🔥",
    badgeType: "gold",
    category: "consistency",
    unlocked: false,
    progress: 1,
    target: 7
  },
  {
    id: "mindful_monk",
    title: "Mindfulness Practitioner",
    description: "Logged 5 breathing and meditation sessions.",
    icon: "🧘",
    badgeType: "silver",
    category: "mental",
    unlocked: false,
    progress: 0,
    target: 5
  },
  {
    id: "wellness_legend",
    title: "Wellness Legend",
    description: "Unlocked all health, mental calm, and mindfulness milestones.",
    icon: "👑",
    badgeType: "platinum",
    category: "wellness",
    unlocked: false,
    progress: 0,
    target: 8
  }
];

// 0 initial tasks for new accounts - users create their own or upload
export const INITIAL_TASKS = [];

// 0 initial timetable for new accounts - users create their own or upload PDF
export const INITIAL_TIMETABLE = [];

// Empty user calendar dates by default
export const INITIAL_ACADEMIC_DATES = [];

// Official UPSI Semester Preview Data for Academic Calendar
export const PREVIEW_ACADEMIC_DATES = [
  {
    date: "15 September 2026",
    title: "Semester 1 (2026/2027) Lectures Commence",
    category: "Academic",
    badgeColor: "bg-red-600 text-white"
  },
  {
    date: "26 - 30 October 2026",
    title: "Mid-Semester Break (Cuti Pertengahan Semester)",
    category: "Break",
    badgeColor: "bg-amber-500 text-white"
  },
  {
    date: "14 - 31 December 2026",
    title: "Final Examination Period (Peperiksaan Akhir Semester)",
    category: "Exams",
    badgeColor: "bg-red-700 text-white"
  },
  {
    date: "1 - 28 February 2027",
    title: "Inter-Semester Vacation & Official Grade Releases",
    category: "Holiday",
    badgeColor: "bg-slate-800 text-white"
  }
];

// Student Directory for Friend Search & Campus Showcase
export const MOCK_STUDENT_DIRECTORY = [
  {
    id: "user_dir_1",
    name: "Farhan Hakim",
    username: "farhan_fbk",
    matric: "D20211098231",
    faculty: "Faculty of Languages and Communication (FBK)",
    programme: "Bachelor Of Education (Teaching English As A Second Language) With Honours",
    college: "Ungku Omar College (KUO)",
    xp: 1450,
    level: 8,
    fitnessLevel: 6,
    coins: 620,
    streak: 14,
    avatar: "👨‍🎓",
    title: "Dean's Pride",
    border: "border_gold",
    frame: "frame_starburst",
    bio: "Passionate about English linguistics, debate coaching, and daily badminton at KSAJ."
  },
  {
    id: "user_dir_2",
    name: "Siti Sarah",
    username: "sarah_fpm",
    matric: "D20222045129",
    faculty: "Faculty of Human Development (FPM)",
    programme: "Bachelor of Psychology with Honours",
    college: "Ungku Omar College (KUO)",
    xp: 1280,
    level: 7,
    fitnessLevel: 8,
    coins: 480,
    streak: 10,
    avatar: "👩‍🎓",
    title: "Wellness Guru",
    border: "border_sakura_zen",
    frame: "frame_minimal_leaf",
    bio: "Advocating student mental health, mindfulness, and healthy sleep schedules on campus."
  },
  {
    id: "user_dir_3",
    name: "Muhammad Adam",
    username: "adam_fsm",
    matric: "D20231019842",
    faculty: "Faculty of Science and Mathematics (FSM)",
    programme: "Bachelor Of Science (Mathematics) With Honours",
    college: "Aminuddin Baki College (KAB)",
    xp: 1190,
    level: 6,
    fitnessLevel: 9,
    coins: 390,
    streak: 8,
    avatar: "🧑‍🔬",
    title: "Focused Scholar",
    border: "border_neon_cyber",
    frame: "frame_diamond",
    bio: "Pure mathematics and logic puzzles enthusiast. Active in PALAPES cadet training."
  },
  {
    id: "user_dir_4",
    name: "Khairul Anuar",
    username: "khairul_fbk",
    matric: "D20221081190",
    faculty: "Faculty of Languages and Communication (FBK)",
    programme: "Bachelor Of Communication (Content Development) With Honours",
    college: "Awang Had Salleh College (KAHS)",
    xp: 890,
    level: 5,
    fitnessLevel: 10,
    coins: 310,
    streak: 6,
    avatar: "🏃‍♂️",
    title: "Tasik UPSI Explorer",
    border: "border_emerald_growth",
    frame: "frame_upsi_shield",
    bio: "Podcast host and video editor. Catch me jogging around Tasik UPSI every evening!"
  },
  {
    id: "user_dir_5",
    name: "Tan Wei Jie",
    username: "weijie_fpe",
    matric: "D20231057723",
    faculty: "Faculty of Management and Economics (FPE)",
    programme: "Bachelor of Education (Accounting) With Honours",
    college: "Za'ba College (KZ)",
    xp: 740,
    level: 4,
    fitnessLevel: 4,
    coins: 260,
    streak: 5,
    avatar: "👨‍🎓",
    title: "Eisenhower Master",
    border: "border_royal_maroon",
    frame: "frame_starburst",
    bio: "Accounting tutor & spreadsheet wizard. Let's conquer financial accounting together."
  },
  {
    id: "user_dir_6",
    name: "Aisyah Humaira",
    username: "aisyah_fmsp",
    matric: "D20241032115",
    faculty: "Faculty of Music and Performing Arts (FMSP)",
    programme: "Bachelor of Education (Music) With Honours",
    college: "Harun Aminurrashid College (KHAR)",
    xp: 620,
    level: 3,
    fitnessLevel: 5,
    coins: 210,
    streak: 4,
    avatar: "🧑‍🎨",
    title: "Freshman Explorer",
    border: "border_gold",
    frame: "frame_minimal_leaf",
    bio: "Classical violin & jazz piano performer. Love creating soothing study music soundscapes."
  }
];

export const INITIAL_GROUPS = [
  {
    id: "grp_fbk_guild",
    name: "FBK Linguistics & Literature Guild",
    description: "For FBK TESL, Malay Language, and Communication scholars aiming for Dean's List while mastering public speech and wellness.",
    category: "Faculty",
    membersCount: 52,
    totalXP: 21540,
    rank: 1,
    avatar: "📚",
    joined: true
  },
  {
    id: "grp_kolej_ungku_omar",
    name: "Kolej Ungku Omar (KUO) Squad",
    description: "Daily accountability for students staying at KUO (KSAJ)! Let's conquer midterms and stay mindful.",
    category: "Residential College",
    membersCount: 38,
    totalXP: 17200,
    rank: 2,
    avatar: "🏢",
    joined: false
  },
  {
    id: "grp_ksaj_runners",
    name: "Padang KSAJ & Tasik Evening Joggers",
    description: "Evening light cardio around Padang KSAJ & Tasik UPSI. Healthy body, sharp mind!",
    category: "Fitness & Wellness",
    membersCount: 26,
    totalXP: 10450,
    rank: 3,
    avatar: "🏃‍♂️",
    joined: true
  },
  {
    id: "grp_kab_military",
    name: "Aminuddin Baki (KAB) Cadets & Scholars",
    description: "Discipline, leadership, and academic excellence for KAB residents and PALAPES members.",
    category: "Residential College",
    membersCount: 29,
    totalXP: 8910,
    rank: 4,
    avatar: "🛡️",
    joined: false
  }
];

// Group Chats for Social Squads
export const INITIAL_GROUP_CHATS = {
  grp_fbk_guild: [
    { id: "msg_1", sender: "Farhan Hakim", avatar: "👨‍🎓", role: "Leader", text: "Welcome to FBK Guild! Don't forget our weekly literature review sprint tomorrow at 8 PM.", time: "10:30 AM" },
    {
      id: "msg_2",
      sender: "Aisyah Humaira",
      avatar: "🧑‍🎨",
      role: "Member",
      text: "Ready! I've uploaded the Course Outline into the chat for anyone who needs to check the assignment rubric:",
      time: "10:35 AM",
      sharedDoc: {
        id: "doc_kpd3016_outline",
        name: "KPD3016_Course_Outline_2026.pdf",
        category: "document",
        courseCode: "KPD3016",
        fileSizeFormatted: "410 KB",
        notes: "Official syllabus with Turnitin rubric and assessment breakdown."
      }
    }
  ],
  grp_kolej_ungku_omar: [
    { id: "msg_3", sender: "Siti Sarah", avatar: "👩‍🎓", role: "Leader", text: "KUO residents! Remember to log your hydration and sleep hours today. Let's aim for #1!", time: "Yesterday" }
  ],
  grp_ksaj_runners: [
    { id: "msg_4", sender: "Khairul Anuar", avatar: "🏃‍♂️", role: "Leader", text: "Evening jog today at 5:45 PM around Tasik UPSI. Light 3km pace, all fitness levels welcome!", time: "12:15 PM" },
    { id: "msg_5", sender: "Muhammad Adam", avatar: "🧑‍🔬", role: "Member", text: "Count me in! See you all near the main lake gazebo.", time: "12:20 PM" }
  ],
  grp_kab_military: [
    { id: "msg_6", sender: "Captain Azlan", avatar: "🛡️", role: "Cadet Leader", text: "Discipline equals freedom. Keep up your study habits and morning drills squad!", time: "8:00 AM" }
  ]
};

// Initial Student Digital Library Folders (Local File Explorer Hierarchy)
export const INITIAL_LIBRARY_FOLDERS = [
  { id: "fld_kpd3016", name: "KPD3016 - Pengajaran & Pembelajaran", icon: "📁", color: "indigo", parentId: "root", createdAt: "2026-10-20" },
  { id: "fld_edu3033", name: "EDU3033 - Psikologi Pendidikan", icon: "📁", color: "purple", parentId: "root", createdAt: "2026-10-21" },
  { id: "fld_assignments", name: "Assignments & Submissions", icon: "📁", color: "rose", parentId: "root", createdAt: "2026-10-22" },
  { id: "fld_past_years", name: "Past Year Exam Papers", icon: "📁", color: "amber", parentId: "root", createdAt: "2026-10-23" },
  { id: "fld_notes", name: "Lecture Notes & Summaries", icon: "📁", color: "emerald", parentId: "root", createdAt: "2026-10-24" }
];

// Initial Study Materials & Documents stored locally in Student Library
export const INITIAL_LIBRARY_FILES = [
  {
    id: "doc_kpd3016_outline",
    name: "KPD3016_Course_Outline_2026.pdf",
    folderId: "fld_kpd3016",
    category: "document",
    courseCode: "KPD3016",
    fileSize: 420000,
    fileSizeFormatted: "410 KB",
    mimeType: "application/pdf",
    textContent: "UNIVERSITI PENDIDIKAN SULTAN IDRIS\nKURSUS: KPD3016 - PENGAJARAN, TEKNOLOGI DAN PENTAKSIRAN\n\nSinopsis Kursus:\nKursus ini memberi tumpuan kepada teori pengajaran, integrasi teknologi pendidikan abad ke-21, reka bentuk instruksional, serta pentaksiran bilik darjah (PBD).\n\nKomponen Penilaian:\n1. Rancangan Pengajaran Harian (RPH) Mikro: 20%\n2. Pembangunan Bahan Bantu Mengajar Digital: 20%\n3. Laporan Pentaksiran Alternatif: 20%\n4. Peperiksaan Akhir Semester: 40%\n\nTarikh Penghantaran Tugasan Utama: Minggu ke-10 di portal MyGuru.",
    isStarred: true,
    tags: ["Course Outline", "Syllabus", "MyGuru"],
    notes: "Official syllabus downloaded from MyGuru portal for Semester 1.",
    createdAt: "2026-10-24",
    updatedAt: "2026-10-25"
  },
  {
    id: "doc_edu3033_slides",
    name: "EDU3033_Lecture_Cognitive_Development.pptx",
    folderId: "fld_edu3033",
    category: "slide",
    courseCode: "EDU3033",
    fileSize: 1850000,
    fileSizeFormatted: "1.8 MB",
    mimeType: "application/vnd.ms-powerpoint",
    textContent: "EDU3033: Educational Psychology\nTopic: Cognitive Development Theories (Piaget & Vygotsky)\n\nSlide 1: Jean Piaget's 4 Stages of Cognitive Development\n- Sensorimotor (0-2 years)\n- Preoperational (2-7 years)\n- Concrete Operational (7-11 years)\n- Formal Operational (11+ years)\n\nSlide 2: Lev Vygotsky's Sociocultural Theory\n- Zone of Proximal Development (ZPD)\n- More Knowledgeable Other (MKO)\n- Instructional Scaffolding in Classroom Contexts\n\nStudy Reminder: Important exam focus for final essay question!",
    isStarred: true,
    tags: ["Lecture Slides", "Piaget", "Vygotsky", "Exam Focus"],
    notes: "Lecture 4 slides from Dr. Norazilawati.",
    createdAt: "2026-10-25",
    updatedAt: "2026-10-26"
  },
  {
    id: "doc_titas_pastyear",
    name: "TITAS_Past_Year_Questions_2023_2025.pdf",
    folderId: "fld_past_years",
    category: "document",
    courseCode: "SKP2203",
    fileSize: 680000,
    fileSizeFormatted: "664 KB",
    mimeType: "application/pdf",
    textContent: "UNIVERSITI PENDIDIKAN SULTAN IDRIS\nKOLEKSI SOALAN PEPERIKSAAN AKHIR TAMADUN ISLAM DAN TAMADUN ASIA (TITAS)\n\nBahagian A (Aneka Pilihan): 40 Markah\nBahagian B (Esei Berstruktur): 60 Markah\n\nSoalan Contoh Esei:\n1. Huraikan pengaruh tamadun Islam dalam pembentukan masyarakat majmuk di Tanah Melayu berasaskan konsep perlembagaan Madinah.\n2. Bincangkan interaksi antara Tamadun Cina dan Tamadun Melayu dari aspek sosioekonomi dan teknologi perdagangan maritim zaman Kesultanan Melayu Melaka.",
    isStarred: false,
    tags: ["Past Year", "Exam Prep", "TITAS"],
    notes: "Compilation from Tuanku Bainun Library past paper archive.",
    createdAt: "2026-10-26",
    updatedAt: "2026-10-26"
  },
  {
    id: "doc_kps3014_notes",
    name: "KPS3014_SBE_School_Observation_Notes.md",
    folderId: "fld_notes",
    category: "note",
    courseCode: "KPS3014",
    fileSize: 85000,
    fileSizeFormatted: "83 KB",
    mimeType: "text/markdown",
    textContent: "# Pengalaman Berasaskan Sekolah (PBS/SBE) - Catatan Refleksi\n\n## Lokasi Sekolah: SMK Sultan Azlan Shah, Perak\n\n### Fokus Pemerhatian:\n1. **Iklim Bilik Darjah**: Susun atur meja berbentuk abad ke-21 (kumpulan kecil 4-5 pelajar) meningkatkan interaksi murid berbanding susunan baris tradisional.\n2. **Pengurusan Disiplin**: Guru menggunakan sistem 'token economy' untuk memberi penghargaan kepada penglibatan aktif murid tingkatan 2.\n3. **Integrasi Bahan Bantu Mengajar (BBM)**: Penggunaan Smartboard dan Quizizz menarik minat murid dalam fasa set induksi 5 minit pertama.\n\n### Cadangan Penambahbaikan Diri:\n- Perlu melatih kawalan intonasi suara dan bahasa badan semasa memberi arahan aktiviti berkumpulan.",
    isStarred: true,
    tags: ["PBS", "SBE", "Reflection", "Practicum"],
    notes: "Drafted inside UPSIConnect+ library note creator.",
    createdAt: "2026-10-27",
    updatedAt: "2026-10-27"
  },
  {
    id: "doc_gpa_calculator",
    name: "Semester_GPA_CGPA_Target_Planner.xlsx",
    folderId: "fld_assignments",
    category: "sheet",
    courseCode: "General",
    fileSize: 120000,
    fileSizeFormatted: "117 KB",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    textContent: "UPSI GPA & CGPA SEMESTER CALCULATOR\n\nCourse | Credit Hours | Target Grade | Grade Point | Quality Points\nKPD3016 | 3 | A | 4.00 | 12.00\nEDU3033 | 3 | A- | 3.67 | 11.01\nKPS3014 | 2 | A | 4.00 | 8.00\nBBI3013 | 3 | A- | 3.67 | 11.01\nSKP2203 | 2 | A | 4.00 | 8.00\n\nTotal Credit Hours: 13\nTotal Quality Points: 50.02\nProjected GPA: 3.85 (Dean's List / Anugerah Dekan)",
    isStarred: false,
    tags: ["CGPA", "GPA", "Planner", "Dean's List"],
    notes: "Targeting 3.85 GPA for this semester to retain Dean's List honor.",
    createdAt: "2026-10-27",
    updatedAt: "2026-10-28"
  },
  {
    id: "doc_campus_map",
    name: "UPSI_KSAJ_KSHAS_Shuttle_Bus_Schedule.png",
    folderId: "root",
    category: "image",
    courseCode: "General",
    fileSize: 310000,
    fileSizeFormatted: "302 KB",
    mimeType: "image/png",
    textContent: "UPSI Bas Siswa Shuttle Schedule:\nRoute A (KSAJ <-> KSHAS):\nDepartures every 20 minutes from 7:00 AM to 10:30 PM.\nPick-up points: Pintu Timur KSAJ, Kolej Ungku Omar, Bitarasiswa, Kolej Harun Aminurrashid (KHAR), Perpustakaan Tuanku Bainun.",
    isStarred: false,
    tags: ["Campus", "Bus", "KSAJ", "KSHAS", "Map"],
    notes: "Saved for quick reference during commute between campuses.",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28"
  }
];

// Initial Peer Direct Messages (DMs) between Students
export const INITIAL_DIRECT_MESSAGES = {
  // Conversation with Farhan Hakim (user_dir_1)
  "conv_user_dir_1": [
    {
      id: "dm_1",
      senderId: "user_dir_1",
      senderName: "Farhan Hakim",
      senderAvatar: "👨‍🎓",
      text: "Salam! Ada tak lecture slides EDU3033 topik Cognitive Development yang Dr. Norazilawati ajar tempoh hari?",
      time: "Yesterday 3:40 PM",
      timestamp: "2026-10-27 15:40",
      sharedDoc: null
    },
    {
      id: "dm_2",
      senderId: "self",
      senderName: "Aisyah Sofea",
      senderAvatar: "👩‍🎓",
      text: "Waalaikumussalam Farhan! Ada dalam Library saya. Ni saya kongsikan slide tu terus:",
      time: "Yesterday 3:45 PM",
      timestamp: "2026-10-27 15:45",
      sharedDoc: {
        id: "doc_edu3033_slides",
        name: "EDU3033_Lecture_Cognitive_Development.pptx",
        category: "slide",
        courseCode: "EDU3033",
        fileSizeFormatted: "1.8 MB",
        notes: "Lecture 4 slides with Piaget & Vygotsky exam focus summary."
      }
    },
    {
      id: "dm_3",
      senderId: "user_dir_1",
      senderName: "Farhan Hakim",
      senderAvatar: "👨‍🎓",
      text: "Alhamdulillah terima kasih banyak Aisyah! Terus simpan dalam Library saya untuk ulangkaji kuiz esok. 🔥",
      time: "Yesterday 3:48 PM",
      timestamp: "2026-10-27 15:48",
      sharedDoc: null
    }
  ],
  // Conversation with Siti Sarah (user_dir_2)
  "conv_user_dir_2": [
    {
      id: "dm_4",
      senderId: "user_dir_2",
      senderName: "Siti Sarah",
      senderAvatar: "👩‍🎓",
      text: "Hi Aisyah! Petang ni free tak nak study dekat Perpustakaan Tuanku Bainun? Saya ada nota PBS/SBE nak tunjuk.",
      time: "Today 10:15 AM",
      timestamp: "2026-10-28 10:15",
      sharedDoc: null
    },
    {
      id: "dm_5",
      senderId: "self",
      senderName: "Aisyah Sofea",
      senderAvatar: "👩‍🎓",
      text: "Hi Siti! Boleh sangat, lepas asar pukul 4.30 petang kita jumpa dekat aras 2 ya!",
      time: "Today 10:20 AM",
      timestamp: "2026-10-28 10:20",
      sharedDoc: null
    }
  ]
};

// Initial Live Group Study Sessions (Synchronized Study Rooms)
export const INITIAL_GROUP_STUDY_SESSIONS = [
  {
    id: "gss_fbk_sprint",
    groupId: "grp_fbk_guild",
    groupName: "FBK Linguistics & Literature Guild",
    groupAvatar: "📚",
    title: "BBI3013 Academic Writing & Literature Review Sprint",
    subject: "BBI3013 English for Academic Communication",
    goal: "Draft methodology & review 5 journal articles together",
    status: "active",
    durationMins: 25,
    totalSeconds: 25 * 60,
    secondsRemaining: 18 * 60 + 35,
    host: {
      id: "user_dir_1",
      name: "Farhan Hakim",
      avatar: "👨‍🎓",
      faculty: "FBK"
    },
    participants: [
      {
        id: "user_dir_1",
        name: "Farhan Hakim",
        avatar: "👨‍🎓",
        faculty: "FBK",
        role: "Host",
        status: "🔥 Synthesizing literature matrix",
        isUser: false,
        joinedAt: "10 mins ago"
      },
      {
        id: "user_dir_2",
        name: "Siti Sarah",
        avatar: "👩‍🏫",
        faculty: "FPM",
        role: "Member",
        status: "✍️ Writing draft introduction",
        isUser: false,
        joinedAt: "8 mins ago"
      },
      {
        id: "user_dir_3",
        name: "Nur Aina",
        avatar: "👩‍🎓",
        faculty: "FBK",
        role: "Member",
        status: "📖 Proofreading APA 7 citations",
        isUser: false,
        joinedAt: "5 mins ago"
      }
    ],
    cheers: [
      { id: "ch_1", sender: "Farhan Hakim", text: "Welcome everyone! Let's stay dialed in for 25 mins. 🔥", time: "10 mins ago" },
      { id: "ch_2", sender: "Siti Sarah", text: "Almost done with paragraph 2! Keep pushing! 💪", time: "6 mins ago" }
    ],
    startedAt: new Date(Date.now() - 7 * 60 * 1000).toISOString()
  },
  {
    id: "gss_kuo_midterm",
    groupId: "grp_kolej_ungku_omar",
    groupName: "Kolej Ungku Omar (KUO) Squad",
    groupAvatar: "🏛️",
    title: "KPD3016 Teaching Pedagogy Past-Year Marathon",
    subject: "KPD3016 Pengajaran, Teknologi & Penaksiran",
    goal: "Solve 2023/2024 final exam past years (Section B & C)",
    status: "active",
    durationMins: 30,
    totalSeconds: 30 * 60,
    secondsRemaining: 23 * 60 + 10,
    host: {
      id: "user_dir_4",
      name: "Ahmad Danish",
      avatar: "🧑‍💻",
      faculty: "FKMT"
    },
    participants: [
      {
        id: "user_dir_4",
        name: "Ahmad Danish",
        avatar: "🧑‍💻",
        faculty: "FKMT",
        role: "Host",
        status: "🎯 Dissecting formative assessment rubrics",
        isUser: false,
        joinedAt: "7 mins ago"
      },
      {
        id: "user_dir_6",
        name: "Muhammad Hafiz",
        avatar: "🏃‍♂️",
        faculty: "FSSK",
        role: "Member",
        status: "📖 Reviewing Bloom's Taxonomy slides",
        isUser: false,
        joinedAt: "4 mins ago"
      }
    ],
    cheers: [
      { id: "ch_3", sender: "Ahmad Danish", text: "Let's master Bloom's Taxonomy questions today! 🚀", time: "6 mins ago" }
    ],
    startedAt: new Date(Date.now() - 7 * 60 * 1000).toISOString()
  },
  {
    id: "gss_kab_revision",
    groupId: "grp_kab_military",
    groupName: "Aminuddin Baki (KAB) Cadets & Scholars",
    groupAvatar: "🎖️",
    title: "EDU3033 Teacher Professional Ethics Focus Room",
    subject: "EDU3033 Guru & Prospek Keguruan",
    goal: "Case study analysis on teacher code of ethics and integrity",
    status: "active",
    durationMins: 25,
    totalSeconds: 25 * 60,
    secondsRemaining: 12 * 60 + 45,
    host: {
      id: "user_dir_5",
      name: "Tan Wei Lun",
      avatar: "👨‍🔬",
      faculty: "FSM"
    },
    participants: [
      {
        id: "user_dir_5",
        name: "Tan Wei Lun",
        avatar: "👨‍🔬",
        faculty: "FSM",
        role: "Host",
        status: "⚖️ Analyzing legal case study #3",
        isUser: false,
        joinedAt: "13 mins ago"
      }
    ],
    cheers: [
      { id: "ch_4", sender: "Tan Wei Lun", text: "Discipline and focus. 12 minutes to go! 🛡️", time: "5 mins ago" }
    ],
    startedAt: new Date(Date.now() - 13 * 60 * 1000).toISOString()
  }
];

// Public Campus Forum Threads
export const INITIAL_FORUM_POSTS = [
  {
    id: "forum_1",
    authorId: "user_dir_1",
    authorName: "Farhan Hakim",
    authorAvatar: "👨‍🎓",
    authorFaculty: "FBK",
    authorTitle: "Dean's Pride",
    category: "Academic",
    title: "Tips for tackling BBI3013 English Academic Writing essays & thesis statements",
    content: "Assalam & hi everyone! For those preparing BBI3013 literature reviews, my key advice is to outline your thesis statement using the PEEL method (Point, Evidence, Explanation, Link). Also check out the Tuanku Bainun Library online database for peer-reviewed journal citations!",
    createdAt: "2 hours ago",
    likes: 18,
    isLiked: false,
    replies: [
      {
        id: "rep_1_1",
        authorName: "Siti Sarah",
        authorAvatar: "👩‍🎓",
        authorFaculty: "FPM",
        content: "Super helpful Farhan! The library portal has free access to ScienceDirect and Scopus when connected to eduroam.",
        createdAt: "1 hour ago"
      },
      {
        id: "rep_1_2",
        authorName: "Tan Wei Jie",
        authorAvatar: "👨‍🎓",
        authorFaculty: "FPE",
        content: "Thanks for this! Saving for my mid-term assignment review.",
        createdAt: "30 mins ago"
      }
    ]
  },
  {
    id: "forum_2",
    authorId: "user_dir_4",
    authorName: "Khairul Anuar",
    authorAvatar: "🏃‍♂️",
    authorFaculty: "FBK",
    authorTitle: "Tasik UPSI Explorer",
    category: "Wellness & Fitness",
    title: "Best evening jogging loops around Tasik UPSI & Padang KSAJ",
    content: "Anyone doing 5K training? Tasik UPSI has a flat 1.8km outer perimeter track that is great for interval sprints, especially between 5:30 PM - 6:45 PM. Padang KSAJ is also well-lit at night. Let's start an evening running squad!",
    createdAt: "Yesterday",
    likes: 24,
    isLiked: false,
    replies: [
      {
        id: "rep_2_1",
        authorName: "Muhammad Adam",
        authorAvatar: "🧑‍🔬",
        authorFaculty: "FSM",
        content: "Count me in! The evening breeze near the lake is really therapeutic after whole-day lab sessions.",
        createdAt: "Yesterday"
      }
    ]
  },
  {
    id: "forum_3",
    authorId: "user_dir_6",
    authorName: "Aisyah Humaira",
    authorAvatar: "🧑‍🎨",
    authorFaculty: "FMSP",
    authorTitle: "Freshman Explorer",
    category: "Campus Life",
    title: "Cozy study spots with good charging outlets and chill vibes",
    content: "If you like quiet focus spots, the 3rd floor quiet zone of Perpustakaan Tuanku Bainun and the garden benches near Panggung Budiman are top tier. Remember to bring a water bottle!",
    createdAt: "2 days ago",
    likes: 31,
    isLiked: false,
    replies: []
  }
];

// Student Blogs & Wellness Articles
export const INITIAL_BLOG_POSTS = [
  {
    id: "blog_1",
    title: "Balancing 18 Credit Hours, Societies, and 8 Hours of Sleep at Tanjung Malim",
    subtitle: "How consistent circadian rhythms and the Eisenhower Matrix helped me maintain a 3.85 GPA.",
    authorName: "Siti Sarah",
    authorAvatar: "👩‍🎓",
    authorRole: "FPM Psychology Scholar",
    date: "October 2026",
    readTime: "4 min read",
    likes: 42,
    isLiked: false,
    tags: ["Productivity", "Circadian Sleep", "Wellness"],
    content: "When I first stepped into Universiti Pendidikan Sultan Idris, the sudden shift from secondary school to university life felt overwhelming. Balancing early morning lectures at Kampus Sultan Azlan Shah (KSAS) with evening committee meetings at Bitarasiswa left me drained and running on caffeine.\n\n### The Breakthrough: Rhythm over Rush\nInstead of pulling all-nighters, I started implementing two non-negotiables:\n1. **The 11:00 PM Screen Curfew**: Turning off blue-light devices 45 minutes before sleep.\n2. **The 25-Minute Pomodoro Focus Interval**: Studying in focused sprints with lofi ambient soundscapes.\n\nYour brain consolidates memory during slow-wave deep sleep. Protecting your sleep schedule isn't laziness—it's your greatest academic superpower!"
  },
  {
    id: "blog_2",
    title: "Mental Health Check: Overcoming Mid-Semester Burnout at UPSI",
    subtitle: "A compassionate guide to recognizing signs of burnout and utilizing campus resources.",
    authorName: "Farhan Hakim",
    authorAvatar: "👨‍🎓",
    authorRole: "Peer Counseling Advocate",
    date: "October 2026",
    readTime: "5 min read",
    likes: 56,
    isLiked: false,
    tags: ["Mental Health", "Counseling", "Self-Care"],
    content: "Mid-semester brings assignment submissions, quizzes, and group project deadlines all at once. If you find yourself staring blankly at your monitor or feeling emotionally detached, you might be experiencing burnout.\n\n### Steps to Reclaim Your Peace\n- **Practice 4-7-8 Breathing**: Vagus nerve stimulation lowers cortisol levels within 90 seconds.\n- **Reach out to Unit Kaunseling UPSI**: Located at Bangunan Bitarasiswa, the registered counselors are warm, confidential, and free for all students.\n- **Hydrate Constantly**: Tanjung Malim's climate requires at least 2L of water daily to prevent brain fog."
  },
  {
    id: "blog_3",
    title: "Fueling the Scholar-Athlete: Budget Nutrition Hacks for Dorm Life",
    subtitle: "High-protein, nutritious meal ideas that cost less than RM10 around campus.",
    authorName: "Khairul Anuar",
    authorAvatar: "🏃‍♂️",
    authorRole: "Campus Fitness Club",
    date: "October 2026",
    readTime: "3 min read",
    likes: 38,
    isLiked: false,
    tags: ["Fitness", "Nutrition", "Budget"],
    content: "Staying fit and active doesn't require expensive protein shakes or cafeteria splurges. With a little planning, you can fuel your brain and workouts on a student budget!\n\n### Top Dorm Staples:\n- **Hard-boiled Eggs & Tofu**: RM0.60 per egg for high biological value protein.\n- **Rolled Oats & Bananas**: Slow-release complex carbohydrates for prolonged focus.\n- **Green Vegetables from Pasar Malam**: Fresh kangkung and bayam provide iron and magnesium for muscle recovery."
  }
];

export const LEADERBOARD_STUDENTS = [
  { rank: 1, name: "Farhan Hakim", matric: "D2021109...", faculty: "FBK", xp: 1450, level: 8, fitnessLevel: 6, badge: "👑 Campus Legend", avatar: "👨‍🎓" },
  { rank: 2, name: "Siti Sarah", matric: "D2022204...", faculty: "FPM", xp: 1280, level: 7, fitnessLevel: 8, badge: "🔥 Streak Master", avatar: "👩‍🎓" },
  { rank: 3, name: "Muhammad Adam", matric: "D2023101...", faculty: "FSM", xp: 1190, level: 6, fitnessLevel: 9, badge: "⚡ Matrix Strategist", avatar: "🧑‍🔬" },
  { rank: 4, name: "Khairul Anuar", matric: "D2022108...", faculty: "FBK", xp: 890, level: 5, fitnessLevel: 10, badge: "💧 Hydration Hero", avatar: "🏃‍♂️" },
  { rank: 5, name: "Tan Wei Jie", matric: "D2023105...", faculty: "FPE", xp: 740, level: 4, fitnessLevel: 4, badge: "📖 Study Novice", avatar: "👨‍🎓" },
  { rank: 6, name: "Aisyah Humaira", matric: "D2024103...", faculty: "FMSP", xp: 620, level: 3, fitnessLevel: 5, badge: "🌸 Zen Scholar", avatar: "🧑‍🎨" }
];

// Sample Analytics Data for New User Previews & Guest Mode
export const SAMPLE_ANALYTICS_PREVIEW = {
  history: {
    water: [2000, 2200, 2400, 1900, 2100, 2500, 2200],
    study: [150, 180, 210, 160, 240, 190, 120],
    sleep: [7.5, 8.0, 7.0, 7.5, 8.5, 8.0, 7.5],
    dates: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  tasksSummary: { doFirst: 6, schedule: 8, delegate: 3, eliminate: 2 },
  totalStudyHours: "20.8",
  avgSleep: "7.7",
  avgWater: 2185,
  streakDays: 14,
  subjectDistribution: [
    { code: "BBI3013", name: "English for Academic Communication", hours: 6.5, color: "#DC2626", percentage: 31, tasksDone: 3 },
    { code: "BBM3023", name: "Morfologi dan Sintaksis Bahasa Melayu", hours: 5.0, color: "#06B6D4", percentage: 24, tasksDone: 2 },
    { code: "KOM3013", name: "Intercultural Communication", hours: 4.5, color: "#6366F1", percentage: 22, tasksDone: 2 },
    { code: "KPS3014", name: "Human Development & Psychology", hours: 3.0, color: "#10B981", percentage: 14, tasksDone: 1 },
    { code: "UQU1012", name: "Islamic & Asian Civilizations (TITAS)", hours: 1.8, color: "#F59E0B", percentage: 9, tasksDone: 1 }
  ],
  wellnessScores: {
    focusDiscipline: 92,
    circadianSleep: 96,
    hydrationHealth: 100,
    taskExecution: 88,
    overallIndex: 94
  }
};

// Comprehensive Bilingual Wellness & Academic Questions (English & Malay)
export const WELLNESS_FAQ = [
  {
    category: "Stress & Anxiety",
    question: "How can I manage acute academic stress and assignment anxiety?",
    questionEn: "How can I manage acute academic stress and assignment anxiety?",
    questionBm: "Saya rasa sangat tertekan dengan tugasan dan assignment universiti. Apa patut saya buat?",
    answerEn: "Feeling overwhelmed is completely understandable when deadlines stack up. Try this quick 3-step reset:\n1. **4-7-8 Breathing**: Inhale through your nose for 4s, hold for 7s, exhale slowly through your mouth for 8s. This physically slows your heart rate.\n2. **Break down big tasks**: Open the *Eisenhower Matrix* and pick just 1 single 'Do First' subtask to finish today.\n3. **Step away for 10 minutes**: Drink a tall glass of cold water and stretch your neck and shoulders.\n*If you need deep confidential support, Unit Kaunseling UPSI at Bitarasiswa is free for all students!*",
    answerBm: "Rasa tertekan adalah reaksi normal apabila bebanan meningkat. Cuba langkah berikut:\n1. **Gunakan 4-7-8 Breathing**: Tarik nafas 4s, tahan 7s, hembus 8s perlahan-lahan.\n2. **Pecahkan tugasan besar**: Buka tab *Eisenhower Matrix* dan pilih hanya 1 tugasan 'Do First' untuk disiapkan hari ini.\n3. **Ambil rehat 15 minit**: Minum segelas air sejuk dan berjalan sebentar. Unit Kaunseling UPSI di Bitarasiswa sedia membantu secara percuma!",
    answer: "Use the 4-7-8 breathing exercise to calm your heart rate, break large assignments into a single 'Do First' subtask in the Eisenhower Matrix, and take a 10-minute hydration stretch break. Confidential support is also free at Unit Kaunseling UPSI (Bitarasiswa)."
  },
  {
    category: "Physical Fitness & Ranks",
    question: "How does Fitness Level work, and what are all the available Student Ranks?",
    questionEn: "How does Fitness Level work, and what are all the available Student Ranks?",
    questionBm: "Bagaimanakah Fitness Level berfungsi dan apakah semua Pangkat (Rank) pelajar yang tersedia?",
    answerEn: "Your **Fitness Level** tracks physical workouts (+50 XP), 2.5L hydration (+10 XP), sleep (+20 XP), and breathwork (+15 XP). Your official composite **Student Rank** combines **Student Level × 1.0 + Fitness Level × 1.5** across **6 unlockable tiers** (viewable in *Ranks & Social* and *Profile*):\n1. 🛡️ **Tier I (0+ pts)**: Iron Scholar Cadet\n2. 🥉 **Tier II (7+ pts)**: Bronze Academic Ranger\n3. 🥈 **Tier III (14+ pts)**: Silver Scholar-Athlete\n4. 🥇 **Tier IV (22+ pts)**: Gold Campus Vanguard\n5. 🎖️ **Tier V (32+ pts)**: Platinum Mind & Body Master\n6. 💎 **Tier VI (45+ pts)**: Diamond Suluh Budiman Luminary",
    answerBm: "Tahap **Fitness Level** menjejak senaman (+50 XP), hidrasi 2.5L (+10 XP), tidur (+20 XP), dan pernafasan (+15 XP). **Pangkat Pelajar (Rank)** anda dikira melalui **Student Level × 1.0 + Fitness Level × 1.5** merangkumi **6 tahap rasmi** (boleh disemak di *Pangkat & Sosial* serta *Profil*):\n1. 🛡️ **Tier I (0+ mata)**: Iron Scholar Cadet\n2. 🥉 **Tier II (7+ mata)**: Bronze Academic Ranger\n3. 🥈 **Tier III (14+ mata)**: Silver Scholar-Athlete\n4. 🥇 **Tier IV (22+ mata)**: Gold Campus Vanguard\n5. 🎖️ **Tier V (32+ mata)**: Platinum Mind & Body Master\n6. 💎 **Tier VI (45+ mata)**: Diamond Suluh Budiman Luminary",
    answer: "Your official Student Rank combines Student Level (×1.0) and Fitness Level (×1.5) across 6 tiers: Iron Scholar Cadet (0+), Bronze Academic Ranger (7+), Silver Scholar-Athlete (14+), Gold Campus Vanguard (22+), Platinum Mind & Body Master (32+), and Diamond Suluh Budiman Luminary (45+)."
  },
  {
    category: "Sleep & Circadian Rhythm",
    question: "How can I maintain healthy sleep hygiene during exam season?",
    questionEn: "How can I maintain healthy sleep hygiene during exam season?",
    questionBm: "Bagaimana cara mengatur jadual tidur yang sihat semasa musim peperiksaan?",
    answerEn: "Sleeping 7-8 hours per night boosts brain memory consolidation by up to 40%!\n- Cut off caffeine intake after 3:00 PM.\n- Shut down phone and laptop screens 45 minutes before bedtime to allow natural melatonin secretion.\n- Maintain a fixed bedtime and wake-up time every day, even on weekends.",
    answerBm: "Tidur 7-8 jam setiap malam meningkatkan konsolidasi memori otak sehingga 40%!\n- Hentikan kafein selepas jam 3 petang.\n- Matikan skrin telefon 45 minit sebelum tidur untuk membiarkan hormon melatonin dirembeskan secara semulajadi.\n- Tetapkan waktu tidur dan bangun yang tetap setiap hari, walaupun pada hujung minggu.",
    answer: "Sleeping 7-8 hours nightly boosts memory consolidation by up to 40%. Avoid caffeine after 3:00 PM, turn off screens 45 minutes before bed, and keep consistent sleep and wake times."
  },
  {
    category: "Time Management",
    question: "How do I prioritize urgent assignments using Checklists and the Eisenhower Matrix?",
    questionEn: "How do I prioritize urgent assignments using Checklists and the Eisenhower Matrix?",
    questionBm: "Bagaimana menggunakan Senarai Semak (Checklists) dan Matriks Eisenhower untuk mengurus kerja kursus?",
    answerEn: "Combine the **Eisenhower Matrix** and **Custom Checklists** for stress-free deadline mastery:\n1. **Q1: Do First (Urgent & Important)**: Tasks with deadlines inside 48 hours.\n2. **Q2: Schedule (Important, Not Urgent)**: Weekly revision, FYP research, and fitness workouts.\n3. **Q3 / Q4: Delegate & Eliminate**: Batch minor admin errands and block late-night doomscrolling.\n4. **☑️ Custom Checklists**: Open *Checklists & Deadlines* in the sidebar to break any assignment, group project, or exam into step-by-step checkable subtasks with live countdowns!",
    answerBm: "Gabungkan **Matriks Eisenhower** dan **Senarai Semak Tersuai (Checklists)** untuk mengurus tarikh akhir:\n1. **Q1: Do First (Segera & Penting)**: Tugasan dengan tarikh akhir dalam masa 48 jam.\n2. **Q2: Schedule (Penting, Tak Segera)**: Ulangkaji mingguan, perancangan FYP, dan senaman.\n3. **Q3 / Q4: Delegate & Eliminate**: Kumpulkan urusan pentadbiran kecil dan elakkan 'doomscrolling'.\n4. **☑️ Senarai Semak (Checklists)**: Buka *Checklists & Deadlines* di bar sisi untuk memecahkan tugasan atau persediaan peperiksaan kepada langkah-langkah kecil berjadual!",
    answer: "Use the Eisenhower Matrix to sort priorities into 4 quadrants (Do First, Schedule, Delegate, Eliminate) and use Checklists & Deadlines to break assignments and exam prep into step-by-step subtasks!"
  },
  {
    category: "Hydration & Health",
    question: "How much water should I drink in Tanjung Malim's climate?",
    questionEn: "How much water should I drink in Tanjung Malim's climate?",
    questionBm: "Berapa liter air yang saya perlu minum sehari di sekitar Tanjung Malim?",
    answerEn: "In Tanjung Malim's tropical climate, aim for **2.0 to 2.5 Liters (8-10 glasses)** of fresh water daily. Carry a reusable water bottle to lecture halls in KSAS or KSAJ. Even mild 2% dehydration triggers fatigue and headaches.",
    answerBm: "Di iklim tropika Tanjung Malim, sasarkan **2.0 hingga 2.5 Liter (8-10 gelas)** air kosong sehari. Bawa botol air ke dewan kuliah KSAS atau KSAJ. Dehidrasi ringan sebanyak 2% pun boleh menyebabkan pening kepala dan hilang tumpuan.",
    answer: "In Tanjung Malim's tropical climate, aim for 2.0 to 2.5 Liters (8-10 glasses) of water daily to prevent mental fatigue and headaches."
  },
  {
    category: "Focus & Pomodoro Minigames",
    question: "How does the Pomodoro technique and interval break minigames help beat procrastination?",
    questionEn: "How does the Pomodoro technique and interval break minigames help beat procrastination?",
    questionBm: "Bagaimanakah teknik Pomodoro dan minigames waktu rehat membantu mengatasi 'procrastination'?",
    answerEn: "The Pomodoro Technique breaks cognitive friction by setting manageable 25-minute sprints:\n- Study with curated non-copyrighted Lofi Beats, Classical, or Jazz.\n- When the timer rings, take a 5 or 10-minute break with our built-in **Wordle**, **Tetris**, or **Sudoku** minigames!\n- Playing a structured logic puzzle during breaks recharges prefrontal neurotransmitters and prevents mindless social media rabbit holes.",
    answerBm: "Teknik Pomodoro mengatasi halangan mental dengan sesi fokus 25 minit:\n- Belajar dengan alunan muzik Lofi Beats, Klasikal, atau Jazz tanpa hak cipta.\n- Apabila pemasa tamat, nikmati rehat 5 atau 10 minit bersama minigames terbina kami: **Wordle**, **Tetris**, atau **Sudoku**!\n- Permainan minda berstruktur semasa rehat menyegarkan kembali otak tanpa terperangkap dalam 'doomscrolling'.",
    answer: "The Pomodoro Technique breaks study sessions into 25-minute focus sprints followed by timed 5 or 10-minute breaks with built-in Wordle, Tetris, or Sudoku minigames to recharge your brain!"
  },
  {
    category: "Campus Emergency Support",
    question: "Where can I find healthcare and mental health counseling support at UPSI?",
    questionEn: "Where can I find healthcare and mental health counseling support at UPSI?",
    questionBm: "Di mana saya boleh dapatkan rawatan kesihatan atau kaunseling kecemasan di UPSI?",
    answerEn: "Official UPSI health and counseling resources:\n- **Unit Kaunseling UPSI**: Level 1, Bangunan Bitarasiswa (KSAJ) - Free, confidential registered counselors. Official Portal: [kaunseling.upsi.edu.my](https://kaunseling.upsi.edu.my)\n- **Pusat Kesihatan Universiti (PKU)**: Located at Kampus Sultan Abdul Jalil (KSAJ) for clinical consultations.\n- **National Crisis Line**: Talian HEAL at **15555** or Talian Kasih at **15999** (24/7 Free).",
    answerBm: "Berikut adalah perkhidmatan kesihatan dan kaunseling rasmi UPSI:\n- **Unit Kaunseling UPSI**: Aras 1, Bangunan Bitarasiswa (KSAJ) - Percuma dan sulit. Portal Rasmi: [kaunseling.upsi.edu.my](https://kaunseling.upsi.edu.my)\n- **Pusat Kesihatan Universiti (PKU)**: Terletak di Kampus Sultan Abdul Jalil (KSAJ) untuk rawatan perubatan pelajar.\n- **Talian Krisis Kebangsaan**: Talian HEAL di **15555** atau Talian Kasih di **15999** (24 Jam Percuma).",
    answer: "Visit Unit Kaunseling UPSI on Level 1 of Bangunan Bitarasiswa (https://kaunseling.upsi.edu.my), Pusat Kesihatan Universiti (PKU) at KSAJ, or call Talian HEAL 15555 (24/7 Toll-Free)."
  },
  {
    category: "Nutrition on a Budget",
    question: "What are cheap, high-protein meal options for students in Tanjung Malim?",
    questionEn: "What are cheap, high-protein meal options for students in Tanjung Malim?",
    questionBm: "Apakah tips pemakanan sihat dan murah untuk bajet pelajar universiti?",
    answerEn: "Nutritious student meals on a budget:\n- High-value proteins: Hard-boiled eggs (RM0.60 each), tempeh, tofu, fresh mackerel (ikan kembung), and legumes.\n- Budget vegetables: Kangkung, bayam, cucumber, and cabbage from local markets.\n- Avoid frequent instant noodles as high sodium leads to sluggishness and water retention.",
    answerBm: "Pemakanan bernutrisi tidak perlu mahal:\n- Sumber protein mampu milik: Telur, tempeh, tauhu, ikan kembung, dan kekacang.\n- Sayur-sayuran segar: Kangkung, bayam, timun, dan kubis.\n- Elakkan mi segera berlebihan kerana kandungan natrium tinggi yang menyebabkan keletihan lesu.",
    answer: "Affordable high-protein options include hard-boiled eggs, tempeh, tofu, fish, and fresh greens like spinach and kangkung. Avoid relying on high-sodium instant noodles!"
  },
  {
    category: "Campus Recreation",
    question: "Where are the best jogging and walking routes around UPSI?",
    questionEn: "Where are the best jogging and walking routes around UPSI?",
    questionBm: "Apakah laluan terbaik untuk joging atau brisk walking di kampus UPSI?",
    answerEn: "Top outdoor routes around campus:\n- **Tasik UPSI (KSAS)**: A scenic 1.8km perimeter track with lake reflections and evening breezes.\n- **Laluan Warisan KSAJ**: Heritage stroll taking in Suluh Budiman architecture and mature rain trees.\n- Aim for 20-30 minutes of cardio 3 times per week to trigger endorphins and boost your Fitness Level!",
    answerBm: "Laluan rekreasi popular UPSI:\n- **Tasik UPSI (KSAS)**: Trek joging nyaman sekitar tasik dengan pemandangan hijau.\n- **Laluan Warisan KSAJ**: Berjalan santai menikmati senibina bersejarah Suluh Budiman.\n- Sasarkan 20-30 minit aktiviti kardio 3 kali seminggu untuk merangsang hormon endorfin dan menaikkan Fitness Level anda!",
    answer: "Top outdoor routes include the 1.8km perimeter track around Tasik UPSI (KSAS) and the scenic Suluh Budiman Heritage Trail at KSAJ!"
  },
  {
    category: "Motivation & Mindset",
    question: "How do I rebuild study momentum when I feel completely unmotivated?",
    questionEn: "How do I rebuild study momentum when I feel completely unmotivated?",
    questionBm: "Bagaimana membina semula semangat belajar apabila hilang motivasi?",
    answerEn: "Reconnect with your primary purpose for entering university. Celebrate 'micro-wins' every day:\n- Log in for your daily UPSI Coins reward.\n- Commit to just 10 minutes of study using the 5-minute rule (momentum builds after starting).\n- Join a Campus Social Squad or talk to a study buddy. Small daily consistency beats occasional heroic bursts!",
    answerBm: "Ingat kembali matlamat asal anda melangkah ke menara gading UPSI. Raikan kejayaan-kejayaan kecil (small wins) setiap hari:\n- Tuntut ganjaran harian UPSI Coins anda.\n- Berikrar untuk mula selama 10 minit sahaja (momentum akan datang selepas bermula).\n- Sertai skuad komuniti kampus untuk saling memberi galakan. Konsistensi kecil menghasilkan pencapaian besar!",
    answer: "Celebrate small daily micro-wins, use the '5-minute rule' just to get started, and join a Campus Social Squad for friendly accountability!"
  },
  {
    category: "Exam Prep & Active Recall",
    question: "What is the most effective study method for UPSI final exams?",
    questionEn: "What is the most effective study method for UPSI final exams?",
    questionBm: "Apakah kaedah ulang kaji paling berkesan untuk peperiksaan akhir di UPSI?",
    answerEn: "Passive re-reading creates an illusion of competence. Switch to **Active Recall & Spaced Repetition**:\n1. **Close your notes** after each 25-minute Pomodoro block and write down everything you remember on a blank sheet.\n2. **Take our Post-Study Recall Quiz** right inside the Pomodoro room.\n3. **Feynman Technique**: Explain complex concepts out loud to a friend in your Social Group as if teaching a Secondary School class!",
    answerBm: "Membaca nota berulang kali secara pasif kurang berkesan. Gunakan teknik **Active Recall & Ulangan Berjarak**:\n1. **Tutup nota anda** selepas blok Pomodoro 25 minit dan lakarkan semula isi penting di atas kertas kosong.\n2. **Jawab Kuiz Ulang Kaji** di bilik Pomodoro untuk menguji kefahaman.\n3. **Teknik Feynman**: Terangkan semula topik tersebut kepada rakan dalam Skuad Sosial anda seolah-olah anda sedang mengajar di bilik darjah!",
    answer: "Use Active Recall, Spaced Repetition, and the Feynman Technique (explaining concepts aloud as if teaching a class) rather than passive re-reading."
  },
  {
    category: "Homesickness & Loneliness",
    question: "I feel lonely or homesick living away from family. How can I cope?",
    questionEn: "I feel lonely or homesick living away from family. How can I cope?",
    questionBm: "Saya rasa sunyi dan rindukan keluarga di kampung. Bagaimana cara mengatasinya?",
    answerEn: "Feeling homesick in Tanjung Malim is completely normal, especially in early semesters. Try these gentle steps:\n- **Join a Residential Squad**: Connect with peers in KHAR, KUO, KAHS, KAB, or KZ via our *Social Groups & Group Chats*.\n- **Establish a cozy routine**: Schedule regular video calls with family, and share meals with coursemates.\n- **Post in the Public Forum**: Many students feel the exact same way—introducing yourself opens warm friendships!",
    answerBm: "Rasa rindu pada keluarga ketika berada di Tanjung Malim adalah perkara biasa. Cuba langkah mesra ini:\n- **Sertai Skuad Kolej**: Berhubung dengan rakan di KHAR, KUO, KAHS, KAB, atau KZ melalui *Skuad Sosial & Sembang Kumpulan*.\n- **Bina rutin baharu**: Tetapkan masa panggilan video tetap bersama keluarga dan turun beriadah petang di Tasik UPSI.\n- **Kongsi di Forum Awam**: Ramai mahasiswa melalui perasaan yang sama—bertegur sapa membuka ruang persahabatan baharu!",
    answer: "Join your Residential College Squad, say hello in the Public Forum, and keep a warm weekly video-call routine with family."
  },
  {
    category: "Group Assignments",
    question: "How do I handle group assignment stress or uncooperative teammates?",
    questionEn: "How do I handle group assignment stress or uncooperative teammates?",
    questionBm: "Bagaimana mengurus tekanan kerja kumpulan atau ahli kumpulan yang kurang memberi kerjasama?",
    answerEn: "Clear structure prevents 90% of group project friction:\n1. **Assign clear roles Day 1**: Break the rubric into distinct parts with mini-deadlines 4 days before submission.\n2. **Communicate empathetically first**: Check in privately—sometimes a quiet teammate is struggling or confused about instructions.\n3. **Document progress**: Keep tasks visible in a shared group chat, and consult your lecturer early and respectfully if someone remains unreachable.",
    answerBm: "Struktur kerja yang jelas mengelakkan 90% konflik tugasan berkumpulan:\n1. **Agihkan skop kerja sejak Hari Pertama**: Pecahkan rubrik kepada bahagian kecil dengan tarikh akhir dalaman 4 hari lebih awal.\n2. **Komunikasi secara berhemah**: Tanya khabar secara peribadi dahulu—mungkin rakan sepasukan keliru tentang arahan tugasan.\n3. **Simpan rekod kemajuan**: Gunakan Sembang Kumpulan untuk kemas kini kerja dan rujuk pensyarah lebih awal jika perlu.",
    answer: "Assign clear rubric roles on Day 1, set internal mini-deadlines 4 days before submission, check in empathetically, and document progress clearly."
  },
  {
    category: "Student Budgeting",
    question: "How can I manage my PTPTN or scholarship allowance wisely?",
    questionEn: "How can I manage my PTPTN or scholarship allowance wisely?",
    questionBm: "Bagaimana cara mengurus wang PTPTN atau biasiswa dengan bijak sepanjang semester?",
    answerEn: "Use the **50-30-20 Student Rule** as soon as your allowance arrives:\n- **50% Essentials**: Rent/hostel fees, daily meals, printing, and course materials.\n- **30% Flexible Campus Life**: Society fees, occasional cafe study sessions, and personal care.\n- **20% Emergency Buffer**: Transfer immediately into a separate savings account for unexpected medical or travel expenses.\n*Tip: Use your UPSI matric card for student discounts on KTMB trains, books, and software!*",
    answerBm: "Amalkan **Formula Pelajar 50-30-20** sebaik sahaja wang sara hidup masuk:\n- **50% Keperluan Utama**: Sewa/kolej, makanan harian, cetakan tugasan, dan buku rujukan.\n- **30% Gaya Hidup Kampus**: Yuran persatuan, keperluan peribadi, dan aktiviti riadah.\n- **20% Tabung Kecemasan**: Asingkan terus ke akaun simpanan berbeza untuk kegunaan kecemasan.\n*Tip: Manfaatkan kad matrik UPSI untuk diskaun pelajar KTMB Komuter/ETS dan perisian akademik!*",
    answer: "Follow the 50-30-20 rule (50% Essentials, 30% Campus Life, 20% Emergency Buffer) and make use of UPSI student matric card discounts."
  },
  {
    category: "Social Hub & Forums",
    question: "How do Social Groups, Group Chats, Forums, and Blogs work in UPSIConnect+?",
    questionEn: "How do Social Groups, Group Chats, Forums, and Blogs work in UPSIConnect+?",
    questionBm: "Bagaimana ciri Skuad Sosial, Sembang Kumpulan, Forum Awam, dan Blog berfungsi?",
    answerEn: "Open **Ranks & Social** in the sidebar to explore the full online community:\n- **👤 View Profiles**: Click any student's name or avatar to inspect their Rank, Student Level, Fitness Level, and Faculty.\n- **👥 Social Groups & Chat**: Join existing squads or create your own, then open live Group Chats to motivate peers.\n- **💬 Public Forums & 📝 Blogs**: Ask academic questions, reply to threads, and publish long-form student wellness articles for bonus XP!",
    answerBm: "Buka tab **Pangkat & Sosial** di bar sisi untuk meneroka komuniti kampus:\n- **👤 Lihat Profil Rakan**: Klik nama atau avatar mana-mana pelajar untuk melihat Rank, Student Level, dan Fitness Level mereka.\n- **👥 Skuad Sosial & Sembang**: Sertai atau cipta kumpulan baharu dan berbual secara langsung dalam Sembang Kumpulan.\n- **💬 Forum Awam & 📝 Blog**: Ajukan soalan akademik, balas perbincangan, dan tulis artikel blog mahasiswa untuk meraih XP tambahan!",
    answer: "Visit Ranks & Social to inspect peer profiles, join or create Social Groups with live Group Chats, discuss in Public Forums, and publish Student Blogs."
  },
  {
    category: "Screen Fatigue & Detox",
    question: "My eyes and head hurt from staring at my laptop all day. What helps?",
    questionEn: "My eyes and head hurt from staring at my laptop all day. What helps?",
    questionBm: "Mata dan kepala saya cepat letih kerana menghadap komputer riba sepanjang hari. Apa petuanya?",
    answerEn: "Protect your vision and nervous system from digital strain:\n1. **20-20-20 Rule**: Every 20 minutes, look at something 20 feet away (like trees outside your window) for 20 seconds.\n2. **Enable Accessibility Mode**: Open *Settings → Accessibility Mode* in UPSIConnect+ to enlarge text size, adjust screen zoom, or switch on Dark / High Contrast mode.\n3. **Blink & Hydrate**: Screen focus reduces blink rate by 60%—keep water beside your laptop!",
    answerBm: "Lindungi mata dan fokus anda daripada keletihan digital:\n1. **Peraturan 20-20-20**: Setiap 20 minit, pandang objek sejauh 20 kaki (seperti kehijauan pokok di luar tingkap) selama 20 saat.\n2. **Gunakan Mod Kebolehcapaian (Accessibility)**: Buka *Tetapan → Accessibility Mode* untuk membesarkan saiz teks, melaras zum skrin, atau mengaktifkan Mod Gelap / Kontras Tinggi.\n3. **Rehatkan Leher & Hidrasi**: Regangkan bahu setiap jam dan minum air secukupnya.",
    answer: "Practice the 20-20-20 eye rule every 20 minutes, hydrate regularly, and adjust font sizes, zoom, or High Contrast in Accessibility Mode."
  },
  {
    category: "Practicum & Presentation",
    question: "How can I overcome stage fright before class presentations or Latihan Mengajar?",
    questionEn: "How can I overcome stage fright before class presentations or Latihan Mengajar?",
    questionBm: "Bagaimana mengatasi gemuruh sebelum pembentangan kelas atau Latihan Mengajar (Praktikum)?",
    answerEn: "As a future educator or leader from UPSI, remember that nervous energy is simply adrenaline preparing you to shine!\n- **Rehearse the first 90 seconds** three times aloud—once you nail your opening hook, confidence flows naturally.\n- **Physiological Sigh**: Take two quick inhales through the nose followed by one long exhale before stepping up.\n- **Focus on helping your audience understand**, rather than judging yourself. You've got the Suluh Budiman spirit!",
    answerBm: "Sebagai bakal pendidik dan pemimpin kelahiran UPSI, ingatlah bahawa rasa berdebar itu tandanya anda ambil berat!\n- **Berlatih 90 saat pertama** secara lisan sebanyak tiga kali—apabila pembukaan lancar, keyakinan akan menyusul.\n- **Teknik Nafas Tenang**: Tarik nafas perlahan sebelum melangkah ke hadapan kelas dan senyum kepada rakan atau pelajar.\n- **Fokus untuk menyampaikan ilmu**, bukan menilai kesempurnaan diri. Semangat Suluh Budiman bersama anda!",
    answer: "Rehearse your opening 90 seconds aloud three times, use calm breathing before stepping up, and focus on sharing knowledge meaningfully."
  },
  {
    category: "Accessibility & Music",
    question: "How do I use Accessibility Mode and non-copyrighted Study Music?",
    questionEn: "How do I use Accessibility Mode and non-copyrighted Study Music?",
    questionBm: "Bagaimanakah cara menggunakan Mod Kebolehcapaian (Accessibility) dan Muzik Belajar?",
    answerEn: "UPSIConnect+ is designed for comfort and inclusivity:\n- **♿ Accessibility Mode**: Visit *Settings* (or click the `♿` icon in the top bar) to customize **Font Size**, **Interface Zoom**, **High Contrast**, **Readable Dyslexia-Friendly Spacing**, and **Reduced Motion**.\n- **🎵 Royalty-Free Music**: Open *Pomodoro & Music* to play built-in non-copyrighted **Lofi**, **Smooth Jazz**, and **Classical** MP3 tracks offline or online, layered with soothing rain or cafe ambience!",
    answerBm: "UPSIConnect+ direka untuk keselesaan semua pengguna:\n- **♿ Mod Kebolehcapaian**: Buka *Tetapan* (atau klik ikon `♿` di bar atas) untuk melaras **Saiz Tulisan**, **Zum Antara Muka**, **Kontras Tinggi**, **Jarak Bacaan Mesra Disleksia**, dan **Kurangkan Animasi**.\n- **🎵 Muzik Tanpa Hak Cipta**: Buka *Pomodoro & Muzik* untuk mendengar lagu MP3 **Lofi**, **Smooth Jazz**, dan **Klasikal** terbina pada bila-bila masa!",
    answer: "Click the ♿ icon in the top bar or visit Settings to customize Font Size, Zoom, and Contrast, and open Pomodoro & Music for royalty-free Lofi, Jazz, and Classical MP3 tracks."
  },
  {
    category: "DIY Timetable & PDF",
    question: "How do I manage my class schedule and upload my official UPSI timetable PDF?",
    questionEn: "How do I manage my class schedule and upload my official UPSI timetable PDF?",
    questionBm: "Bagaimanakah cara menyusun jadual kuliah dan memuat naik PDF jadual waktu rasmi UPSI?",
    answerEn: "Open **DIY Timetable** in the sidebar to organize your weekly lectures seamlessly:\n- **📄 Official PDF Viewer**: Upload your semester timetable PDF from MyGuru/UniSIS for instant side-by-side preview offline or online.\n- **🗓️ Class Schedule Builder**: Add course codes (e.g., BBI3013, BBM3023), lecture start/end times, KSAS or KSAJ venues, lecturer names, and custom color tags.\n- **🏠 Live Dashboard Sync**: Today's classes automatically sync to your Home Dashboard so you never miss a lecture!",
    answerBm: "Buka tab **DIY Timetable** di bar sisi untuk mengurus jadual kuliah mingguan anda:\n- **📄 Pemapar PDF Rasmi**: Muat naik fail PDF jadual semester daripada MyGuru/UniSIS untuk rujukan pantas pada bila-bila masa.\n- **🗓️ Pembina Jadual Kelas**: Tambah kod kursus, masa mula/tamat, lokasi dewan kuliah di KSAS atau KSAJ, nama pensyarah, dan label warna.\n- **🏠 Sinkronisasi Papan Pemuka**: Kelas hari ini akan dipaparkan secara automatik di skrin utama anda!",
    answer: "Open DIY Timetable to upload your official semester timetable PDF and build your color-coded KSAS/KSAJ lecture schedule with automatic Dashboard sync."
  },
  {
    category: "Calendar & MyGuru",
    question: "Where can I check UPSI semester dates, exam schedules, and launch MyGuru?",
    questionEn: "Where can I check UPSI semester dates, exam schedules, and launch MyGuru?",
    questionBm: "Di mana saya boleh menyemak tarikh penting kalendar akademik UPSI, jadual peperiksaan, dan portal MyGuru?",
    answerEn: "Visit **Academic Calendar** or the Dashboard for your semester roadmap and official portals:\n- **🗓️ Key Semester Milestones**: Track lecture commencement, Mid-Semester Break (*Cuti Pertengahan Semester*), Study Week, Final Examination dates, and grade release windows.\n- **📑 Calendar PDF & Custom Dates**: Upload the official UPSI Takwim Akademik PDF and add your own test or assignment countdown dates.\n- **🎓 Official Portal Launchers**: Direct one-click shortcuts to **MyGURU** & **MyUPSIStudent** ([myguru.upsi.edu.my](https://myguru.upsi.edu.my/users/auth/login)) and **Unit Kaunseling** ([kaunseling.upsi.edu.my](https://kaunseling.upsi.edu.my))!",
    answerBm: "Kunjungi tab **Kalendar Akademik** atau Papan Pemuka untuk merancang semester dan pautan portal rasmi:\n- **🗓️ Tarikh Penting Semester**: Semak tarikh mula kuliah, Cuti Pertengahan Semester, Minggu Ulang Kaji, tempoh Peperiksaan Akhir, dan tarikh keputusan.\n- **📑 Muat Naik PDF Takwim**: Simpan PDF Takwim Akademik rasmi UPSI dan tambah tarikh ujian atau pembentangan anda sendiri.\n- **🎓 Pelancar Portal Rasmi**: Pautan pantas terus ke **MyGURU** & **MyUPSIStudent** ([myguru.upsi.edu.my](https://myguru.upsi.edu.my/users/auth/login)) serta **Unit Kaunseling** ([kaunseling.upsi.edu.my](https://kaunseling.upsi.edu.my))!",
    answer: "Use the Academic Calendar or Dashboard to track semester milestones, mid-semester breaks, final exam periods, upload the Takwim PDF, and launch MyGURU, MyUPSIStudent, and Unit Kaunseling with one click."
  },
  {
    category: "UPSI Coins & Shop",
    question: "How do I earn UPSI Coins and customize my profile in the UPSI Shop?",
    questionEn: "How do I earn UPSI Coins and customize my profile in the UPSI Shop?",
    questionBm: "Bagaimanakah cara mengumpul UPSI Coins dan menghias profil di Kedai UPSI (UPSI Shop)?",
    answerEn: "Earn **UPSI Coins (🪙)** naturally as you build healthy academic and wellness habits:\n- **🎁 7-Day Daily Check-In**: Claim escalating daily login bonuses (from 20 up to 120 Coins on Day 7!).\n- **⚡ Quests & Pomodoro**: Complete Daily, Weekly, and Monthly quests, finish Pomodoro study blocks, and ace post-study recall quizzes.\n- **🛒 Steam-Style Cosmetics**: Spend coins in **UPSI Shop** on collectible **Profile Themes** (e.g., *Suluh Budiman Gold*, *Tasik UPSI Emerald*), **Glowing Borders**, **Avatar Frames**, and **Honorary Titles**!",
    answerBm: "Kumpul **UPSI Coins (🪙)** sambil membina tabiat belajar dan gaya hidup sihat:\n- **🎁 Ganjaran Log Masuk 7 Hari**: Tuntut bonus harian berturut-turut (daripada 20 hingga 120 Coins pada Hari ke-7!).\n- **⚡ Misi & Pomodoro**: Selesaikan misi Harian, Mingguan, dan Bulanan serta sesi fokus Pomodoro.\n- **🛒 Kedai Kosmetik Profil**: Belanjakan koin di **UPSI Shop** untuk membeli **Tema Profil**, **Bingkai Avatar**, **Border Berkilau**, dan **Gelaran Kehormat**!",
    answer: "Earn UPSI Coins from Daily Login Check-Ins, Quests, and Pomodoro sprints, then visit UPSI Shop to unlock themes, borders, avatar frames, and honorary titles."
  },
  {
    category: "Quests & Achievements",
    question: "How do Daily, Weekly, and Monthly Quests and Achievement Medals work?",
    questionEn: "How do Daily, Weekly, and Monthly Quests and Achievement Medals work?",
    questionBm: "Bagaimanakah sistem Misi (Quests) Harian, Mingguan, Bulanan dan Pingat Pencapaian berfungsi?",
    answerEn: "Open **Quests & Missions** to turn your daily study and self-care goals into rewarding milestones:\n- **🎯 Automated Tracking**: Drinking water, logging sleep, completing Pomodoro blocks, finishing Eisenhower tasks, and chatting with Dr. Budi automatically advance your active quests.\n- **✨ Custom Quest Creator**: Design your own personal study or fitness challenges with custom targets.\n- **🏅 Collectible Medals**: Unlock Bronze, Silver, Gold, and Platinum badges (like *Focus Initiate*, *Hydration Champion*, and *Wellness Legend*) showcased on your public student profile!",
    answerBm: "Buka tab **Quests & Missions** untuk menukar rutin belajar dan kesihatan kepada pencapaian bermakna:\n- **🎯 Penjejakan Automatik**: Rekod air, tidur, sesi Pomodoro, tugasan Eisenhower, dan perbualan bersama Dr. Budi dikemas kini secara automatik.\n- **✨ Pencipta Misi Sendiri**: Bina cabaran belajar atau kecergasan peribadi mengikut sasaran anda.\n- **🏅 Pingat Pencapaian**: Buka kunci lencana Gangsa, Perak, Emas, dan Platinum untuk dipamerkan pada profil awam anda!",
    answer: "Quests track your study, hydration, sleep, and mindfulness actions automatically, awarding XP, UPSI Coins, and collectible Achievement Medals."
  },
  {
    category: "Mood, Gratitude & Meditation",
    question: "How can I use the Mood Tracker, Gratitude Journal, and Guided Meditation?",
    questionEn: "How can I use the Mood Tracker, Gratitude Journal, and Guided Meditation?",
    questionBm: "Bagaimana cara menggunakan Penjejak Emosi, Jurnal Kesyukuran, dan Meditasi Berpandu?",
    answerEn: "Visit **Mental & Health** for a complete daily emotional reset toolkit:\n- **😊 Daily Mood Tracker**: Log how you feel (*Happy, Calm, Stressed, Tired, Anxious*) with personal reflections to spot emotional patterns early.\n- **📝 Gratitude Journal**: Write down 1–3 daily wins or things you appreciate—clinically shown to boost optimism and resilience over 14 days.\n- **🧘 Guided Meditation & 4-7-8 Breathwork**: Choose **5-min, 10-min, or 15-min** ambient mindfulness timers or follow the visual 4-7-8 breathing pacer between study blocks.",
    answerBm: "Kunjungi tab **Mental & Health** untuk penjagaan emosi dan ketenangan minda harian:\n- **😊 Penjejak Mood Harian**: Rekod emosi anda bersama catatan ringkas untuk mengenali corak tekanan lebih awal.\n- **📝 Jurnal Kesyukuran (Gratitude)**: Catatkan perkara positif atau kejayaan kecil setiap hari bagi membina ketahanan mental.\n- **🧘 Meditasi Berpandu & Nafas 4-7-8**: Pilih sesi ketenangan **5, 10, atau 15 minit** atau ikut animasi pernafasan 4-7-8 selepas kelas.",
    answer: "Open Mental & Health to log daily moods, write positive reflections in the Gratitude Journal, and practice 5/10/15-minute Guided Meditation or 4-7-8 breathwork."
  },
  {
    category: "UPSI Campuses & Colleges",
    question: "What should I know about KSAJ vs. KSAS campuses, faculties, and residential colleges at UPSI?",
    questionEn: "What should I know about KSAJ vs. KSAS campuses, faculties, and residential colleges at UPSI?",
    questionBm: "Apakah maklumat penting tentang kampus KSAJ dan KSAS, fakulti, serta kolej kediaman di UPSI?",
    answerEn: "Universiti Pendidikan Sultan Idris spans two vibrant campuses in Tanjung Malim / Muallim:\n- **🏛️ KSAJ (Kampus Sultan Abdul Jalil Shah)**: Historic town campus housing **Perpustakaan Tuanku Bainun**, **Bangunan Suluh Budiman**, **Bitarasiswa**, **PKU**, **KUO**, and **FBK**.\n- **🏞️ KSAS (Kampus Sultan Azlan Shah, Proton City)**: Scenic modern campus featuring **Tasik UPSI**, major lecture complexes, sports facilities, and residential colleges (**KHAR, KAHS, KAB, KZ**).\n- **🚌 Smart Commute Tip**: Check your *DIY Timetable* venues the night before and board the UPSI shuttle bus 25–30 minutes early when commuting between Proton City (KSAS) and Tanjong Malim town (KSAJ)!",
    answerBm: "Universiti Pendidikan Sultan Idris merangkumi dua kampus utama di Tanjung Malim / Muallim:\n- **🏛️ KSAJ (Kampus Sultan Abdul Jalil Shah)**: Kampus warisan berhampiran pekan yang menempatkan **Perpustakaan Tuanku Bainun**, **Bangunan Suluh Budiman**, **Bitarasiswa**, **PKU**, **KUO**, dan **FBK**.\n- **🏞️ KSAS (Kampus Sultan Azlan Shah, Proton City)**: Kampus moden berlatarkan **Tasik UPSI**, kompleks akademik, dan kolej kediaman (**KHAR, KAHS, KAB, KZ**).\n- **🚌 Tip Perjalanan**: Semak lokasi kuliah dalam *DIY Timetable* lebih awal dan naiki bas ulang-alik kampus 25–30 minit sebelum kelas bermula!",
    answer: "UPSI operates across KSAJ (historic town campus with Tuanku Bainun Library, Bitarasiswa & KUO) and KSAS in Proton City (with Tasik UPSI & KHAR/KAHS/KAB/KZ colleges)."
  },
  {
    category: "Analytics, Reminders & Backup",
    question: "How can I check my weekly Wellness Index, set reminders, or back up my UPSIConnect+ data?",
    questionEn: "How can I check my weekly Wellness Index, set reminders, or back up my UPSIConnect+ data?",
    questionBm: "Bagaimana cara menyemak laporan analitik mingguan, menetapkan peringatan, atau membuat sandaran data?",
    answerEn: "Stay on top of your long-term progress with built-in analytics and safety tools:\n- **📊 Analytics & Reports**: Inspect interactive 7-day charts for Study Hours, Hydration, Circadian Sleep, Subject Distribution, and your composite **Wellness Index**.\n- **⏰ Smart Reminders**: Open *Settings* to schedule custom Hydration and Study alert intervals.\n- **💾 JSON Data Backup & Restore**: In *Settings*, export your entire profile, timetable, quests, and logs as a portable `.json` backup file anytime, or use Undo/Redo to revert recent changes!",
    answerBm: "Pantau perkembangan jangka panjang dan keselamatan data anda dengan mudah:\n- **📊 Analitik & Laporan**: Semak graf 7 hari untuk Jam Belajar, Hidrasi, Tidur, Agihan Subjek, serta skor **Indeks Kesejahteraan (Wellness Index)** anda.\n- **⏰ Peringatan Pintar**: Buka *Tetapan (Settings)* untuk mengaktifkan peringatan minum air dan sesi ulang kaji.\n- **💾 Sandaran Data JSON**: Eksport atau import keseluruhan data akaun anda dalam format `.json` di *Settings* pada bila-bila masa!",
    answer: "Check 7-day charts and your Wellness Index in Analytics & Reports, and configure smart reminders or export/import JSON data backups in Settings."
  },
  {
    category: "Student Library & Peer DMs",
    question: "How do I store documents in the Student Library and share files with coursemates via DMs and Groups?",
    questionEn: "How do I store documents in the Student Library and share files with coursemates via DMs and Groups?",
    questionBm: "Bagaimanakah cara menyimpan dokumen dalam Perpustakaan Pelajar dan berkongsi fail melalui Mesej Terus (DM) serta Kumpulan?",
    answerEn: "UPSIConnect+ provides a complete local substitute for a file explorer alongside peer messaging:\n- **📚 Student Library**: Organize PDF course outlines, lecture slides (.pptx), past year exams, spreadsheets (.xlsx), images, and markdown notes in course folders. Upload files directly or create notes in-app.\n- **💬 Peer Direct Messages (DMs)**: Chat 1-on-1 with fellow UPSI scholars under *Ranks & Social → Direct Messages*.\n- **📎 Document Sharing**: Click *Share Document* in any DM or Social Group Chat to send files from your library, preview them in-app, or save shared materials to your own library with 1 click!",
    answerBm: "UPSIConnect+ menyediakan pengganti penjelajah fail (file explorer) tempatan serta perutusan rakan sebaya:\n- **📚 Perpustakaan Pelajar**: Susun silibus PDF, slaid kuliah (.pptx), soalan tahun lepas, helaian kerja (.xlsx), imej, dan nota dalam folder kursus. Muat naik fail dari komputer atau bina nota terus dalam aplikasi.\n- **💬 Mesej Terus (DM)**: Bersembang secara peribadi dengan rakan siswa di bawah *Pangkat & Sosial → Mesej Terus*.\n- **📎 Perkongsian Dokumen**: Klik *Kongsi Dokumen* dalam mana-mana DM atau Kumpulan Sosial untuk menghantar bahan, pratonton fail, atau simpan bahan rakan ke perpustakaan sendiri!",
    answer: "Store materials and draft notes in the Student Library, and share documents directly with coursemates through Peer Direct Messages (DMs) or Social Group Chats."
  },
  {
    category: "Group Study Sessions",
    question: "How do I join or host a synchronized study session in groups with my coursemates?",
    questionEn: "How do I join or host a synchronized study session in groups with my coursemates?",
    questionBm: "Bagaimanakah cara untuk menyertai atau menganjurkan sesi belajar berkumpulan bersama rakan sekelas?",
    answerEn: "UPSIConnect+ makes collaborative studying effortless and rewarding:\n- **👥 Group Study Sessions**: Open *Pomodoro Focus Room* and toggle to *Group Study Sessions*, or navigate to *Ranks & Social → Social Groups* and click *Join Study Session* on your squad card.\n- **⚡ Live Synced Focus Timer**: Study synchronously with peers while viewing live member statuses (e.g. 'Writing Assignment', 'Past Year Revision').\n- **💬 Real-Time Encouragement & Cheers**: Send instant high-fives and focus cheers during study sprints.\n- **🏆 Collaborative Squad XP Bonus**: Completing a group study session awards +75 XP, +20 Coins, and +25 Squad XP to climb the campus leaderboard!",
    answerBm: "UPSIConnect+ memudahkan pembelajaran secara kolaboratif bersama rakan sepasukan:\n- **👥 Sesi Belajar Berkumpulan**: Buka *Bilik Fokus Pomodoro* dan tukar ke *Sesi Belajar Kumpulan*, atau pergi ke *Pangkat & Sosial → Skuad Sosial* dan klik *Sertai Sesi Belajar*.\n- **⚡ Pemasa Fokus Diselaraskan**: Belajar serentak bersama rakan sambil melihat status tumpuan rakan (cth: 'Menulis Tugasan', 'Ulangkaji Soalan Lepas').\n- **💬 Sorakan & Kata Semangat**: Hantar sorakan segera ('Keep going!', 'Stay hydrated!') semasa sesi pecutan belajar.\n- **🏆 Bonus XP Kolaboratif**: Menamatkan sesi belajar berkumpulan memberi ganjaran +75 XP, +20 Duit Syiling, dan +25 XP Skuad untuk melonjakkan kedudukan papan pendahulu!",
    answer: "Open Pomodoro ❯ Group Study Sessions or visit your Social Group to join an active synchronized study sprint, share real-time cheers, and earn +75 XP and squad leaderboard points together."
  },
  {
    category: "Cybersecurity & Account Privacy",
    question: "How does UPSIConnect+ protect my account, password, and privacy?",
    questionEn: "How does UPSIConnect+ protect my account, password, and privacy?",
    questionBm: "Bagaimanakah UPSIConnect+ melindungi akaun, kata laluan, dan privasi pelajar saya?",
    answerEn: "UPSIConnect+ implements standard minimum zero-trust cybersecurity:\n- 🔒 **Salted SHA-256 Encryption**: Your password is never stored in plain text. It is encrypted with a unique 128-bit cryptographic salt and NIST FIPS 180-4 SHA-256 hash.\n- ⏱️ **Brute-Force Rate Limiting**: The login system automatically triggers a 60-second lockout after 5 consecutive failed login attempts.\n- 🛡️ **Cross-Site Scripting (XSS) Sanitization**: All forum posts, blog articles, and reviews are actively filtered to prevent malicious scripts.\n- 🌐 **OWASP Security Headers & API Rate Limiting**: Enforces `X-Content-Type-Options: nosniff`, `SAMEORIGIN` framing defense, Content-Security-Policy, and 120 req/min API rate limiting.\n- 💤 **Session Inactivity Auto-Lock**: Configure a 15, 30, or 60-minute automatic logout in *Settings* to prevent unauthorized access on public library workstations!",
    answerBm: "UPSIConnect+ melaksanakan kawalan keselamatan siber standard:\n- 🔒 **Penyulitan SHA-256 dengan Garam (Salt)**: Kata laluan anda tidak pernah disimpan dalam bentuk teks biasa. Ia disulitkan dengan garam kriptografi 128-bit dan hash SHA-256 standard NIST.\n- ⏱️ **Perlindungan Brute-Force**: Sistem log masuk mengunci cubaan secara automatik selama 60 saat selepas 5 cubaan kata laluan yang gagal.\n- 🛡️ **Penapisan Skrip Berniat Jahat (XSS)**: Semua perkongsian forum, blog, dan ulasan ditapis bagi menghalang suntikan kod skrip berbahaya.\n- 🌐 **Pengepala Keselamatan OWASP**: Menetapkan perlindungan `X-Content-Type nosniff`, `SAMEORIGIN`, dan had 120 permintaan/minit pada pelayan API.\n- 💤 **Kunci Automatik Ketidakaktifan Sesi**: Tetapkan masa tamat sesi 15, 30, atau 60 minit di *Tetapan (Settings)* untuk melindungi akaun anda di komputer perpustakaan awam!",
    answer: "Your student account is protected by salted SHA-256 encryption, 5-attempt brute-force lockout, real-time XSS input sanitization, OWASP security headers, and customizable session inactivity timeouts in Settings."
  }
];

// Initial Login Screen Community Reviews ("LEAVE US A REVIEW") — starts empty with zero pre-existing feedback
export const INITIAL_REVIEWS = [];
