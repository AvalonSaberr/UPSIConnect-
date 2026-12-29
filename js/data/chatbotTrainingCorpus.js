/**
 * UPSIConnect+ Supervised Bilingual NLP Corpus & Multi-Turn NLG Knowledge Bank
 *
 * Covers 31 Supervised Intents across:
 * - English (en)
 * - Standard Bahasa Melayu (bm)
 * - Colloquial Campus Malay / Manglish / Shortforms (manglish)
 *
 * Includes multi-variant deep-dive responses so multi-turn follow-up queries
 * deliver fresh, non-repetitive coaching rather than static single-string lookups.
 */

export const COLLOQUIAL_NORMALIZATION_MAP = {
  // Malay / SMS / Campus shortforms
  xleh: 'tak boleh',
  takleh: 'tak boleh',
  xblh: 'tak boleh',
  blh: 'boleh',
  xde: 'tiada',
  takde: 'tiada',
  xda: 'tiada',
  mcm: 'macam',
  cmne: 'macam mana',
  cane: 'macam mana',
  camne: 'macam mana',
  mcmana: 'macam mana',
  mne: 'mana',
  katne: 'di mana',
  kt: 'di',
  kat: 'di',
  nk: 'nak',
  tido: 'tidur',
  tdo: 'tidur',
  ngantuk: 'mengantuk',
  sgt: 'sangat',
  bape: 'berapa',
  brp: 'berapa',
  bp: 'berapa',
  asg: 'assignment',
  assg: 'assignment',
  asgn: 'assignment',
  bljr: 'belajar',
  stdy: 'study',
  ulangkaji: 'ulang kaji',
  kwn: 'kawan',
  member: 'kawan ahli',
  dpt: 'dapat',
  mkn: 'makan',
  minom: 'minum',
  ayaq: 'air',
  cita: 'cerita',
  cite: 'cerita',
  citer: 'cerita',
  lg: 'lagi',
  utk: 'untuk',
  dgn: 'dengan',
  dlm: 'dalam',
  yg: 'yang',
  sy: 'saya',
  aq: 'aku',
  awk: 'awak',
  korang: 'anda',
  tq: 'terima kasih',
  thx: 'thanks',
  ty: 'thank you',
  mekasih: 'terima kasih',
  makasih: 'terima kasih',
  byk: 'banyak',
  skrg: 'sekarang',
  esok: 'besok esok',
   mlm: ' malam',
  pg: 'pagi',
  ptg: 'petang',
  lm: 'latihan mengajar praktikum',
  fyp: 'final year project projek tahun akhir',
  pointer: 'cgpa pointer',
  dekan: 'deans list dekan',
  pokai: 'habis duit pokai',
  kering: 'habis duit',
  serabut: 'tertekan serabut',
  pening: 'sakit pening kepala',
  gemuruh: 'takut gemuruh',
  nervous: 'anxious nervous',
  burnout: 'exhausted burnout',
  procrastinate: 'procrastination delay',
  mins: 'minutes',
  hr: 'hour',
  hrs: 'hours',
  lvl: 'level',
  q1: 'do first quadrant',
  q2: 'schedule quadrant'
};

export const FOLLOW_UP_TRIGGERS = [
  'tell me more', 'more tips', 'another tip', 'anything else', 'give me more',
  'elaborate', 'explain more', 'what else', 'other ways', 'second tip', 'example please',
  'cerita lagi', 'tips lain', 'ada lagi', 'terangkan lagi', 'contoh lain',
  'apa lagi', 'cara lain', 'kongsi lagi', 'lagi tips', 'huraikan'
];

export const INTENT_METADATA = [
  {
    intent: 'stress_anxiety',
    faqIndex: 0,
    labelEn: 'Stress & Anxiety',
    labelBm: 'Stres & Keresahan',
    followUpsEn: [
      "**Deep-Dive Stress Reset (Cognitive Offloading):**\n1. **Brain Dump on Paper**: Write every worrying thought onto scrap paper for 3 minutes—getting worries out of working memory lowers amygdala reactivity.\n2. **Progressive Muscle Relaxation**: Clench your shoulders for 5 seconds, then drop them completely while exhaling.\n3. **Single-Tab Rule**: Close all browser tabs except the one assignment section you are drafting right now.",
      "**Grounding Technique (5-4-3-2-1 Sensory Anchor):**\nWhen assignment panic spikes, pause and name:\n- **5** things you can see around your desk\n- **4** things you can physically touch\n- **3** ambient sounds you hear\n- **2** scents in the air\n- **1** small action you can finish in 5 minutes.\n*Remember: Progress beats perfection every single time!*"
    ],
    followUpsBm: [
      "**Strategi Tambahan Mengawal Tekanan (Cognitive Offloading):**\n1. **Luahan Atas Kertas**: Tulis semua perkara yang merunsingkan fikiran selama 3 minit supaya otak tidak membebankan memori kerja.\n2. **Relaksasi Otot Progresif**: Angkat dan tegangkan bahu selama 5 saat, kemudian lepaskan perlahan-lahan sambil menghembus nafas.\n3. **Peraturan Satu Tab**: Tutup semua tab pelayar kecuali satu bahagian tugasan yang sedang dibuat sekarang.",
      "**Teknik Grounding 5-4-3-2-1 untuk Redakan Panik:**\nApabila rasa cemas menyerang, berhenti sejenak dan kenal pasti:\n- **5** objek yang anda nampak di sekeliling\n- **4** perkara yang boleh disentuh\n- **3** bunyi yang kedengaran\n- **2** bau di persekitaran\n- **1** langkah kecil 5 minit yang boleh dimulakan sekarang."
    ]
  },
  {
    intent: 'fitness_ranks',
    faqIndex: 1,
    labelEn: 'Physical Fitness & Ranks',
    labelBm: 'Kecergasan & Pangkat',
    followUpsEn: [
      "**Rank Tier Progression Formula:**\nYour composite Rank Score combines `(Student Level × 1.0) + (Fitness Level × 1.5)`:\n- **Iron Cadet**: Score < 7\n- **Bronze Ranger**: Score 7–13.5\n- **Silver Scholar-Athlete**: Score 14–21.5\n- **Gold Campus Vanguard**: Score 22–31.5\n- **Platinum Mind & Body Master**: Score 32–44.5\n- **Diamond Suluh Budiman Luminary**: Score 45+\nNotice Fitness Level carries a **1.5× multiplier**—logging workouts and sleep accelerates your rank fastest!",
      "**Fastest Daily Fitness XP Routine:**\nCombine a 20-minute evening brisk walk (+50 Fitness XP), hitting 2,000ml hydration (+10 XP), 7.5h sleep (+20 XP), and a 4-7-8 breathwork cycle (+15 XP) for **+95 Fitness XP every single day**!"
    ],
    followUpsBm: [
      "**Formula Kiraan Pangkat (Rank Tier):**\nSkor komposit anda dikira melalui `(Student Level × 1.0) + (Fitness Level × 1.5)`:\n- **Iron Cadet**: Skor < 7\n- **Bronze Ranger**: Skor 7–13.5\n- **Silver Scholar-Athlete**: Skor 14–21.5\n- **Gold Campus Vanguard**: Skor 22–31.5\n- **Platinum Master**: Skor 32–44.5\n- **Diamond Suluh Budiman Luminary**: Skor 45+\nFitness Level mempunyai pemberat **1.5×**—jadi rekod senaman dan tidur mempercepatkan kenaikan pangkat anda!",
      "**Rutin Pantas Kumpul Fitness XP Harian:**\nGabungkan senaman petang 20 minit (+50 Fitness XP), sasaran air 2,000ml (+10 XP), tidur mencukupi (+20 XP), dan pernafasan 4-7-8 (+15 XP) untuk meraih **+95 Fitness XP sehari**!"
    ]
  },
  {
    intent: 'sleep_hygiene',
    faqIndex: 2,
    labelEn: 'Sleep & Circadian Rhythm',
    labelBm: 'Tidur & Ritma Sirkadian',
    followUpsEn: [
      "**Power Nap & Late-Study Recovery Protocol:**\n- If you slept poorly last night, take a **20-minute NASA Power Nap** between 1:30 PM and 3:00 PM (never longer than 30 mins to avoid sleep inertia).\n- Get **10 minutes of natural morning sunlight** walking to lecture—this anchors your suprachiasmatic nucleus so you fall asleep effortlessly at night!",
      "**Pre-Sleep Wind-Down Checklist (10-3-2-1-0 Rule):**\n- **10 hrs before bed**: No more caffeine/kopi.\n- **3 hrs before bed**: Finish heavy meals.\n- **2 hrs before bed**: Wrap up intense coding/assignments.\n- **1 hr before bed**: Zero phone screens—try Guided Meditation in *Mental & Health*!"
    ],
    followUpsBm: [
      "**Protokol Power Nap & Pemulihan Fokus:**\n- Jika kurang tidur semalam, ambil **Power Nap 20 minit** antara jam 1:30 tengah hari hingga 3:00 petang (elakkan lebih 30 minit supaya tidak pening).\n- Dapatkan **cahaya matahari pagi selama 10 minit** ketika berjalan ke kuliah bagi menstabilkan jam biologi badan!",
      "**Formula Tidur Berkualiti 10-3-2-1:**\n- **10 jam sebelum tidur**: Hentikan kopi/minuman berkafein.\n- **3 jam sebelum tidur**: Elakkan makan berat.\n- **2 jam sebelum tidur**: Tamatkan kerja akademik berat.\n- **1 jam sebelum tidur**: Jauhkan skrin telefon dan cuba Meditasi Berpandu dalam tab *Mental & Health*!"
    ]
  },
  {
    intent: 'time_eisenhower',
    faqIndex: 3,
    labelEn: 'Time Management',
    labelBm: 'Pengurusan Masa',
    followUpsEn: [
      "**Pro Eisenhower Workflow at UPSI:**\n1. Every Sunday night, list all upcoming tutorials, lab reports, and society duties.\n2. Keep **Do First (Q1)** capped at **max 3 tasks per day**—if everything is urgent, nothing is!\n3. Spend 60% of your weekly energy in **Schedule (Q2)** (early essay outlining & revision) so tasks never become last-minute Q1 crises.",
      "**Time-Blocking + Matrix Combo:**\nPair each **Do First** task with a specific Pomodoro estimate (e.g., *Literature Review = 3 Pomodoros*). Checking off Q1 tasks in UPSIConnect+ awards top XP bonuses!"
    ],
    followUpsBm: [
      "**Tip Pakar Matriks Eisenhower untuk Mahasiswa:**\n1. Hadkan kuadran **Do First (Q1)** kepada **maksimum 3 tugasan sehari** supaya anda tidak rasa lemas.\n2. Luangkan 60% tenaga mingguan pada kuadran **Schedule (Q2)** (merangka draf awal & ulang kaji) supaya kerja kursus tidak bertukar menjadi krisis saat akhir!",
      "**Gabungan Time-Blocking & Matriks:**\nTetapkan anggaran blok Pomodoro bagi setiap tugasan *Do First* (contohnya: *Rangka Esei = 2 sesi Pomodoro*). Menyelesaikan tugasan Q1 memberi ganjaran XP tertinggi!"
    ]
  },
  {
    intent: 'hydration',
    faqIndex: 4,
    labelEn: 'Hydration & Health',
    labelBm: 'Hidrasi & Kesihatan',
    followUpsEn: [
      "**Effortless Campus Hydration Habit:**\n- Drink **250ml immediately upon waking** (your body loses ~400ml moisture overnight).\n- Keep a 1-liter bottle on your desk: finish 1 bottle before Zohor/lunch, and 1 bottle before dinner!\n- Add a slice of lemon or cucumber if plain water feels boring.",
      "**Signs You Need Water Right Now:**\nAfternoon yawning, dry lips, sudden difficulty reading journal PDFs, or dull temple tension in Tanjung Malim's afternoon heat are classic hydration cues—log a 250ml cup in your Dashboard!"
    ],
    followUpsBm: [
      "**Tabiat Mudah Capai Sasaran 2.0L Air:**\n- Minum **segelas air (250ml) sebaik bangun pagi** untuk menggantikan cecair badan yang hilang ketika tidur.\n- Gunakan botol 1 liter: habiskan 1 botol sebelum tengah hari, dan 1 botol lagi sebelum makan malam!",
      "**Tanda Badan Anda Kekurangan Air:**\nKerap menguap waktu petang, bibir kering, atau sukar fokus membaca jurnal akademik dalam cuaca panas Tanjung Malim selalunya berpunca daripada dehidrasi ringan—rekod 250ml air di Dashboard sekarang!"
    ]
  },
  {
    intent: 'pomodoro_minigames',
    faqIndex: 5,
    labelEn: 'Focus & Pomodoro Minigames',
    labelBm: 'Fokus & Minigames Pomodoro',
    followUpsEn: [
      "**Which Break Minigame Fits Your Study Subject?**\n- **Wordle**: Great warm-up when studying analytical or math courses to gently switch lexical gears.\n- **Tetris**: Visuospatial flow state proven in psychology studies to reduce intrusive stress thoughts.\n- **Sudoku**: Sharpens deductive focus before tackling programming or structured essays!",
      "**Customizing Focus Intervals:**\nFeeling high resistance? Start with a single 25-minute sprint layered with Rain + Lofi audio. After 4 sprints, take a full 15-minute restorative walk away from your desk!"
    ],
    followUpsBm: [
      "**Pilihan Minigame Mengikut Jenis Ulang Kaji:**\n- **Wordle**: Sesuai untuk menyegarkan perbendaharaan kata secara santai.\n- **Tetris**: Permainan visual-ruang yang terbukti membantu meredakan ketegangan fikiran.\n- **Sudoku**: Mengasah ketajaman logik sebelum menyambung subjek pengiraan atau penulisan!",
      "**Tip Konsistensi Pomodoro:**\nJika rasa berat nak mula, pasang audio Hujan + Lofi di bilik *Pomodoro & Music* dan fokus untuk 1 sesi 25 minit dahulu. Selepas selesai, jawab Kuiz Active Recall untuk XP tambahan!"
    ]
  },
  {
    intent: 'campus_emergency',
    faqIndex: 6,
    labelEn: 'Campus Emergency Support',
    labelBm: 'Sokongan Kecemasan Kampus',
    followUpsEn: [
      "**What to Expect When Visiting Unit Kaunseling UPSI:**\n- **100% Free & Strictly Confidential**: Nothing is shared with lecturers or academic transcripts.\n- You don't need to wait for a severe crisis—students visit for academic burnout, family stress, relationship worries, or career clarity.\n- Walk in at **Aras 1, Bangunan Bitarasiswa (KSAJ)** during office hours or reach out via national 24/7 lines (**15555** / **15999**) anytime at night.",
      "**Medical & Campus Security Reminder:**\nKeep your matric card and IC handy when visiting **Pusat Kesihatan Universiti (PKU)** at KSAJ, and save UPSI Bahagian Keselamatan's campus patrol contact if commuting late."
    ],
    followUpsBm: [
      "**Apa Perlu Tahu Tentang Unit Kaunseling UPSI:**\n- **100% Percuma & Sulit**: Segala perbincangan bersama kaunselor berdaftar tidak menjejaskan rekod akademik anda.\n- Anda boleh hadir walaupun hanya untuk berbincang tentang keletihan belajar, masalah penyesuaian diri, atau tekanan keluarga di **Aras 1, Bangunan Bitarasiswa (KSAJ)**.",
      "**Peringatan Rawatan Kesihatan & Kecemasan:**\nBawa kad matrik semasa mendapatkan rawatan di **Pusat Kesihatan Universiti (PKU) KSAJ**, dan hubungi **Talian HEAL 15555** atau **Talian Kasih 15999** jika memerlukan bantuan selepas waktu pejabat."
    ]
  },
  {
    intent: 'nutrition_budget',
    faqIndex: 7,
    labelEn: 'Nutrition on a Budget',
    labelBm: 'Pemakanan Bajet Pelajar',
    followUpsEn: [
      "**3-Minute Brain-Fuel Dorm Snacks Under RM3:**\n- **Peanut Butter + Banana on Wholemeal Bread**: Steady glucose + potassium for 3-hour morning lectures.\n- **Overnight Rolled Oats + Soy Milk**: Zero cooking needed, rich in beta-glucan fiber.\n- **Roasted Chickpeas / Kacang Kuda**: Crunchy study snack without oily finger residue or sugar crashes!",
      "**Beat the Post-Lunch Lecture Food Coma:**\nHeavy white rice + sweet *teh ais* spikes insulin and triggers 2:00 PM drowsiness. Try *suku-suku-separuh* (quarter rice, quarter fish/chicken/tempeh, half greens) with *air kosong*!"
    ],
    followUpsBm: [
      "**Idea Snek Minda Pantas di Kolej (Bawah RM3):**\n- **Roti Mil Penuh + Mentega Kacang & Pisang**: Tenaga berpanjangan untuk kuliah pagi.\n- **Rolled Oats Rendam Susu Soya**: Mudah disediakan tanpa dapur, tinggi serat.\n- **Telur Rebus / Kacang Kuda**: Sumber protein mudah untuk kekal kenyang lebih lama!",
      "**Elak Mengantuk Selepas Makan Tengah Hari:**\nNasi berlebihan bersama minuman manis menyebabkan paras gula naik mendadak lalu menjunam pada jam 2 petang. Amalkan konsep **Suku-Suku-Separuh** bersama air kosong!"
    ]
  },
  {
    intent: 'campus_recreation',
    faqIndex: 8,
    labelEn: 'Campus Recreation',
    labelBm: 'Rekreasi & Riadah Kampus',
    followUpsEn: [
      "**Group & Indoor Sports Options at UPSI:**\nWhen it rains in Tanjung Malim (which happens often in the evening!), swap outdoor jogging for:\n- **Badminton or Futsal** with coursemates at Pusat Sukan UPSI\n- **15-minute Dorm Bodyweight Circuit** (squats, wall push-ups, planks, stretching) right in your room—still counts toward your Fitness XP!",
      "**Best Time & Safety for Campus Runs:**\n5:30 PM – 6:45 PM offers cooler breezes and golden sunset views around **Tasik UPSI (KSAS)** and **Padang KSAJ**. Hydrate with 300ml water 20 minutes before heading out!"
    ],
    followUpsBm: [
      "**Alternatif Senaman Ketika Hujan Petang di Tanjung Malim:**\nJika cuaca hujan, anda masih boleh kekal aktif dengan:\n- **Badminton atau Ping Pong** bersama rakan di kemudahan sukan kampus\n- **Senaman Ringkas 15 Minit di Bilik Kolej** (regangan, squat, jumping jacks) dan rekodkan dalam penjejak kecergasan untuk Fitness XP!",
      "**Waktu Terbaik Beriadah di Kampus:**\nSekitar **5:30 petang – 6:45 petang** di **Tasik UPSI (KSAS)** atau **Padang KSAJ** memberikan udara segar yang membantu menurunkan hormon kortisol selepas seharian belajar."
    ]
  },
  {
    intent: 'motivation',
    faqIndex: 9,
    labelEn: 'Motivation & Mindset',
    labelBm: 'Motivasi & Semangat',
    followUpsEn: [
      "**Action Precedes Motivation (The Zeigarnik Effect):**\nNeuroscience shows motivation rarely strikes *before* you start—it ignites *after* 4 minutes of action! Tell yourself: *'I only have to open the document and write 2 ugly sentences.'* Once the file is open, your brain naturally wants to complete the loop.",
      "**Avoid the All-or-Nothing Trap:**\nIf you missed your morning study plan, your day is **not** ruined! A single 20-minute evening review still keeps your neural pathways and UPSIConnect+ streak alive. Be kind to yourself, future educator!"
    ],
    followUpsBm: [
      "**Tindakan Mencetuskan Motivasi (Kesan Zeigarnik):**\nKajian psikologi membuktikan semangat jarang datang sebelum bermula—ia muncul *selepas* 4 minit kita bertindak! Katakan pada diri: *'Aku cuma perlu buka fail tugasan dan tulis 2 ayat sahaja.'* Selepas bermula, momentum akan mengalir sendiri.",
      "**Elakkan Perangkap 'Semua atau Tiada':**\nJika terlepas jadual belajar pagi, hari anda belum berakhir! Ulang kaji ringkas 20 minit pada waktu malam tetap bermakna dan mengekalkan streak anda. Teruskan melangkah dengan tenang!"
    ]
  },
  {
    intent: 'exam_recall',
    faqIndex: 10,
    labelEn: 'Exam Prep & Active Recall',
    labelBm: 'Persediaan Peperiksaan & Active Recall',
    followUpsEn: [
      "**Spaced Repetition 1-3-7-14 Schedule for Finals:**\nReview new lecture slides **1 day** after class, **3 days** later, **7 days** later, and **14 days** later using self-quizzing questions instead of highlighting. Highlighting feels productive, while self-testing actually builds long-term retrieval strength!",
      "**Past-Year Paper Strategy:**\nSimulate real UPSI exam timing (no notes, phone in bag) for 45 minutes, then grade yourself in red pen—every mistake you catch in practice is a mark saved in the exam hall!"
    ],
    followUpsBm: [
      "**Jadual Ulangan Berjarak 1-3-7-14:**\nUji semula ingatan anda **1 hari** selepas kuliah, diikuti hari ke-**3**, ke-**7**, dan ke-**14** menggunakan soalan kuiz kendiri. Menguji diri sendiri jauh lebih berkesan berbanding sekadar menggaris buku dengan pen warna!",
      "**Strategi Soalan Tahun-Tahun Lepas:**\nJawab soalan tahun lepas mengikut masa sebenar tanpa melihat nota, kemudian semak jawapan—setiap kesilapan yang ditemui semasa latihan adalah markah yang berjaya diselamatkan di dewan peperiksaan!"
    ]
  },
  {
    intent: 'homesickness',
    faqIndex: 11,
    labelEn: 'Homesickness & Loneliness',
    labelBm: 'Rindu Keluarga & Kesunyian',
    followUpsEn: [
      "**Micro-Connection Challenge Today:**\nYou don't need 20 loud friends to feel belonging—just **1 or 2 warm study buddies** make university feel like a second home. Try asking one person sitting beside you in tutorial: *'Hey, how are you finding this assignment so far?'*",
      "**Make Your Dorm Corner Comforting:**\nPut up a small family photo, brew your favorite warm drink from home, and join a society or co-curriculum activity aligned with your hobbies so Tanjung Malim starts holding happy memories of your own."
    ],
    followUpsBm: [
      "**Langkah Kecil Membina Kawan Baharu:**\nAnda tidak perlukan ramai kenalan serentak—cukup **1 atau 2 rakan belajar yang serasi** untuk menceriakan suasana kampus. Cuba tegur rakan sebelah di kelas tutorial: *'Awak dah mula tengok tugasan subjek ni?'*",
      "**Cipta Suasana Selesa di Bilik Kolej:**\nHiaskan meja belajar dengan kemas, sediakan minuman kegemaran dari rumah, dan sertai persatuan fakulti atau kolej supaya Tanjung Malim mula dipenuhi kenangan manis anda sendiri."
    ]
  },
  {
    intent: 'group_work',
    faqIndex: 12,
    labelEn: 'Group Assignments',
    labelBm: 'Kerja Kumpulan',
    followUpsEn: [
      "**Polite Copy-Paste Check-In Message for Quiet Teammates:**\nTry sending this non-confrontational message: *'Hi [Name]! Hope your week is going okay. We're compiling everyone's draft sections by Thursday 8 PM so we have time to proofread together—let us know if you need clarity on Part B!'*",
      "**Protect Your Grade Without Burnout:**\nUse a shared cloud document (Google Docs) with version history enabled from Day 1—contributions are automatically timestamped, making peer evaluation fair and stress-free."
    ],
    followUpsBm: [
      "**Contoh Ayat Berhemah untuk Tegur Ahli Kumpulan:**\nCuba hantar mesej mesra ini: *'Hai [Nama], harap urusan minggu ni dipermudahkan! Kita sasarkan kumpul semua bahagian draf sebelum Khamis 8 malam supaya sempat semak sama-sama. Beritahu ya kalau ada bahagian yang kurang jelas!'*",
      "**Lindungi Markah Secara Profesional:**\nGunakan dokumen kongsi dalam talian (seperti Google Docs) sejak awal supaya sejarah suntingan setiap ahli direkod secara automatik dan telus."
    ]
  },
  {
    intent: 'student_finance',
    faqIndex: 13,
    labelEn: 'Student Budgeting',
    labelBm: 'Kewangan & Bajet Pelajar',
    followUpsEn: [
      "**Zero-Spend Days & Campus Perks:**\n- Challenge yourself to **2 'No-Spend' days per week** (eating pre-bought groceries/oats/eggs and refilling campus water stations).\n- Access free Microsoft 365, Canva Education, and academic journals using your official `@siswa.upsi.edu.my` email!",
      "**Weekly Envelope Method:**\nDivide your remaining monthly food & daily budget by 4.3 weeks every Monday—tracking a weekly RM limit is 5× easier than guessing whether a lump sum will last all semester."
    ],
    followUpsBm: [
      "**Manfaatkan Kelebihan E-mel Siswa & Hari Tanpa Belanja:**\n- Gunakan e-mel rasmi `@siswa.upsi.edu.my` untuk akses percuma perisian akademik, perpustakaan digital, dan diskaun pelajar.\n- Cuba amalkan **2 hari 'Jimat Penuh' seminggu** dengan membawa botol air sendiri dan makanan ringkas dari bilik.",
      "**Teknik Bajet Mingguan:**\nBahagikan baki wang belanja bulanan kepada **4 minggu** setiap hari Isnin—mengawal had belanja mingguan jauh lebih mudah daripada menunggu hujung semester!"
    ]
  },
  {
    intent: 'social_hub',
    faqIndex: 14,
    labelEn: 'Social Hub & Forums',
    labelBm: 'Skuad Sosial & Forum',
    followUpsEn: [
      "**Earn Community XP in Ranks & Social:**\nPosting helpful study tips in the **Public Forum**, cheering on peers in **Squad Group Chats**, or writing a reflective **Student Blog** progresses your *Social* quests (`wq_social_network` & `mq_community_pillar`) for huge XP & UPSI Coin rewards!",
      "**Cross-Device Online Sync:**\nWhen running UPSIConnect+ with the backend API (`Start-Online.bat`), your public profile showcase, forum threads, and group chat messages sync live across connected students!"
    ],
    followUpsBm: [
      "**Kumpul XP Komuniti dalam Pangkat & Sosial:**\nBerkongsi nota ringkas di **Forum Awam**, memberi kata semangat dalam **Sembang Skuad**, atau menulis **Blog Mahasiswa** melengkapkan misi mingguan dan bulanan untuk ganjaran XP serta UPSI Coins!",
      "**Sinkronisasi Komuniti Secara Langsung:**\nApabila dijalankan bersama pelayan dalam talian (`Start-Online.bat`), profil awam, perbincangan forum, dan mesej kumpulan dikongsi secara langsung bersama rakan kampus!"
    ]
  },
  {
    intent: 'screen_fatigue',
    faqIndex: 15,
    labelEn: 'Screen Fatigue & Detox',
    labelBm: 'Keletihan Skrin & Mata',
    followUpsEn: [
      "**Ergonomics Check for Laptop Study:**\n- Raise your laptop screen to eye level (stack 2 thick textbooks underneath!) so your neck isn't bent 45° downward.\n- Match your screen brightness to the room lighting—never stare at a 100% bright monitor in a pitch-dark dorm room.",
      "**Offline Paper Sprint:**\nSwitch 1 study block per day to **analog mode**: print or sketch a mind-map on A4 paper away from Wi-Fi—your eyes rest while conceptual retention deepens!"
    ],
    followUpsBm: [
      "**Postur Ergonomik Semasa Guna Laptop:**\n- Tinggikan skrin komputer riba separas mata (boleh lapik dengan buku tebal) supaya tulang leher tidak membongkok terlalu lama.\n- Laraskan kecerahan skrin mengikut cahaya bilik dan aktifkan Mod Gelap (Dark Mode) pada waktu malam.",
      "**Sesi Belajar Tanpa Skrin:**\nTukar sekurang-kurangnya 1 blok ulang kaji sehari kepada lakaran peta minda di atas kertas A4—mata lebih segar dan ingatan visual lebih kuat!"
    ]
  },
  {
    intent: 'presentation_practicum',
    faqIndex: 16,
    labelEn: 'Practicum & Presentation',
    labelBm: 'Pembentangan & Praktikum',
    followUpsEn: [
      "**Microteaching & Latihan Mengajar Pro Tips:**\n1. **Set Induction Hook (First 3 Mins)**: Start your lesson with a relatable question, prop, or short story rather than reading slide titles.\n2. **Anchor 3 Friendly Faces**: Scan left, center, and right of the classroom slowly—this makes every student and supervisor feel engaged.\n3. **Pause Instead of Saying 'Umm'**: A calm 2-second pause makes you sound confident and authoritative!",
      "**Lesson Plan Backup Habit:**\nAlways save an offline PDF + USB copy of your slides in case classroom Wi-Fi or projectors act up during observation—knowing you have Plan B eliminates 50% of presentation anxiety!"
    ],
    followUpsBm: [
      "**Tip Cemerlang Mikro-Pengajaran & Latihan Mengajar:**\n1. **Set Induksi Menarik (3 Minit Pertama)**: Mulakan kelas dengan soalan mencetuskan pemikiran atau alat bantu mengajar ringkas.\n2. **Pandangan Mata 3 Penjuru**: Edarkan pandangan ke kiri, tengah, dan kanan bilik darjah secara tenang.\n3. **Berhenti Sejenak Ganti 'Emm'**: Jeda 2 saat sambil tersenyum menampakkan anda lebih matang dan berkeyakinan!",
      "**Pelan Sandaran Teknikal:**\nSentiasa simpan slaid pembentangan dalam bentuk PDF luar talian dan pemacu USB supaya anda kekal tenang walaupun internet dewan kuliah perlahan!"
    ]
  },
  {
    intent: 'accessibility_music',
    faqIndex: 17,
    labelEn: 'Accessibility & Music',
    labelBm: 'Kebolehcapaian & Muzik',
    followUpsEn: [
      "**Layering Ambient Soundscapes with Music:**\nIn **Pomodoro & Music**, you can combine instrumental tracks (*Clair de Lune*, *Sunny Bossa Nova*, or *Dreamlight Lofi*) with procedural **Rain**, **Alpha 10Hz Focus Waves**, **White Noise**, or **Campus Cafe** ambience to mask noisy hostel corridors!",
      "**Full Accessibility Customization:**\nToggle **Readable Font Spacing** and **Large Tap Targets** in the `♿` menu whenever your eyes feel tired during late-night thesis proofreading."
    ],
    followUpsBm: [
      "**Gabungan Muzik & Bunyi Ambien Fokus:**\nDalam tab **Pomodoro & Music**, anda boleh menggabungkan lagu **Lofi, Jazz, atau Klasikal** bersama bunyi latar **Hujan**, **Gelombang Alpha 10Hz**, atau **Kafe Kampus** untuk menutup bunyi bising di kolej!",
      "**Tetapan Mesra Bacaan:**\nAktifkan **Jarak Tulisan Mudah Baca** dan **Sasaran Butang Besar** melalui menu `♿` di penjuru atas apabila mata terasa letih."
    ]
  },
  {
    intent: 'timetable_schedule',
    faqIndex: 18,
    labelEn: 'DIY Timetable & PDF',
    labelBm: 'Jadual Kuliah & PDF',
    followUpsEn: [
      "**Color-Coding Your UPSI Timetable:**\nAssign distinct colors by course type—for example, **Crimson** for core faculty courses, **Cyan** for language electives, and **Amber** for university courses (like *UQU1012 TITAS*)—so you can spot heavy days in one glance!",
      "**Commute Buffer Reminder:**\nIf you have back-to-back classes switching between **KSAJ** and **KSAS**, add a quick venue note in your DIY Timetable slot so you remember to catch the earlier shuttle!"
    ],
    followUpsBm: [
      "**Tip Kod Warna Jadual Waktu:**\nGunakan warna berbeza mengikut kategori subjek—contohnya **Merah** untuk subjek teras fakulti, **Biru** untuk elektif, dan **Kuning** untuk kursus universiti—supaya jadual padat mudah dikenal pasti!",
      "**Peringatan Pertukaran Kampus:**\nJika anda mempunyai kelas berturutan antara **KSAJ** dan **KSAS**, catatkan lokasi bangunan dengan jelas dalam slot *DIY Timetable* untuk merancang masa perjalanan bas!"
    ]
  },
  {
    intent: 'calendar_myguru',
    faqIndex: 19,
    labelEn: 'Calendar & MyGuru',
    labelBm: 'Kalendar Akademik & MyGuru',
    followUpsEn: [
      "**Reverse-Planning Your Semester:**\nCheck the Final Exam window in **Academic Calendar**, then work backward 3 weeks to add custom *'Start Final Revision'* milestones and assignment submission checkpoints!",
      "**Daily MyGuru Check Habit:**\nUse the **MyGuru Quick Launcher** (https://myguru.upsi.edu.my/users/auth/login) once each morning to check lecturer announcements, tutorial group sign-ups, and newly uploaded lecture slides."
    ],
    followUpsBm: [
      "**Teknik Perancangan Terbalik Semester:**\nSemak tarikh Minggu Peperiksaan Akhir dalam **Kalendar Akademik**, kemudian undur 3 minggu lebih awal untuk menetapkan tarikh sasaran siap semua kerja kursus!",
      "**Rutin Semakan Harian MyGuru:**\nGunakan butang **Pelancar Pantas MyGuru** (https://myguru.upsi.edu.my/users/auth/login) setiap pagi bagi memastikan anda tidak terlepas pengumuman pensyarah atau muat naik nota kuliah terkini."
    ]
  },
  {
    intent: 'coins_shop',
    faqIndex: 20,
    labelEn: 'UPSI Coins & Shop',
    labelBm: 'UPSI Coins & Kedai',
    followUpsEn: [
      "**Fastest Legitimate Ways to Stack UPSI Coins:**\n1. **7-Day Login Streak**: Logging in 7 consecutive days nets **400 Coins total** across the week!\n2. **Monthly Quests**: Completing high-tier monthly quests awards **80–200 Coins** plus exclusive free cosmetics like *Diamond Prismatic Frame* or *Dean's Pride* title!\n3. **Equip Anytime**: Visit **UPSI Shop → Inventory** or **Profile** to mix-and-match owned themes, borders, frames, and titles.",
      "**Recommended Starter Cosmetics:**\nCheck out *Zen Leaf Ring* (40 Coins), *Golden Prestige Edge* (50 Coins), or *Emerald Forest & Tasik UPSI* theme (70 Coins) for an instant profile glow-up!"
    ],
    followUpsBm: [
      "**Cara Paling Cepat Mengumpul UPSI Coins:**\n1. **Streak Log Masuk 7 Hari**: Tuntut ganjaran setiap hari sehingga Hari ke-7 untuk mengumpul keseluruhan **400 Coins seminggu**!\n2. **Misi Bulanan**: Menyelesaikan misi bulanan memberikan **80–200 Coins** serta ganjaran kosmetik eksklusif percuma!\n3. **Tukar Gaya Bila-bila Masa**: Semua item yang dibeli kekal dalam inventori anda untuk dipasang di **UPSI Shop** atau **Profil**.",
      "**Cadangan Kosmetik Permulaan:**\nCuba *Zen Leaf Ring* (40 Coins), *Golden Prestige Edge* (50 Coins), atau tema *Emerald Forest & Tasik UPSI* (70 Coins) untuk menyerlahkan profil anda!"
    ]
  },
  {
    intent: 'quests_achievements',
    faqIndex: 21,
    labelEn: 'Quests & Achievements',
    labelBm: 'Misi & Pencapaian',
    followUpsEn: [
      "**Don't Forget to Claim Completed Quests!**\nOnce a quest progress bar reaches 100%, open **Quests & Missions** and tap **Claim Reward** to collect your XP, Fitness XP, UPSI Coins, and bonus cosmetic trophies!",
      "**Build Custom Personal Quests:**\nWorking on your FYP thesis or memorizing 30 vocabulary terms? Use the **Custom Quest Creator** inside *Quests & Missions* to turn your exact course goal into an XP-awarding mission!"
    ],
    followUpsBm: [
      "**Jangan Lupa Tuntut Ganjaran Misi Siap!**\nApabila bar kemajuan misi mencapai 100%, buka tab **Quests & Missions** dan klik **Claim** untuk menerima XP, Fitness XP, serta UPSI Coins anda!",
      "**Cipta Misi Peribadi Anda Sendiri:**\nSedang menyiapkan tesis FYP atau menghafal topik tertentu? Gunakan **Custom Quest Creator** dalam *Quests & Missions* untuk membina sasaran belajar peribadi!"
    ]
  },
  {
    intent: 'mindfulness_journal',
    faqIndex: 22,
    labelEn: 'Mood, Gratitude & Meditation',
    labelBm: 'Mood, Kesyukuran & Meditasi',
    followUpsEn: [
      "**The 2-Minute Nightly Gratitude Prompt:**\nStuck on what to write in your **Gratitude Journal**? Answer just one of these:\n- *One small thing I understood better today was...*\n- *One person or moment that made today lighter was...*\n- *One way I took care of my health today was...*",
      "**Pairing Breathwork with Mood Tracking:**\nWhenever you log an *Anxious* or *Tired* mood in **Mental & Health**, follow it immediately with 3 cycles of **4-7-8 Breathing**—you'll feel your heart rate settle in under 90 seconds!"
    ],
    followUpsBm: [
      "**Idea Mudah Menulis Jurnal Kesyukuran (2 Minit):**\nJika buntu nak menulis apa dalam **Gratitude Journal**, lengkapkan salah satu ayat ini:\n- *Satu perkara kecil yang saya berjaya selesaikan hari ini ialah...*\n- *Seorang insan atau detik yang menceriakan hari saya ialah...*\n- *Satu usaha menjaga kesihatan diri hari ini ialah...*",
      "**Gabungan Rekod Mood & Pernafasan 4-7-8:**\nSetiap kali anda merekodkan emosi *Lelah* atau *Bimbang* dalam **Mental & Health**, ikuti dengan 3 kitaran **Nafas 4-7-8** untuk menenangkan sistem saraf serta-merta!"
    ]
  },
  {
    intent: 'campus_faculties_colleges',
    faqIndex: 23,
    labelEn: 'UPSI Campuses & Colleges',
    labelBm: 'Kampus, Fakulti & Kolej UPSI',
    followUpsEn: [
      "**UPSI's 10 Academic Faculties at a Glance:**\nUPSIConnect+ supports students across **FKMT** (Computing & Meta-Technology), **FBK** (Languages & Communication), **FPM** (Human Development), **FSM** (Science & Math), **FSKIK** (Arts & Creative Industry), **FMSP** (Music & Performing Arts), **FPE** (Management & Economics), **FSK** (Human Sciences), **FSSK** (Sports Science), and **FTV** (Technical & Vocational)!",
      "**Top Quiet Study Spots Across KSAJ & KSAS:**\n- **Perpustakaan Tuanku Bainun (KSAJ)**: Silent zones, journal databases & cool AC.\n- **Bitarasiswa & Gazebo Gardens**: Great for group brainstorming.\n- **Residential College Study Rooms (KHAR, KUO, KAHS, KAB, KZ)**: Convenient for late-evening revision close to your dorm!"
    ],
    followUpsBm: [
      "**10 Fakulti Utama di UPSI:**\nUPSIConnect+ menyokong warga pelajar daripada **FKMT**, **FBK**, **FPM**, **FSM**, **FSKIK**, **FMSP**, **FPE**, **FSK**, **FSSK**, dan **FTV**—anda boleh mengemas kini fakulti serta program pengajian anda di tab **Profile**!",
      "**Lokasi Belajar Kondusif Sekitar Kampus:**\n- **Perpustakaan Tuanku Bainun (KSAJ)**: Ruang senyap, pangkalan data jurnal & berhawa dingin.\n- **Bilik Bacaan Kolej Kediaman (KHAR, KUO, KAHS, KAB, KZ)**: Mudah dan selamat untuk ulang kaji sebelah malam!"
    ]
  },
  {
    intent: 'analytics_backup',
    faqIndex: 24,
    labelEn: 'Analytics, Reminders & Backup',
    labelBm: 'Analitik, Peringatan & Sandaran',
    followUpsEn: [
      "**How Your Composite Wellness Index Is Calculated:**\nIn **Analytics & Reports**, your Wellness Index blends 4 pillars: **Focus Discipline** (study consistency), **Circadian Sleep** (7–8h target), **Hydration Health**, and **Task Execution** (Eisenhower completion rate).",
      "**Safe Data Portability:**\nBefore clearing browser cache or switching laptops, open **Settings → Data Backup** and click **Export JSON**—you can restore 100% of your levels, coins, timetable, and logs in one click!"
    ],
    followUpsBm: [
      "**Cara Skor Indeks Kesejahteraan (Wellness Index) Dikira:**\nDalam tab **Analytics & Reports**, skor anda menggabungkan 4 tunjang utama: **Disiplin Fokus**, **Kualiti Tidur**, **Tahap Hidrasi**, dan **Pelaksanaan Tugasan Eisenhower**.",
      "**Tip Keselamatan Data Akaun:**\nSebelum menukar peranti atau memadam cache pelayar, buka **Settings → Data Backup** dan muat turun fail **Export JSON** supaya semua tahap, koin, dan jadual anda tersimpan rapi!"
    ]
  },
  {
    intent: 'greeting',
    faqIndex: null,
    labelEn: 'Greeting',
    labelBm: 'Sapaan'
  },
  {
    intent: 'gratitude',
    faqIndex: null,
    labelEn: 'Gratitude',
    labelBm: 'Penghargaan'
  },
  {
    intent: 'farewell',
    faqIndex: null,
    labelEn: 'Farewell',
    labelBm: 'Selamat Tinggal'
  },
  {
    intent: 'bot_identity',
    faqIndex: null,
    labelEn: 'About Dr. Budi AI',
    labelBm: 'Tentang AI Dr. Budi'
  },
  {
    intent: 'positive_mood',
    faqIndex: null,
    labelEn: 'Celebrating Wins',
    labelBm: 'Meraikan Kejayaan'
  },
  {
    intent: 'crisis_support',
    faqIndex: null,
    labelEn: 'Crisis & Safety Support',
    labelBm: 'Sokongan Krisis & Keselamatan'
  }
];

export const SUPERVISED_CORPUS = [
  // =========================================================================
  // 0. stress_anxiety (Stress, Panic, Overwhelm, Burnout)
  // =========================================================================
  { intent: 'stress_anxiety', lang: 'en', text: 'How can I manage acute academic stress and assignment anxiety?' },
  { intent: 'stress_anxiety', lang: 'en', text: 'I feel completely overwhelmed by so many deadlines piling up this week' },
  { intent: 'stress_anxiety', lang: 'en', text: 'My heart is racing and I am panicking about my coursework submissions' },
  { intent: 'stress_anxiety', lang: 'en', text: 'I think I am experiencing severe academic burnout this semester' },
  { intent: 'stress_anxiety', lang: 'en', text: 'How do I calm down quickly when I feel an anxiety wave during study?' },
  { intent: 'stress_anxiety', lang: 'en', text: 'Everything feels too heavy right now with tests and lab reports' },
  { intent: 'stress_anxiety', lang: 'en', text: 'Can you help me stop overthinking my grades and calm my nerves?' },
  { intent: 'stress_anxiety', lang: 'en', text: 'I feel mentally exhausted and stressed out every single evening' },
  { intent: 'stress_anxiety', lang: 'en', text: 'What is a fast way to lower cortisol and tension when panicked?' },
  { intent: 'stress_anxiety', lang: 'en', text: 'The pressure to get a high GPA is making me super anxious' },
  { intent: 'stress_anxiety', lang: 'en', text: 'I am stressed to tears over three tutorials due tomorrow' },
  { intent: 'stress_anxiety', lang: 'en', text: 'My chest feels tight whenever I open my laptop to work on my thesis' },
  { intent: 'stress_anxiety', lang: 'en', text: 'How to cope with mid-semester mental fatigue and constant worry?' },
  { intent: 'stress_anxiety', lang: 'en', text: 'I cannot relax even on weekends because I keep worrying about classes' },
  { intent: 'stress_anxiety', lang: 'en', text: 'Give me practical stress relief strategies for overwhelmed university students' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Saya rasa sangat tertekan dengan tugasan dan kerja kursus yang bertimbun' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Bagaimana cara mengawal keresahan dan perasaan panik sebelum tarikh akhir?' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Fikiran saya terlalu serabut dan penat mental menghadapi minggu ujian' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Saya mengalami burnout akademik dan rasa sangat terbeban sekarang' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Apa langkah pantas untuk menenangkan hati yang berdebar dan risau?' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Terlalu banyak tekanan belajar semester ini sampai saya sukar bernafas tenang' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Cara mengatasi stres melampau apabila semua pensyarah beri tugasan serentak' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Saya selalu risau berlebihan tentang keputusan akademik dan masa depan' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Bagaimana mahu hilangkan rasa cemas dan gelisah waktu malam kerana kerja kursus?' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Minda saya rasa tepu dan tertekan sangat minggu pertengahan semester ini' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Tolong kongsi teknik mengurangkan tekanan emosi pelajar universiti' },
  { intent: 'stress_anxiety', lang: 'bm', text: 'Bahu saya tegang dan emosi tidak stabil sebab terlalu stres belajar' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'weh aku serabut gila asg bertimbun minggu ni rasa nak meletup kepala' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'mcm mana nak calm down bila tengah panic sebab banyak sangat kerja' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'stres sgt la sem ni burnout teruk tak tahu nak hadap macam mana' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'kepala jem terus bila tengok banyak benda kena submit serentak' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'im so stressed sia fyp dengan test sekali jalan rasa anxious gila' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'tolong dr budi aq tertekan sgt rasa sesak dada fikir pasal kerja khusus' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'cane nak handle academic burnout bila otak dah tepu habis' },
  { intent: 'stress_anxiety', lang: 'manglish', text: 'overwhelmed teruk harini asyik overthink pasal markah carry mark' },

  // =========================================================================
  // 1. fitness_ranks (Fitness Level, Rank Tiers, Composite Score, Workouts)
  // =========================================================================
  { intent: 'fitness_ranks', lang: 'en', text: 'How does Fitness Level work and how does it affect my Student Rank?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'What is the difference between Student Level and Fitness Level in UPSIConnect?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'How do I climb from Iron Cadet to Gold Vanguard or Diamond Luminary?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'How is my overall student rank badge calculated on my profile?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'How can I earn more Fitness XP every day?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'Why didn’t my overall rank tier go up when I only studied without exercising?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'Explain all the rank tiers like Bronze Ranger, Silver Scholar-Athlete, and Platinum Master' },
  { intent: 'fitness_ranks', lang: 'en', text: 'Where do I log my daily workouts and physical training for Fitness XP?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'Does logging badminton or gym sessions boost my rank tier?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'How many points does Fitness Level contribute to the composite rank formula?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'What rank comes after Silver Ranger and how do I reach it?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'How to level up my green Fit badge in the top navigation bar?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'Does sleep and hydration also grant Fitness XP toward my athletic rank?' },
  { intent: 'fitness_ranks', lang: 'en', text: 'Tell me how to unlock Diamond Suluh Budiman Luminary tier' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Bagaimanakah Fitness Level berfungsi dan menentukan pangkat Rank pelajar saya?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Apakah perbezaan antara tahap akademik Student Level dan tahap kecergasan?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Bagaimana cara menaikkan pangkat daripada Iron Cadet ke Diamond Luminary?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Bagaimanakah pengiraan lencana pangkat komposit pada profil pelajar?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Cara mengumpul mata Fitness XP dengan cepat melalui senaman harian' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Di mana saya perlu merekodkan aktiviti sukan dan kalori terbakar?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Apakah senarai penuh pangkat seperti Bronze Ranger, Gold Vanguard dan Platinum?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Adakah merekod waktu tidur dan minum air turut menambah Fitness XP?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Kenapa tahap Fit saya masih Level 1 walaupun saya sudah banyak belajar?' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Terangkan kaitan antara kecergasan fizikal dengan kedudukan pangkat dalam aplikasi ini' },
  { intent: 'fitness_ranks', lang: 'bm', text: 'Berapa banyak XP diperoleh apabila saya merekodkan sesi senaman atau larian?' },
  { intent: 'fitness_ranks', lang: 'manglish', text: 'mcm mana nak naikkan fitness lvl dgn cepat supaya rank naik diamond?' },
  { intent: 'fitness_ranks', lang: 'manglish', text: 'apa beza study lvl dengan fit lvl dekat atas header tu?' },
  { intent: 'fitness_ranks', lang: 'manglish', text: 'cane kiraan rank iron cadet pergi silver ranger atau gold vanguard?' },
  { intent: 'fitness_ranks', lang: 'manglish', text: 'kat mana nak log workout badminton utk dpt fitness xp?' },
  { intent: 'fitness_ranks', lang: 'manglish', text: 'bape xp dapat kalau rekod senaman petang untuk naik pangkat?' },
  { intent: 'fitness_ranks', lang: 'manglish', text: 'how to rank up fast from bronze ranger to platinum master eh' },
  { intent: 'fitness_ranks', lang: 'manglish', text: 'nk tanya pangkat suluh budiman luminary tu kena level berapa?' },

  // =========================================================================
  // 2. sleep_hygiene (Sleep, Insomnia, Circadian Rhythm, All-Nighters)
  // =========================================================================
  { intent: 'sleep_hygiene', lang: 'en', text: 'How can I maintain healthy sleep hygiene during exam season?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'I cannot fall asleep at night even when my body is super tired' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'My sleep schedule is completely flipped and I wake up groggy for 8am lectures' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'Should I pull an all-nighter to finish studying before tomorrow morning test?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'How do I fix insomnia and reset my circadian rhythm in college?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'Why do I feel sleepy in afternoon classes even after sleeping 6 hours?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'When should I stop drinking coffee so it does not ruin my night rest?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'How many hours of sleep do university students need for memory retention?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'Tips to fall asleep faster without scrolling TikTok in bed until 3 AM' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'Is taking an afternoon power nap good or bad for nighttime sleep quality?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'How does blue light from phones affect melatonin before bedtime?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'Where can I track my bedtime, wake time, and sleep quality rating?' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'I keep waking up at 4am and struggling to get deep restorative rest' },
  { intent: 'sleep_hygiene', lang: 'en', text: 'Help me build a consistent 11pm bedtime habit in my hostel room' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Bagaimana cara mengatur jadual tidur yang sihat semasa musim peperiksaan?' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Saya susah hendak lelapkan mata pada waktu malam walaupun badan letih' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Waktu tidur saya sudah terbalik dan saya selalu mengantuk semasa kuliah pagi' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Adakah berjaga sepanjang malam baik untuk ulang kaji saat akhir?' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Berapa jam tidur yang diperlukan supaya otak mudah ingat apa yang dibaca?' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Pukul berapa patut berhenti minum kopi supaya tidak mengganggu tidur malam?' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Cara mengatasi masalah insomnia dan tidur lewat dalam kalangan pelajar kolej' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Kenapa badan masih lesu walaupun bangun lewat pada hujung minggu?' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Petua supaya cepat tidur tanpa bermain telefon bimbit di atas katil' },
  { intent: 'sleep_hygiene', lang: 'bm', text: 'Bagaimana merekod jam tidur dan kualiti rehat dalam penjejak tidur?' },
  { intent: 'sleep_hygiene', lang: 'bm', text: ' Berapa lama tempoh tidur sebentar waktu petang yang sesuai supaya tidak pening?' },
  { intent: 'sleep_hygiene', lang: 'manglish', text: 'weh aku xleh tido malam asyik terkebil sampai pukul 3 pagi' },
  { intent: 'sleep_hygiene', lang: 'manglish', text: 'ngantuk gila dlm kelas pagi mcm mana nak betulkan balik jadual tido?' },
  { intent: 'sleep_hygiene', lang: 'manglish', text: 'patut ke stay up all nighter malam ni untuk habiskan baca slide?' },
  { intent: 'sleep_hygiene', lang: 'manglish', text: 'susah lelap lepas minum nescafe petang tadi cane nak bagi cepat tdo' },
  { intent: 'sleep_hygiene', lang: 'manglish', text: 'jam biologi lari teruk la tido subuh bangun tengahari tolong bagi tips' },
  { intent: 'sleep_hygiene', lang: 'manglish', text: 'bape jam kena tido sehari supaya otak tak blank masa jawab paper?' },
  { intent: 'sleep_hygiene', lang: 'manglish', text: 'always sleepy masa lecture pukul 2 petang how to stop grogginess' },

  // =========================================================================
  // 3. time_eisenhower (Eisenhower Matrix, Prioritization, Quadrants, Tasks)
  // =========================================================================
  { intent: 'time_eisenhower', lang: 'en', text: 'How do I prioritize urgent assignments using the Eisenhower Matrix?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'Explain the four quadrants Do First, Schedule, Delegate, and Eliminate' },
  { intent: 'time_eisenhower', lang: 'en', text: 'I have ten different tasks on my to-do list and do not know which to start first' },
  { intent: 'time_eisenhower', lang: 'en', text: 'What belongs in Quadrant 1 versus Quadrant 2 of the Eisenhower planner?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'How can I manage my time better between lectures, society meetings, and homework?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'How do I decide whether an assignment is urgent-important or not-urgent-important?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'Does completing tasks in the Eisenhower Matrix give me XP rewards?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'Give me a time management system so I stop submitting coursework at 11:59 PM' },
  { intent: 'time_eisenhower', lang: 'en', text: 'What kind of campus tasks should go into the Delegate or Eliminate quadrants?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'How to organize weekly deadlines when juggling 18 credit hours?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'Why is Quadrant 2 Schedule important for avoiding last-minute cramming?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'How do I add and sort my coursework deadlines in the Eisenhower tab?' },
  { intent: 'time_eisenhower', lang: 'en', text: 'Help me triage my tasks for today using priority quadrants' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Bagaimana menggunakan Matriks Eisenhower untuk mengurus kerja kursus dan masa?' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Terangkan fungsi empat kuadran Do First, Schedule, Delegate dan Eliminate' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Saya ada banyak kerja serentak dan keliru mahu mulakan tugasan yang mana dahulu' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Apakah beza tugasan penting dan segera berbanding penting tetapi tidak segera?' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Cara bijak membahagikan masa antara kuliah, persatuan pelajar dan ulang kaji' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Bagaimana mengelakkan tabiat buat kerja kursus pada saat-saat akhir?' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Contoh aktiviti yang patut diletakkan dalam kuadran Eliminate dan Delegate' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Adakah saya mendapat ganjaran XP apabila menanda siap tugasan dalam matriks?' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Tips pengurusan masa berkesan untuk mahasiswa yang mengambil banyak jam kredit' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Bagaimana menyusun senarai semak tugasan mengikut tarikh akhir 48 jam?' },
  { intent: 'time_eisenhower', lang: 'bm', text: 'Bantu saya susun keutamaan kerja harian supaya lebih teratur dan produktif' },
  { intent: 'time_eisenhower', lang: 'manglish', text: 'mcm mana nak guna eisenhower matrix utk susun asg yg bertimbun?' },
  { intent: 'time_eisenhower', lang: 'manglish', text: 'apa beza do first q1 dgn schedule q2 dlm task matrix tu?' },
  { intent: 'time_eisenhower', lang: 'manglish', text: 'banyak gila benda nak kena buat harini cane nak pilih mana satu buat dulu?' },
  { intent: 'time_eisenhower', lang: 'manglish', text: 'selalu kelam kabut buat kerja last minute bagi tips time management sikit' },
  { intent: 'time_eisenhower', lang: 'manglish', text: 'camne nak bahagi masa antara kelab kolej dengan siapkan report lab?' },
  { intent: 'time_eisenhower', lang: 'manglish', text: 'task macam print nota patut letak dekat quadrant mana dlm eisenhower?' },
  { intent: 'time_eisenhower', lang: 'manglish', text: 'how to stop doing everything last min and prioritize deadlines properly' },

  // =========================================================================
  // 4. hydration (Water Intake, Tanjung Malim Weather, Dehydration)
  // =========================================================================
  { intent: 'hydration', lang: 'en', text: 'How much water should I drink daily in Tanjung Malim climate?' },
  { intent: 'hydration', lang: 'en', text: 'Why do I get afternoon headaches when walking between campus buildings in the heat?' },
  { intent: 'hydration', lang: 'en', text: 'How many milliliters or glasses of plain water is recommended for students?' },
  { intent: 'hydration', lang: 'en', text: 'Does mild dehydration really hurt my concentration and study memory?' },
  { intent: 'hydration', lang: 'en', text: 'How do I log my daily water cups in UPSIConnect+?' },
  { intent: 'hydration', lang: 'en', text: 'I always forget to drink water while studying on my laptop all day' },
  { intent: 'hydration', lang: 'en', text: 'Is 2000ml to 2500ml enough when Tanjung Malim weather is super hot and humid?' },
  { intent: 'hydration', lang: 'en', text: 'Does sweet iced tea or coffee count toward my daily hydration goal?' },
  { intent: 'hydration', lang: 'en', text: 'How can I build a habit of finishing two liters of water every day?' },
  { intent: 'hydration', lang: 'en', text: 'What happens to brain fog when I am dehydrated during lectures?' },
  { intent: 'hydration', lang: 'en', text: 'Can I customize my daily water target ml in my profile?' },
  { intent: 'hydration', lang: 'en', text: 'Check my water intake progress and tell me how much more I should drink' },
  { intent: 'hydration', lang: 'bm', text: 'Berapa liter air kosong yang perlu saya minum sehari di Tanjung Malim?' },
  { intent: 'hydration', lang: 'bm', text: 'Apakah kesan kurang minum air terhadap tumpuan belajar dan sakit kepala?' },
  { intent: 'hydration', lang: 'bm', text: 'Berapa gelas atau mililiter sasaran hidrasi harian yang disyorkan untuk pelajar?' },
  { intent: 'hydration', lang: 'bm', text: 'Cuaca di kampus sangat terik dan panas, bagaimana cara kekal terhidrat?' },
  { intent: 'hydration', lang: 'bm', text: 'Saya selalu terlupa minum air kosong ketika sibuk menyiapkan tugasan' },
  { intent: 'hydration', lang: 'bm', text: 'Bagaimana cara merekod jumlah air yang diminum pada papan pemuka?' },
  { intent: 'hydration', lang: 'bm', text: 'Adakah minuman manis bergula boleh menggantikan pengambilan air masak?' },
  { intent: 'hydration', lang: 'bm', text: 'Tanda-tanda badan mengalami dehidrasi ringan semasa berada di dewan kuliah' },
  { intent: 'hydration', lang: 'bm', text: 'Petua mudah supaya konsisten habiskan 2 liter air setiap hari di kolej' },
  { intent: 'hydration', lang: 'bm', text: 'Berapa banyak air saya sudah rekodkan hari ini berbanding sasaran harian?' },
  { intent: 'hydration', lang: 'manglish', text: 'bape liter air kosong kena minom sehari kat tanjung malim yg panas ni?' },
  { intent: 'hydration', lang: 'manglish', text: 'kepala pening petang2 lepas jalan kaki pergi kelas sebab kurang ayaq ke?' },
  { intent: 'hydration', lang: 'manglish', text: 'mcm mana nak rajin minum air 2000ml sehari asyik lupa je depan laptop' },
  { intent: 'hydration', lang: 'manglish', text: 'kat mana nak tekan tambah ml air yg dah minum harini?' },
  { intent: 'hydration', lang: 'manglish', text: 'teh ais kira sekali dlm daily water goal tak atau kena air masak je?' },
  { intent: 'hydration', lang: 'manglish', text: 'berapa ml air dah aku log hari ni cukup tak utk hydration quest?' },
  { intent: 'hydration', lang: 'manglish', text: 'panas terik gila kat ksaj berapa botol air patut bawak pegi kelas?' },

  // =========================================================================
  // 5. pomodoro_minigames (Pomodoro Timer, Wordle, Tetris, Sudoku, Procrastination)
  // =========================================================================
  { intent: 'pomodoro_minigames', lang: 'en', text: 'How does the Pomodoro technique and interval break minigames help beat procrastination?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'Tell me about the built-in Wordle, Tetris, and Sudoku break games' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'How do 25-minute focus sprints work in the Pomodoro room?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'I keep procrastinating and scrolling social media instead of starting my essay' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'Why is playing Sudoku or Wordle on a 5-minute break better than checking Instagram?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'How do I unlock or play Tetris during my Pomodoro study rest interval?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'How long should my focus timer and rest break be to stay productive?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'What happens after a Pomodoro session finishes—is there a recall quiz?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'How can I stop delaying difficult tasks and enter deep focus?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'Can I choose between 5-minute and 10-minute minigame breaks?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'Does completing Pomodoro sprints increase my study minutes and XP?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'How to overcome severe procrastination when studying alone in my room?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Bagaimanakah teknik Pomodoro dan minigames waktu rehat membantu mengatasi tabiat bertangguh?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Terangkan cara bermain Wordle, Tetris dan Sudoku semasa waktu rehat belajar' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Bagaimana pemasa fokus 25 minit berfungsi dalam bilik Pomodoro?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Saya selalu bertangguh kerja dan leka bermain media sosial semasa mahu ulang kaji' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Kenapa permainan teka minda 5 minit lebih baik daripada skrol telefon ketika rehat?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Cara membuang sikap suka tangguh tugasan menggunakan blok masa berfokus' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Berapa minit waktu rehat yang sesuai selepas satu pusingan fokus Pomodoro?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Apakah ganjaran selepas tamat sesi Pomodoro dan menjawab kuiz integriti?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Di mana saya boleh membuka permainan mini Tetris atau Sudoku dalam aplikasi ini?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Bagaimana mengekalkan tumpuan penuh selama 25 minit tanpa gangguan?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'aku kuat procrastinate weh asyik tangguh keje cane nak fokus guna pomodoro?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'kat mana nak main wordle tetris dgn sudoku masa break belajar tu?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'mcm mana timer 25 minit pomodoro tolong elak doomscrolling tiktok?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'best ke main minigame 5 mins waktu rehat lepas habis satu sprint study?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'takleh fokus langsung la 5 minit baca dah pegang fon cane nak disiplin?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'how do i stop procrastinating my coding project using focus timer?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'lepas habis timer pomodoro ada kuiz dgn game ke?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'Can I join or host a synchronized study session in groups with other students?' },
  { intent: 'pomodoro_minigames', lang: 'en', text: 'How do collaborative group study sessions work in the Pomodoro room?' },
  { intent: 'pomodoro_minigames', lang: 'bm', text: 'Bolehkah saya menyertai sesi belajar secara berkumpulan bersama rakan dalam Pomodoro?' },
  { intent: 'pomodoro_minigames', lang: 'manglish', text: 'boleh study sesama dlm group ke kat pomodoro room tu?' },

  // =========================================================================
  // 6. campus_emergency (PKU, Unit Kaunseling Bitarasiswa, Hotlines 15555/15999)
  // =========================================================================
  { intent: 'campus_emergency', lang: 'en', text: 'Where can I find healthcare and mental health counseling support at UPSI?' },
  { intent: 'campus_emergency', lang: 'en', text: 'Where is Unit Kaunseling UPSI located and is it free for students?' },
  { intent: 'campus_emergency', lang: 'en', text: 'How do I get medical treatment or see a doctor at Pusat Kesihatan Universiti PKU?' },
  { intent: 'campus_emergency', lang: 'en', text: 'What are the emergency mental health hotline numbers in Malaysia like HEAL 15555?' },
  { intent: 'campus_emergency', lang: 'en', text: 'Is speaking to a registered counselor at Bangunan Bitarasiswa confidential?' },
  { intent: 'campus_emergency', lang: 'en', text: 'I have a high fever in my dorm—where is the campus clinic at KSAJ?' },
  { intent: 'campus_emergency', lang: 'en', text: 'Who can I call 24/7 for free emotional support if it is midnight?' },
  { intent: 'campus_emergency', lang: 'en', text: 'Tell me the contact details for Talian Kasih and Talian HEAL' },
  { intent: 'campus_emergency', lang: 'en', text: 'How do I book an appointment with UPSI student counseling services?' },
  { intent: 'campus_emergency', lang: 'en', text: 'Where do students go for urgent health or psychological assistance on campus?' },
  { intent: 'campus_emergency', lang: 'en', text: 'Does UPSI have professional counselors I can talk to privately?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Di mana saya boleh dapatkan rawatan kesihatan atau kaunseling kecemasan di UPSI?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Di manakah lokasi Unit Kaunseling UPSI di Bangunan Bitarasiswa?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Bagaimana cara mendapatkan rawatan doktor di Pusat Kesihatan Universiti PKU KSAJ?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Apakah nombor talian bantuan kesihatan mental kebangsaan seperti Talian HEAL dan Talian Kasih?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Adakah sesi kaunseling pelajar di UPSI percuma dan dirahsiakan sepenuhnya?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Saya demam di kolej kediaman, klinik kampus terletak di mana?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Siapa yang boleh dihubungi pada waktu tengah malam jika perlukan sokongan emosi?' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Berikan maklumat talian kecemasan 15555 dan 15999 untuk pelajar' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Cara berjumpa pegawai psikologi atau kaunselor berdaftar di kampus' },
  { intent: 'campus_emergency', lang: 'bm', text: 'Bantuan perubatan dan sokongan kesihatan rasmi untuk mahasiswa UPSI' },
  { intent: 'campus_emergency', lang: 'manglish', text: 'kat mana klinik pku upsi kalau demam nak ambik ubat?' },
  { intent: 'campus_emergency', lang: 'manglish', text: 'unit kaunseling bitarasiswa kat ksaj tu free ke kalau student nak walk in?' },
  { intent: 'campus_emergency', lang: 'manglish', text: 'apa nombor hotline kaunseling 24 jam mcm talian heal atau kasih?' },
  { intent: 'campus_emergency', lang: 'manglish', text: 'kalau jumpa kaunselor upsi rahsia kita bocor dekat lecturer tak?' },
  { intent: 'campus_emergency', lang: 'manglish', text: 'katne nak cari bantuan kesihatan atau psikologi kat kampus upsi?' },
  { intent: 'campus_emergency', lang: 'manglish', text: 'sick in hostel where is upsi health centre pku located?' },

  // =========================================================================
  // 7. nutrition_budget (Healthy Cheap Meals, Protein, Brain Food, Avoiding Maggi)
  // =========================================================================
  { intent: 'nutrition_budget', lang: 'en', text: 'What are cheap high-protein meal options for students in Tanjung Malim?' },
  { intent: 'nutrition_budget', lang: 'en', text: 'How can I eat healthy nutritious food on a tight student budget?' },
  { intent: 'nutrition_budget', lang: 'en', text: 'What brain foods improve memory and energy without costing too much?' },
  { intent: 'nutrition_budget', lang: 'en', text: 'Why do I feel sluggish after eating instant noodles every night in my hostel?' },
  { intent: 'nutrition_budget', lang: 'en', text: 'Suggest affordable dorm snacks and easy protein sources under RM10' },
  { intent: 'nutrition_budget', lang: 'en', text: 'What should I order at the campus cafe so I do not get sleepy in afternoon lectures?' },
  { intent: 'nutrition_budget', lang: 'en', text: 'Healthy breakfast ideas I can prepare in a college room without a stove' },
  { intent: 'nutrition_budget', lang: 'en', text: 'Are eggs, tofu, tempeh, and oats good nutrition staples for university life?' },
  { intent: 'nutrition_budget', lang: 'en', text: 'How to stop eating junk food during late-night study sessions?' },
  { intent: 'nutrition_budget', lang: 'en', text: 'Give me balanced student diet tips for energy and workout recovery' },
  { intent: 'nutrition_budget', lang: 'en', text: 'Affordable vegetables and fruits to buy at Tanjung Malim night market' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Apakah tips pemakanan sihat dan murah untuk bajet pelajar universiti?' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Cadangkan sumber protein berkhasiat yang mampu milik sekitar Tanjung Malim' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Kenapa makan mi segera terlalu kerap membuatkan badan cepat letih dan lesu?' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Menu sarapan pagi mudah tanpa dapur untuk pelajar yang tinggal di kolej kediaman' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Bagaimana memilih lauk di kafe kampus supaya tidak mengantuk waktu petang?' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Makanan terbaik untuk kecerdasan otak dan tenaga semasa minggu ulang kaji' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Idea snek sihat dan jimat pengganti makanan ringan ketika belajar malam' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Adakah telur rebus, tempeh, tauhu dan oat bagus untuk diet mahasiswa?' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Cara mengamalkan pemakanan seimbang suku-suku-separuh dengan bajet bawah RM10' },
  { intent: 'nutrition_budget', lang: 'bm', text: 'Sayur-sayuran murah dan segar yang mudah dibeli oleh pelajar' },
  { intent: 'nutrition_budget', lang: 'manglish', text: 'makanan apa yg murah tapi tinggi protein utk student duduk kolej?' },
  { intent: 'nutrition_budget', lang: 'manglish', text: 'hari2 makan maggi kat bilik badan rasa lemau la apa alternatif jimat?' },
  { intent: 'nutrition_budget', lang: 'manglish', text: 'nak makan sihat tapi bajet ciput kat tanjung malim ada cadangan menu tak?' },
  { intent: 'nutrition_budget', lang: 'manglish', text: 'snek apa best kunyah masa study malam selain jajan manis?' },
  { intent: 'nutrition_budget', lang: 'manglish', text: 'cheap healthy dorm food ideas bawah rm8 sehari pls' },
  { intent: 'nutrition_budget', lang: 'manglish', text: 'makan nasi banyak tengahari terus food coma dlm kelas cane nak elak?' },

  // =========================================================================
  // 8. campus_recreation (Jogging Routes, Tasik UPSI, Padang KSAJ, Cardio)
  // =========================================================================
  { intent: 'campus_recreation', lang: 'en', text: 'Where are the best jogging and walking routes around UPSI?' },
  { intent: 'campus_recreation', lang: 'en', text: 'Tell me about running around Tasik UPSI at KSAS in the evening' },
  { intent: 'campus_recreation', lang: 'en', text: 'Is Padang KSAJ or the Suluh Budiman heritage trail good for brisk walking?' },
  { intent: 'campus_recreation', lang: 'en', text: 'How long is the perimeter jogging track around the UPSI lake?' },
  { intent: 'campus_recreation', lang: 'en', text: 'Where can students go for outdoor cardio, fresh air, and evening exercise on campus?' },
  { intent: 'campus_recreation', lang: 'en', text: 'How many times per week should I jog or do cardio to boost endorphins?' },
  { intent: 'campus_recreation', lang: 'en', text: 'What indoor or room exercises can I do if it rains in Tanjung Malim?' },
  { intent: 'campus_recreation', lang: 'en', text: 'Best places at KSAS and KSAJ to unwind with an evening walk after lectures' },
  { intent: 'campus_recreation', lang: 'en', text: 'Where do campus runners meet for 5K training or badminton?' },
  { intent: 'campus_recreation', lang: 'en', text: 'Recommend scenic recreational spots on campus to clear my head' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Apakah laluan terbaik untuk joging atau berjalan pantas di kampus UPSI?' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Ceritakan tentang trek larian mengelilingi Tasik UPSI di Proton City KSAS' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Di mana tempat riadah petang yang sesuai sekitar Kampus Sultan Abdul Jalil KSAJ?' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Berapa kerap saya patut bersenam kardio seminggu untuk kesihatan fizikal dan mental?' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Lokasi rekreasi luar yang nyaman dan selamat untuk pelajar berjoging petang' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Senaman alternatif jika petang hujan lebat di Tanjung Malim' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Berapa jarak satu pusingan trek di sekitar Tasik UPSI?' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Tempat bersukan seperti badminton atau larian santai bersama rakan kampus' },
  { intent: 'campus_recreation', lang: 'bm', text: 'Laluan Warisan Suluh Budiman sesuai tak untuk berjalan ambil angin petang?' },
  { intent: 'campus_recreation', lang: 'manglish', text: 'port jogging mana paling best kat upsi petang2 tasik ksas ke padang ksaj?' },
  { intent: 'campus_recreation', lang: 'manglish', text: 'bape km satu pusingan lari keliling tasik upsi proton city tu?' },
  { intent: 'campus_recreation', lang: 'manglish', text: 'nak turun brisk walk petang ni kat mana laluan cantik dlm kampus?' },
  { intent: 'campus_recreation', lang: 'manglish', text: 'kalau petang hujan kat tg malim senaman apa boleh buat dlm bilik kolej?' },
  { intent: 'campus_recreation', lang: 'manglish', text: 'best outdoor running spot around upsi for evening cardio?' },
  { intent: 'campus_recreation', lang: 'manglish', text: 'kat mana budak upsi selalu turun riadah atau main badminton petang?' },

  // =========================================================================
  // 9. motivation (Lost Motivation, Laziness, Momentum, Discipline, Micro-Wins)
  // =========================================================================
  { intent: 'motivation', lang: 'en', text: 'How do I rebuild study momentum when I feel completely unmotivated?' },
  { intent: 'motivation', lang: 'en', text: 'I have zero energy or drive to study today and feel like giving up' },
  { intent: 'motivation', lang: 'en', text: 'How can I overcome laziness and get back on track after slacking off?' },
  { intent: 'motivation', lang: 'en', text: 'Give me an encouraging pep talk to start working on my degree goals' },
  { intent: 'motivation', lang: 'en', text: 'What is the 5-minute rule for beating study inertia when I feel stuck?' },
  { intent: 'motivation', lang: 'en', text: 'I failed a quiz and lost all confidence in my academic ability' },
  { intent: 'motivation', lang: 'en', text: 'How do successful students stay consistent even when they do not feel inspired?' },
  { intent: 'motivation', lang: 'en', text: 'Why is celebrating small daily micro-wins better than waiting for perfection?' },
  { intent: 'motivation', lang: 'en', text: 'I feel behind everyone else in my cohort—how do I regain momentum?' },
  { intent: 'motivation', lang: 'en', text: 'Inspire me to open my textbook and study for just ten minutes right now' },
  { intent: 'motivation', lang: 'en', text: 'How to build self-discipline when motivation fades mid-semester?' },
  { intent: 'motivation', lang: 'bm', text: 'Bagaimana membina semula semangat belajar apabila hilang motivasi sepenuhnya?' },
  { intent: 'motivation', lang: 'bm', text: 'Saya rasa sangat malas dan tiada tenaga langsung untuk membuka buku hari ini' },
  { intent: 'motivation', lang: 'bm', text: 'Berikan kata-kata semangat untuk saya terus berjuang menamatkan pengajian di UPSI' },
  { intent: 'motivation', lang: 'bm', text: 'Bagaimana cara bangkit semula selepas mendapat markah ujian yang rendah?' },
  { intent: 'motivation', lang: 'bm', text: 'Apakah peraturan 5 minit untuk memulakan ulang kaji apabila rasa berat hati?' },
  { intent: 'motivation', lang: 'bm', text: 'Cara mengekalkan disiplin dan konsistensi walaupun mood belajar menurun' },
  { intent: 'motivation', lang: 'bm', text: 'Saya rasa ketinggalan berbanding rakan sekelas lain, bagaimana mahu mula semula?' },
  { intent: 'motivation', lang: 'bm', text: 'Kenapa meraikan kejayaan kecil setiap hari penting untuk motivasi jangka panjang?' },
  { intent: 'motivation', lang: 'bm', text: 'Bantu saya cari semula tujuan asal melangkah ke menara gading sebagai bakal pendidik' },
  { intent: 'motivation', lang: 'bm', text: 'Macam mana nak buang rasa putus asa dan bina momentum belajar perlahan-lahan?' },
  { intent: 'motivation', lang: 'manglish', text: 'malas gila nak bljr harini langsung takde mood bagi kata semangat sikit dr budi' },
  { intent: 'motivation', lang: 'manglish', text: 'dah seminggu aku tersadai tak sentuh buku cane nak dapat balik momentum?' },
  { intent: 'motivation', lang: 'manglish', text: 'down teruk sebab markah kuiz rendah rasa mcm nak give up je' },
  { intent: 'motivation', lang: 'manglish', text: 'zero motivation la minggu ni badan dgn otak rasa berat nak start buat keje' },
  { intent: 'motivation', lang: 'manglish', text: 'mcm mana nak lawan penyakit M malas bila duduk kat katil kolej?' },
  { intent: 'motivation', lang: 'manglish', text: 'feeling super unmotivated and stuck right now how do i restart?' },

  // =========================================================================
  // 10. exam_recall (Final Exams, Active Recall, Spaced Repetition, Feynman, CGPA)
  // =========================================================================
  { intent: 'exam_recall', lang: 'en', text: 'What is the most effective study method for UPSI final exams?' },
  { intent: 'exam_recall', lang: 'en', text: 'How do Active Recall and Spaced Repetition work compared to re-reading notes?' },
  { intent: 'exam_recall', lang: 'en', text: 'Explain the Feynman Technique for memorizing complex university theories' },
  { intent: 'exam_recall', lang: 'en', text: 'I read my lecture slides five times but still blank out during the exam paper' },
  { intent: 'exam_recall', lang: 'en', text: 'How can I study smart to achieve Dean’s List and improve my CGPA?' },
  { intent: 'exam_recall', lang: 'en', text: 'Tell me about the post-study recall quiz inside UPSIConnect+' },
  { intent: 'exam_recall', lang: 'en', text: 'What is the best revision strategy two weeks before final examinations?' },
  { intent: 'exam_recall', lang: 'en', text: 'How do I memorize heavy educational psychology or history definitions effectively?' },
  { intent: 'exam_recall', lang: 'en', text: 'Why is highlighting textbooks considered passive studying?' },
  { intent: 'exam_recall', lang: 'en', text: 'How should I use flashcards and blank-sheet blurting for exam preparation?' },
  { intent: 'exam_recall', lang: 'en', text: 'Give me a proven revision plan to ace my upcoming midterms and finals' },
  { intent: 'exam_recall', lang: 'bm', text: 'Apakah kaedah ulang kaji paling berkesan untuk peperiksaan akhir di UPSI?' },
  { intent: 'exam_recall', lang: 'bm', text: 'Terangkan cara menggunakan teknik Active Recall dan ulangan berjarak' },
  { intent: 'exam_recall', lang: 'bm', text: 'Bagaimanakah Teknik Feynman membantu saya memahami dan mengingati topik sukar?' },
  { intent: 'exam_recall', lang: 'bm', text: 'Kenapa saya mudah lupa semasa di dewan peperiksaan walaupun sudah baca nota berkali-kali?' },
  { intent: 'exam_recall', lang: 'bm', text: 'Strategi belajar pintar untuk mendapat Anugerah Dekan dan menaikkan pointer CGPA' },
  { intent: 'exam_recall', lang: 'bm', text: 'Cara menghafal fakta dan teori kursus pendidikan dengan cepat serta kekal lama' },
  { intent: 'exam_recall', lang: 'bm', text: 'Bagaimana fungsi kuiz ulang kaji selepas sesi belajar dalam aplikasi ini?' },
  { intent: 'exam_recall', lang: 'bm', text: 'Jadual persediaan rapi dua minggu sebelum minggu peperiksaan akhir bermula' },
  { intent: 'exam_recall', lang: 'bm', text: 'Kelebihan menguji diri sendiri di atas kertas kosong berbanding membaca secara pasif' },
  { intent: 'exam_recall', lang: 'bm', text: 'Petua menjawab soalan tahun-tahun lepas supaya cemerlang dalam ujian' },
  { intent: 'exam_recall', lang: 'manglish', text: 'mcm mana nak study smart utk final exam supaya dapat dekan pointer 3.8?' },
  { intent: 'exam_recall', lang: 'manglish', text: 'baca slide berkali2 tapi masa test otak blank apa teknik hafal paling padu?' },
  { intent: 'exam_recall', lang: 'manglish', text: 'apa benda active recall dgn feynman technique tu cane nak buat?' },
  { intent: 'exam_recall', lang: 'manglish', text: 'tips ulangkaji last lap sebelum minggu exam start pls' },
  { intent: 'exam_recall', lang: 'manglish', text: 'best way to memorize thick lecture notes without forgetting everything?' },
  { intent: 'exam_recall', lang: 'manglish', text: 'kuiz lepas pomodoro tu ada subjek apa je untuk test ingatan?' },

  // =========================================================================
  // 11. homesickness (Lonely, Missing Family, Making Friends in College)
  // =========================================================================
  { intent: 'homesickness', lang: 'en', text: 'I feel lonely or homesick living away from family—how can I cope?' },
  { intent: 'homesickness', lang: 'en', text: 'I miss my parents and hometown so much since moving to Tanjung Malim' },
  { intent: 'homesickness', lang: 'en', text: 'How do I make new friends as a shy freshman in my residential college?' },
  { intent: 'homesickness', lang: 'en', text: 'Everyone seems to have their own clique already and I eat alone every day' },
  { intent: 'homesickness', lang: 'en', text: 'Weekends in the hostel feel really quiet and isolating when roommates go home' },
  { intent: 'homesickness', lang: 'en', text: 'How to adjust to university life far from Sabah or Sarawak?' },
  { intent: 'homesickness', lang: 'en', text: 'I cry at night because I miss home cooking and my family' },
  { intent: 'homesickness', lang: 'en', text: 'Ways to overcome social isolation and find warm peers on campus' },
  { intent: 'homesickness', lang: 'en', text: 'Is it normal to feel homesick during my first semester at UPSI?' },
  { intent: 'homesickness', lang: 'en', text: 'How can joining a college squad help me feel less alone here?' },
  { intent: 'homesickness', lang: 'bm', text: 'Saya rasa sunyi dan sangat rindukan keluarga di kampung, bagaimana cara mengatasinya?' },
  { intent: 'homesickness', lang: 'bm', text: 'Sukar menyesuaikan diri tinggal berjauhan daripada ibu bapa sejak masuk universiti' },
  { intent: 'homesickness', lang: 'bm', text: 'Bagaimana cara mencari kawan baharu bagi pelajar baharu yang pemalu di kolej?' },
  { intent: 'homesickness', lang: 'bm', text: 'Hujung minggu di bilik asrama terasa sangat sepi apabila kawan sebilik balik kampung' },
  { intent: 'homesickness', lang: 'bm', text: 'Saya selalu makan seorang diri dan rasa terpinggir kerana belum ada kawan rapat' },
  { intent: 'homesickness', lang: 'bm', text: 'Normal ke rasa sebak dan homesick pada semester pertama di Tanjung Malim?' },
  { intent: 'homesickness', lang: 'bm', text: 'Tips mengatasi kesunyian bagi mahasiswa yang datang jauh dari Sabah, Sarawak atau Pantai Timur' },
  { intent: 'homesickness', lang: 'bm', text: 'Cara memulakan perbualan mesra dengan rakan sekuliah atau jiran bilik di kolej' },
  { intent: 'homesickness', lang: 'bm', text: 'Bagaimana membina suasana mesra supaya kolej kediaman terasa seperti rumah kedua?' },
  { intent: 'homesickness', lang: 'manglish', text: 'rindu mak ayah kat kampung weh sunyi gila duduk sorang kat bilik kolej' },
  { intent: 'homesickness', lang: 'manglish', text: 'aku introvert susah nak cari kwn baru kat upsi asyik sorang2 je' },
  { intent: 'homesickness', lang: 'manglish', text: 'homesick teruk la hujung minggu semua roommate balik rumah tinggal aq sorang' },
  { intent: 'homesickness', lang: 'manglish', text: 'mcm mana nak sesuaikan diri duduk jauh dari family first sem ni?' },
  { intent: 'homesickness', lang: 'manglish', text: 'feeling so lonely in my dorm room tonight miss my family badly' },
  { intent: 'homesickness', lang: 'manglish', text: 'cane nak tegur budak kelas supaya dapat geng study yg ngam?' },

  // =========================================================================
  // 12. group_work (Group Assignments, Free Riders, Teammate Conflict)
  // =========================================================================
  { intent: 'group_work', lang: 'en', text: 'How do I handle group assignment stress or uncooperative teammates?' },
  { intent: 'group_work', lang: 'en', text: 'What should I do about a free rider in my group project who never replies?' },
  { intent: 'group_work', lang: 'en', text: 'I am stuck doing 80% of our group coursework by myself and it feels unfair' },
  { intent: 'group_work', lang: 'en', text: 'How do I divide group assignment rubric sections fairly on Day 1?' },
  { intent: 'group_work', lang: 'en', text: 'My teammates submitted low-quality copy-pasted parts the night before the deadline' },
  { intent: 'group_work', lang: 'en', text: 'How to politely remind a group member to finish their slides without starting a fight?' },
  { intent: 'group_work', lang: 'en', text: 'When is it appropriate to inform the lecturer about an absent group member?' },
  { intent: 'group_work', lang: 'en', text: 'Tips for leading a smooth university team project without drama or conflict' },
  { intent: 'group_work', lang: 'en', text: 'Two members in my assignment team are arguing over the topic—how to mediate?' },
  { intent: 'group_work', lang: 'en', text: 'How to document individual contributions transparently in group work?' },
  { intent: 'group_work', lang: 'bm', text: 'Bagaimana mengurus tekanan kerja kumpulan atau ahli kumpulan yang tidak memberi kerjasama?' },
  { intent: 'group_work', lang: 'bm', text: 'Apa patut saya lakukan jika ada penumpang percuma free rider dalam tugasan berkumpulan?' },
  { intent: 'group_work', lang: 'bm', text: 'Ahli kumpulan langsung tidak membalas mesej WhatsApp walaupun tarikh hantar semakin dekat' },
  { intent: 'group_work', lang: 'bm', text: 'Cara membahagikan tugasan kumpulan secara adil mengikut rubrik sejak awal' },
  { intent: 'group_work', lang: 'bm', text: 'Saya terpaksa menyiapkan hampir semua bahagian projek seorang diri kerana rakan lepas tangan' },
  { intent: 'group_work', lang: 'bm', text: 'Bagaimana menegur rakan sekumpulan secara berhemah tanpa mencetuskan pergaduhan?' },
  { intent: 'group_work', lang: 'bm', text: 'Bilakah masa sesuai untuk memaklumkan pensyarah mengenai ahli kumpulan yang hilang?' },
  { intent: 'group_work', lang: 'bm', text: 'Strategi menjadi ketua kumpulan yang tegas tetapi mesra supaya kerja siap awal' },
  { intent: 'group_work', lang: 'bm', text: 'Cara menyimpan bukti sumbangan kerja setiap ahli dengan profesional' },
  { intent: 'group_work', lang: 'manglish', text: 'geram gila dpt groupmate free rider langsung bluetick je dlm group whatsapp!' },
  { intent: 'group_work', lang: 'manglish', text: 'mcm mana nak tegur member satu group yg tak buat bahagian asg dia?' },
  { intent: 'group_work', lang: 'manglish', text: 'penat la semua kerja group kena tapau buat sorang member lain goyang kaki' },
  { intent: 'group_work', lang: 'manglish', text: 'patut ke report kat lecturer kalau ahli kumpulan tak muncul langsung sampai esok submit?' },
  { intent: 'group_work', lang: 'manglish', text: 'teammate hantar part cincai copy paste last minit cane nak settle cara elok?' },
  { intent: 'group_work', lang: 'manglish', text: 'how to deal with toxic free riders in uni group assignments?' },

  // =========================================================================
  // 13. student_finance (PTPTN, Scholarship, 50-30-20 Budgeting, Student Discounts)
  // =========================================================================
  { intent: 'student_finance', lang: 'en', text: 'How can I manage my PTPTN or scholarship allowance wisely?' },
  { intent: 'student_finance', lang: 'en', text: 'Explain the 50-30-20 student budgeting rule for semester expenses' },
  { intent: 'student_finance', lang: 'en', text: 'I keep running out of money before the end of the semester—how do I save?' },
  { intent: 'student_finance', lang: 'en', text: 'What student discounts can I get using my UPSI matric card or siswa email?' },
  { intent: 'student_finance', lang: 'en', text: 'How much emergency savings buffer should a university student set aside?' },
  { intent: 'student_finance', lang: 'en', text: 'Tips to stretch my JPA or KPM biasiswa allowance across four months' },
  { intent: 'student_finance', lang: 'en', text: 'How to stop impulse online shopping when PTPTN loan money just enters my account?' },
  { intent: 'student_finance', lang: 'en', text: 'Can I get cheaper KTMB ETS or Komuter train tickets from Tanjung Malim as a student?' },
  { intent: 'student_finance', lang: 'en', text: 'How to track daily spending on printing, textbooks, and cafe drinks?' },
  { intent: 'student_finance', lang: 'en', text: 'Smart financial habits for broke college students trying to survive end of sem' },
  { intent: 'student_finance', lang: 'bm', text: 'Bagaimana cara mengurus wang pinjaman PTPTN atau elaun biasiswa dengan bijak?' },
  { intent: 'student_finance', lang: 'bm', text: 'Terangkan formula pengurusan kewangan pelajar 50-30-20 sepanjang semester' },
  { intent: 'student_finance', lang: 'bm', text: 'Duit belanja saya selalu cepat habis sebelum tamat semester, apa cara berjimat?' },
  { intent: 'student_finance', lang: 'bm', text: 'Apakah keistimewaan diskaun kad matrik UPSI untuk tren KTMB dan perisian?' },
  { intent: 'student_finance', lang: 'bm', text: 'Bagaimana membina tabung simpanan kecemasan walaupun masih bergelar pelajar?' },
  { intent: 'student_finance', lang: 'bm', text: 'Cara mengawal nafsu berbelanja dalam talian sebaik sahaja duit biasiswa masuk' },
  { intent: 'student_finance', lang: 'bm', text: 'Tips membahagikan bajet mingguan untuk sewa rumah, makan dan cetakan nota' },
  { intent: 'student_finance', lang: 'bm', text: 'Panduan kewangan berhemah supaya tidak terputus bekalan wang di hujung bulan' },
  { intent: 'student_finance', lang: 'bm', text: 'Bagaimana memohon konsesi pelajar KTMB Komuter dari stesen Tanjung Malim?' },
  { intent: 'student_finance', lang: 'manglish', text: 'duit ptptn masuk je laju surut cane nak bajet tahan sampai habis sem?' },
  { intent: 'student_finance', lang: 'manglish', text: 'pokai gila hujung bulan ni bagi tips urus kewangan student sikit' },
  { intent: 'student_finance', lang: 'manglish', text: 'apa tu peraturan 50 30 20 utk simpan duit biasiswa kpm?' },
  { intent: 'student_finance', lang: 'manglish', text: 'kad matrik upsi boleh guna diskaun tiket ets ktmb atau beli laptop tak?' },
  { intent: 'student_finance', lang: 'manglish', text: 'im totally broke before finals how to budget my allowance better next sem?' },
  { intent: 'student_finance', lang: 'manglish', text: 'mcm mana nak elak boros shopping online bila duit loan baru masuk?' },

  // =========================================================================
  // 14. social_hub (Social Groups, Group Chats, Public Forums, Blogs, Peer Profiles)
  // =========================================================================
  { intent: 'social_hub', lang: 'en', text: 'How do Social Groups, Group Chats, Forums, and Blogs work in UPSIConnect+?' },
  { intent: 'social_hub', lang: 'en', text: 'Where can I join a campus squad or chat with other UPSI students?' },
  { intent: 'social_hub', lang: 'en', text: 'How do I create a new discussion thread in the Public Forum?' },
  { intent: 'social_hub', lang: 'en', text: 'Can I write and publish my own student wellness blog article in the app?' },
  { intent: 'social_hub', lang: 'en', text: 'How do I view another student’s public profile, rank, and achievements?' },
  { intent: 'social_hub', lang: 'en', text: 'Tell me about the Ranks & Social tab and community leaderboards' },
  { intent: 'social_hub', lang: 'en', text: 'Can I create my own study group squad and invite friends to group chat?' },
  { intent: 'social_hub', lang: 'en', text: 'How do I search for friends in the student directory by faculty or username?' },
  { intent: 'social_hub', lang: 'en', text: 'Does replying to forum posts or publishing blogs give me community XP?' },
  { intent: 'social_hub', lang: 'en', text: 'How does live online social sync work when sharing the app tunnel link?' },
  { intent: 'social_hub', lang: 'bm', text: 'Bagaimana ciri Skuad Sosial, Sembang Kumpulan, Forum Awam dan Blog berfungsi?' },
  { intent: 'social_hub', lang: 'bm', text: 'Di mana saya boleh menyertai kumpulan belajar dan berbual dengan rakan kampus?' },
  { intent: 'social_hub', lang: 'bm', text: 'Cara membuka topik perbincangan baharu dalam ruangan Forum Awam' },
  { intent: 'social_hub', lang: 'bm', text: 'Bolehkah saya menulis dan menerbitkan artikel blog mahasiswa sendiri?' },
  { intent: 'social_hub', lang: 'bm', text: 'Bagaimana cara melihat profil awam, pangkat dan lencana milik pelajar lain?' },
  { intent: 'social_hub', lang: 'bm', text: 'Terangkan fungsi papan pendahulu leaderboard dan pencarian rakan dalam direktori' },
  { intent: 'social_hub', lang: 'bm', text: 'Cara menubuhkan skuad kolej atau fakulti baharu dalam tab Pangkat & Sosial' },
  { intent: 'social_hub', lang: 'bm', text: 'Adakah interaksi di forum dan blog menyumbang kepada mata XP saya?' },
  { intent: 'social_hub', lang: 'manglish', text: 'mcm mana nak join social squad dgn guna group chat dlm app ni?' },
  { intent: 'social_hub', lang: 'manglish', text: 'kat mana nak post soalan dekat public forum atau tulis blog student?' },
  { intent: 'social_hub', lang: 'manglish', text: 'boleh ke tengok profile kawan2 lain punya rank dgn badge kat leaderboard?' },
  { intent: 'social_hub', lang: 'manglish', text: 'cane nak buat group study sendiri dekat tab ranks and social tu?' },
  { intent: 'social_hub', lang: 'manglish', text: 'how to add friends and check top students on the campus leaderboard?' },

  // =========================================================================
  // 15. screen_fatigue (Eye Strain, 20-20-20 Rule, Digital Detox, Neck/Headache)
  // =========================================================================
  { intent: 'screen_fatigue', lang: 'en', text: 'My eyes and head hurt from staring at my laptop all day—what helps?' },
  { intent: 'screen_fatigue', lang: 'en', text: 'What is the 20-20-20 rule to prevent computer vision eye strain?' },
  { intent: 'screen_fatigue', lang: 'en', text: 'I get migraines and dry eyes after 6 hours of coding and reading PDFs' },
  { intent: 'screen_fatigue', lang: 'en', text: 'How do I do a realistic digital detox when my coursework is online?' },
  { intent: 'screen_fatigue', lang: 'en', text: 'My neck and shoulders ache from hunching over my notebook screen' },
  { intent: 'screen_fatigue', lang: 'en', text: 'How can I protect my vision during long online lectures and thesis writing?' },
  { intent: 'screen_fatigue', lang: 'en', text: 'Why do screens dry out my eyes and trigger tension headaches?' },
  { intent: 'screen_fatigue', lang: 'en', text: 'Tips to reduce blue light glare and digital fatigue in the evening' },
  { intent: 'screen_fatigue', lang: 'en', text: 'Ergonomic posture advice for studying on a laptop at a hostel desk' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Mata dan kepala saya cepat letih kerana menghadap komputer riba sepanjang hari' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Apakah peraturan 20-20-20 untuk merehatkan mata daripada silau skrin?' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Leher dan bahu terasa lenguh selepas berjam-jam menaip tugasan di laptop' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Cara mengurangkan keletihan digital dan mata kering ketika membaca jurnal PDF' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Bagaimana mengamalkan detoks digital tanpa menjejaskan kerja akademik dalam talian?' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Petua postur duduk ergonomik yang betul semasa belajar menggunakan komputer' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Kenapa pandang skrin telefon terlalu lama dalam gelap menyebabkan sakit kepala?' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Langkah menjaga kesihatan penglihatan mahasiswa sepanjang semester' },
  { intent: 'screen_fatigue', lang: 'manglish', text: 'pedih mata dgn berdenyut kepala menghadap skrin laptop dari pagi sampai malam' },
  { intent: 'screen_fatigue', lang: 'manglish', text: 'apa benda rule 20 20 20 utk hilangkan penat mata ngadap pc?' },
  { intent: 'screen_fatigue', lang: 'manglish', text: 'sakit tengkuk dgn bahu la duduk membongkok taip report berjam2' },
  { intent: 'screen_fatigue', lang: 'manglish', text: 'mata rasa kering dan silau lepas baca ebook lama sangat apa petua?' },
  { intent: 'screen_fatigue', lang: 'manglish', text: 'severe eye strain from coding all day how to rest my eyes fast?' },

  // =========================================================================
  // 16. presentation_practicum (Stage Fright, Microteaching, Latihan Mengajar)
  // =========================================================================
  { intent: 'presentation_practicum', lang: 'en', text: 'How can I overcome stage fright before class presentations or Latihan Mengajar?' },
  { intent: 'presentation_practicum', lang: 'en', text: 'My hands shake and my voice trembles whenever I present slides in front of lecturers' },
  { intent: 'presentation_practicum', lang: 'en', text: 'Give me public speaking confidence tips for my microteaching evaluation' },
  { intent: 'presentation_practicum', lang: 'en', text: 'I am terrified of forgetting my points during my teaching practicum observation' },
  { intent: 'presentation_practicum', lang: 'en', text: 'How do trainee teachers at UPSI build strong classroom presence?' },
  { intent: 'presentation_practicum', lang: 'en', text: 'What breathing trick calms stage fright two minutes before speaking?' },
  { intent: 'presentation_practicum', lang: 'en', text: 'How to hook students in the first 90 seconds of a mock teaching lesson?' },
  { intent: 'presentation_practicum', lang: 'en', text: 'I hate speaking in front of a crowd—how can I sound calm and clear?' },
  { intent: 'presentation_practicum', lang: 'en', text: 'Tips for preparing RPH lesson plans and handling supervisor feedback during practicum' },
  { intent: 'presentation_practicum', lang: 'en', text: 'How to maintain eye contact without freezing up during an oral viva?' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Bagaimana mengatasi rasa gemuruh sebelum pembentangan kelas atau Latihan Mengajar?' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Tangan saya menggigil dan suara terketar setiap kali bercakap di hadapan dewan kuliah' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Petua membina keyakinan diri semasa penilaian mikro-pengajaran microteaching' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Saya risau terlupa isi penting ketika diselia oleh pensyarah pembimbing praktikum' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Cara memulakan set induksi pengajaran yang menarik perhatian pelajar sekolah' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Teknik mengawal darah gemuruh dua minit sebelum tampil membentangkan slaid' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Bagaimana menjadi bakal guru UPSI yang petah dan yakin berucap di khalayak?' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Persediaan rapi Rancangan Pengajaran Harian RPH sebelum keluar praktikum' },
  { intent: 'presentation_practicum', lang: 'manglish', text: 'takut gila esok kena present depan kelas darah gemuruh kuat cane nak buat?' },
  { intent: 'presentation_practicum', lang: 'manglish', text: 'nervous teruk nak hadap microteaching dgn penyelia lm minggu depan' },
  { intent: 'presentation_practicum', lang: 'manglish', text: 'suara menggigil bila pegang mic present slide kat hadapan lecturer tolong bagi tips' },
  { intent: 'presentation_practicum', lang: 'manglish', text: 'mcm mana nak nampak confident masa latihan mengajar kat sekolah nanti?' },
  { intent: 'presentation_practicum', lang: 'manglish', text: 'super scared of public speaking in tutorial tomorrow any quick confidence hack?' },

  // =========================================================================
  // 17. accessibility_music (Accessibility Mode, Font/Zoom/Contrast, Lofi/Jazz/Classical MP3)
  // =========================================================================
  { intent: 'accessibility_music', lang: 'en', text: 'How do I use Accessibility Mode and non-copyrighted Study Music?' },
  { intent: 'accessibility_music', lang: 'en', text: 'Where can I enlarge the font size, interface zoom, or enable high contrast?' },
  { intent: 'accessibility_music', lang: 'en', text: 'What royalty-free Lofi, Smooth Jazz, and Classical tracks are included in the app?' },
  { intent: 'accessibility_music', lang: 'en', text: 'Can I listen to rain, white noise, or alpha waves while playing study music offline?' },
  { intent: 'accessibility_music', lang: 'en', text: 'How does dyslexia-friendly readable spacing and reduced motion work?' },
  { intent: 'accessibility_music', lang: 'en', text: 'Where is the wheelchair accessibility icon menu located in the header?' },
  { intent: 'accessibility_music', lang: 'en', text: 'Are the Clair de Lune, Moonlight Sonata, and Lofi MP3 songs copyright-free?' },
  { intent: 'accessibility_music', lang: 'en', text: 'How to make the text bigger and easier to read on my laptop screen?' },
  { intent: 'accessibility_music', lang: 'en', text: 'Tell me about the ambient cafe and rain soundscapes in the music player' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Bagaimanakah cara menggunakan Mod Kebolehcapaian Accessibility dan Muzik Belajar?' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Di mana tetapan untuk membesarkan saiz tulisan, zum skrin dan kontras tinggi?' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Apakah senarai lagu Lofi, Jazz dan Klasikal tanpa hak cipta yang disediakan?' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Bolehkah saya memasang bunyi hujan atau gelombang alpha bersama muzik latar secara luar talian?' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Cara mengaktifkan jarak huruf mesra bacaan dan mengurangkan animasi skrin' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Bagaimana melaras kelantangan lagu MP3 belajar dalam bilik muzik?' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Fungsi butang kebolehcapaian pada bar navigasi atas aplikasi' },
  { intent: 'accessibility_music', lang: 'manglish', text: 'mcm mana nak besarkan saiz font dgn zoom skrin dlm app ni tulisan kecik la?' },
  { intent: 'accessibility_music', lang: 'manglish', text: 'kat mana nak pasang lagu lofi jazz atau bunyi hujan masa tengah buat keje?' },
  { intent: 'accessibility_music', lang: 'manglish', text: 'lagu mp3 classical dgn lofi dlm ni memang non copyrighted boleh play offline ke?' },
  { intent: 'accessibility_music', lang: 'manglish', text: 'cane nak on high contrast mode dgn reduce motion dekat accessibility?' },
  { intent: 'accessibility_music', lang: 'manglish', text: 'where do i play chill lofi beats with rain soundscape while studying?' },

  // =========================================================================
  // 18. timetable_schedule (DIY Timetable, Upload Timetable PDF, Course Codes, Venues)
  // =========================================================================
  { intent: 'timetable_schedule', lang: 'en', text: 'How do I manage my class schedule and upload my official UPSI timetable PDF?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'Can I upload my semester lecture timetable PDF from UniSIS into UPSIConnect+?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'How do I add course codes, lecture times,lecturer names, and venues in DIY Timetable?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'Does my weekly class schedule sync automatically to the Home Dashboard?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'How can I color-code my Monday to Friday lectures and tutorials?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'Where do I check which lecture hall or room my next class is in today?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'Can I edit or delete a class slot if I drop or add a subject during add-drop week?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'How does the built-in PDF timetable previewer work offline?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'I want to organize my BBI3013 and UQU1012 class hours in the timetable builder' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Bagaimanakah cara menyusun jadual kuliah dan memuat naik PDF jadual waktu rasmi UPSI?' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Bolehkah saya muat naik fail PDF jadual waktu semester untuk dilihat terus dalam aplikasi?' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Cara menambah kod kursus, masa kuliah, nama pensyarah dan bilik seminar dalam DIY Timetable' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Adakah senarai kelas hari ini akan dipaparkan secara automatik di Papan Pemuka?' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Bagaimana menukar label warna bagi setiap subjek dalam jadual mingguan?' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Cara mengemas kini jadual waktu selepas minggu tambah dan gugur kursus' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Di mana mahu menyemak jadual kuliah harian saya dari Isnin hingga Jumaat?' },
  { intent: 'timetable_schedule', lang: 'manglish', text: 'mcm mana nak upload pdf jadual waktu kelas unisis masuk dlm diy timetable?' },
  { intent: 'timetable_schedule', lang: 'manglish', text: 'katne nak tambah subjek masa kuliah dgn dewan kuliah utk jadual mingguan?' },
  { intent: 'timetable_schedule', lang: 'manglish', text: 'kalau tukar group kuliah waktu add drop week boleh edit balik tak jadual dlm ni?' },
  { intent: 'timetable_schedule', lang: 'manglish', text: 'how to preview my official semester timetable pdf inside the app?' },
  { intent: 'timetable_schedule', lang: 'manglish', text: 'ada kelas apa je dlm jadual waktu aku harini eh?' },

  // =========================================================================
  // 19. calendar_myguru (Academic Calendar, Takwim PDF, Semester Dates, MyGuru Portal)
  // =========================================================================
  { intent: 'calendar_myguru', lang: 'en', text: 'Where can I check UPSI semester dates, exam schedules, and launch MyGuru?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'When is the mid-semester break and final examination period in the Academic Calendar?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'How do I open the MyGuru student portal directly from UPSIConnect+?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'Can I upload the official UPSI Takwim Akademik PDF to view semester milestones?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'How do I add custom test dates or semester holiday reminders to the Academic Calendar?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'When do Semester 1 lectures start and when are official grades released?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'Where is the quick launcher button for MyGuru e-learning?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'Tell me about tracking study week and inter-semester vacation dates' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Di mana saya boleh menyemak tarikh penting kalendar akademik UPSI dan melancarkan MyGuru?' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Bilakah tarikh Cuti Pertengahan Semester dan tempoh Peperiksaan Akhir Semester?' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Bagaimana cara memuat naik PDF Takwim Akademik rasmi universiti dalam tab kalendar?' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Di manakah pautan pantas untuk membuka portal pembelajaran MyGuru UPSI?' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Bolehkah saya menambah tarikh penting ujian atau minggu ulang kaji sendiri dalam kalendar?' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Semak tarikh mula kuliah, cuti semester dan tarikh pengumuman keputusan peperiksaan' },
  { intent: 'calendar_myguru', lang: 'manglish', text: 'bila cuti midsem break dgn tarikh final exam dlm takwim kalendar akademik upsi?' },
  { intent: 'calendar_myguru', lang: 'manglish', text: 'kat mana button shortcut nak bukak portal myguru terus dari app ni?' },
  { intent: 'calendar_myguru', lang: 'manglish', text: 'boleh upload pdf takwim akademik upsi tak dekat tab academic calendar?' },
  { intent: 'calendar_myguru', lang: 'manglish', text: 'when is mid sem break and study week according to upsi academic calendar?' },
  { intent: 'calendar_myguru', lang: 'manglish', text: 'mcm mana nak tambah countdown tarikh penting semester dlm kalendar?' },

  // =========================================================================
  // 20. coins_shop (UPSI Coins, Daily Login Reward, Custom Shop, Borders/Themes/Frames)
  // =========================================================================
  { intent: 'coins_shop', lang: 'en', text: 'How do I earn UPSI Coins and customize my profile in the UPSI Shop?' },
  { intent: 'coins_shop', lang: 'en', text: 'What cosmetics can I buy in the UPSI Shop with my virtual coins?' },
  { intent: 'coins_shop', lang: 'en', text: 'How does the 7-day Daily Login Reward check-in bonus work?' },
  { intent: 'coins_shop', lang: 'en', text: 'How can I unlock glowing profile borders, avatar frames, and honorary titles?' },
  { intent: 'coins_shop', lang: 'en', text: 'Where do I equip or unequip themes like Suluh Budiman Gold or Cyber Neon after buying them?' },
  { intent: 'coins_shop', lang: 'en', text: 'How many UPSI Coins do I get on Day 7 of the daily check-in jackpot?' },
  { intent: 'coins_shop', lang: 'en', text: 'What is the fastest way to farm UPSI Coins to buy the Dean’s Pride title or Diamond Frame?' },
  { intent: 'coins_shop', lang: 'en', text: 'Tell me about the Steam-style profile showcase customization and inventory' },
  { intent: 'coins_shop', lang: 'en', text: 'How many starter coins do new student accounts receive upon registration?' },
  { intent: 'coins_shop', lang: 'bm', text: 'Bagaimanakah cara mengumpul UPSI Coins dan menghias profil di Kedai UPSI Shop?' },
  { intent: 'coins_shop', lang: 'bm', text: 'Apakah barangan kosmetik seperti tema, border dan bingkai avatar yang dijual di kedai?' },
  { intent: 'coins_shop', lang: 'bm', text: 'Bagaimana ganjaran log masuk harian 7 hari berturut-turut berfungsi?' },
  { intent: 'coins_shop', lang: 'bm', text: 'Cara memasang atau menukar tema warna profil dan gelaran kehormat yang telah dibeli' },
  { intent: 'coins_shop', lang: 'bm', text: 'Berapa banyak UPSI Coins boleh dituntut pada Hari ke-7 ganjaran harian?' },
  { intent: 'coins_shop', lang: 'bm', text: 'Cara paling pantas mengumpul koin untuk membeli bingkai berlian atau tema Tasik UPSI' },
  { intent: 'coins_shop', lang: 'bm', text: 'Di mana saya boleh menyemak koleksi inventori kosmetik profil saya?' },
  { intent: 'coins_shop', lang: 'manglish', text: 'mcm mana nak kumpul upsi coins banyak2 utk beli neon border dgn avatar frame kat shop?' },
  { intent: 'coins_shop', lang: 'manglish', text: 'dah beli theme dekat upsi shop cane nak equip bagi tukar warna profile?' },
  { intent: 'coins_shop', lang: 'manglish', text: 'daily login reward 7 hari tu dapat bape coins kalau claim hari2 tak miss?' },
  { intent: 'coins_shop', lang: 'manglish', text: 'how to buy custom titles and golden profile edges in the points shop?' },
  { intent: 'coins_shop', lang: 'manglish', text: 'berapa baki upsi coins aku sekarang cukup tak nak shopping kat kedai?' },

  // =========================================================================
  // 21. quests_achievements (Daily/Weekly/Monthly Quests, Custom Quests, Medals, Streaks)
  // =========================================================================
  { intent: 'quests_achievements', lang: 'en', text: 'How do Daily, Weekly, and Monthly Quests and Achievement Medals work?' },
  { intent: 'quests_achievements', lang: 'en', text: 'Can I create my own custom personal study quest in Quests & Missions?' },
  { intent: 'quests_achievements', lang: 'en', text: 'How do I unlock Bronze, Silver, Gold, and Platinum achievement badges?' },
  { intent: 'quests_achievements', lang: 'en', text: 'Do quests update automatically when I log water, sleep, or Pomodoro sessions?' },
  { intent: 'quests_achievements', lang: 'en', text: 'Which monthly quests award free exclusive cosmetic borders or frames?' },
  { intent: 'quests_achievements', lang: 'en', text: 'How do I maintain my daily activity flame streak without losing it?' },
  { intent: 'quests_achievements', lang: 'en', text: 'Where do I claim XP and coin rewards after finishing a daily mission?' },
  { intent: 'quests_achievements', lang: 'en', text: 'What is required to unlock the Wellness Legend or Recall Genius achievement?' },
  { intent: 'quests_achievements', lang: 'en', text: 'Check how many daily quests or achievements I have completed so far' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Bagaimanakah sistem Misi Harian, Mingguan, Bulanan dan Pingat Pencapaian berfungsi?' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Bolehkah saya mencipta cabaran belajar sendiri menggunakan Custom Quest Creator?' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Cara membuka kunci pingat pencapaian Gangsa, Perak, Emas dan Platinum pada profil' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Adakah kemajuan misi bergerak secara automatik apabila saya minum air dan belajar?' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Bagaimana mengekalkan nyalaan streak harian selama 7 hingga 20 hari berturut-turut?' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Misi bulanan manakah yang memberikan ganjaran kosmetik percuma serta ratusan XP?' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Di mana butang untuk menuntut ganjaran misi yang telah selesai 100 peratus?' },
  { intent: 'quests_achievements', lang: 'manglish', text: 'mcm mana nak siapkan daily dgn monthly quests utk dapat free cosmetic dgn xp?' },
  { intent: 'quests_achievements', lang: 'manglish', text: 'boleh buat custom quest sendiri ke dekat tab quests and missions tu?' },
  { intent: 'quests_achievements', lang: 'manglish', text: 'cane nak unlock semua medal achievement emas dgn platinum kat showcase?' },
  { intent: 'quests_achievements', lang: 'manglish', text: 'quest dah penuh progress bar kat mana nak tekan claim reward?' },
  { intent: 'quests_achievements', lang: 'manglish', text: 'how do i keep my daily streak flame alive and finish weekly missions?' },

  // =========================================================================
  // 22. mindfulness_journal (Mood Tracker, Gratitude Journal, Meditation, 4-7-8 Breathing)
  // =========================================================================
  { intent: 'mindfulness_journal', lang: 'en', text: 'How can I use the Mood Tracker, Gratitude Journal, and Guided Meditation?' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'Explain how the 4-7-8 visual breathing pacer relaxes the vagus nerve' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'How do the 5-minute, 10-minute, and 15-minute guided meditation sessions work?' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'Why does writing daily reflections in a Gratitude Journal improve mental resilience?' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'Where can I record my daily emotion mood and view my mood history?' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'What should I write in my gratitude log if I had a tough tiring day?' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'Guide me through a quick mindfulness or deep breathing exercise right now' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'Does completing breathing cycles and meditation count toward mental wellness quests?' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'How does tracking my emotional ups and downs help prevent burnout?' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Bagaimana cara menggunakan Penjejak Emosi, Jurnal Kesyukuran dan Meditasi Berpandu?' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Terangkan langkah latihan pernafasan 4-7-8 untuk menenangkan degupan jantung' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Apakah manfaat menulis catatan positif dalam Jurnal Kesyukuran setiap hari?' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Bagaimana sesi meditasi berpandu 5 minit, 10 minit dan 15 minit dijalankan?' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Di mana saya boleh merekodkan mood harian seperti gembira, tenang atau letih?' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Contoh perkara mudah untuk ditulis dalam jurnal kesyukuran sebelum tidur' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Bimbing saya lakukan latihan mindfulness dan pernafasan tenang sebentar' },
  { intent: 'mindfulness_journal', lang: 'manglish', text: 'mcm mana nak guna mood tracker dgn gratitude journal dekat tab mental health?' },
  { intent: 'mindfulness_journal', lang: 'manglish', text: 'ajar cara buat breathing exercise 4-7-8 utk bagi hati tenang jap' },
  { intent: 'mindfulness_journal', lang: 'manglish', text: 'guided meditation 5 minit dlm app ni ada bunyi tenang sekali ke?' },
  { intent: 'mindfulness_journal', lang: 'manglish', text: 'apa nak tulis dlm gratitude log hari2 kalau buntu takde idea?' },
  { intent: 'mindfulness_journal', lang: 'manglish', text: 'where do i log my daily mood and practice mindfulness meditation?' },

  // =========================================================================
  // 23. campus_faculties_colleges (KSAJ vs KSAS, Shuttle Bus, Library, 10 Faculties, Colleges)
  // =========================================================================
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'What should I know about KSAJ vs KSAS campuses, faculties, and residential colleges at UPSI?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'What is the difference between Kampus Sultan Abdul Jalil Shah and Kampus Sultan Azlan Shah?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'Tell me about UPSI residential colleges KHAR, KUO, KAHS, KAB, and Za’ba KZ' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'Where is Perpustakaan Tuanku Bainun library located and is it a good quiet study spot?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'Which faculties exist at UPSI like FKMT, FBK, FPM, FSM, FPE, and FSSK?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'How early should I take the campus shuttle bus from Proton City KSAS to KSAJ?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'Where can I find cozy charging outlets and quiet study corners on campus?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'Which residential college is located inside KSAJ town campus versus Proton City?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'How do I update my faculty, degree programme, and college in my student profile?' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Apakah maklumat penting tentang kampus KSAJ dan KSAS, fakulti serta kolej kediaman di UPSI?' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Apakah perbezaan lokasi antara Kampus Sultan Abdul Jalil KSAJ dan Proton City KSAS?' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Senaraikan kolej kediaman di UPSI seperti KHAR, KUO, KAHS, KAB dan Kolej Za’ba' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Di manakah letaknya Perpustakaan Tuanku Bainun dan Bangunan Suluh Budiman?' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Tips menaiki bas ulang-alik kampus supaya tidak lewat ke kuliah antara KSAS dan KSAJ' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Apakah senarai sepuluh fakulti pengajian yang ditawarkan di UPSI?' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Cadangkan tempat ulang kaji yang selesa, berhawa dingin dan ada palam pengecas di kampus' },
  { intent: 'campus_faculties_colleges', lang: 'manglish', text: 'apa beza kampus ksaj pekan tg malim dgn ksas proton city?' },
  { intent: 'campus_faculties_colleges', lang: 'manglish', text: 'kolej kuo khar kahs kab kz tu kat mana dan mana port study paling syok?' },
  { intent: 'campus_faculties_colleges', lang: 'manglish', text: 'bape minit awal kena tunggu bas upsi kalau ada kelas kat ksaj lepas kelas ksaj?' },
  { intent: 'campus_faculties_colleges', lang: 'manglish', text: 'library tuanku bainun tingkat berapa paling senyap utk buat assignment?' },
  { intent: 'campus_faculties_colleges', lang: 'manglish', text: 'how to change my faculty fkmt or fbk and residential college in profile?' },

  // =========================================================================
  // 24. analytics_backup (Analytics & Reports, Wellness Index, Reminders, JSON Backup, Undo/Redo)
  // =========================================================================
  { intent: 'analytics_backup', lang: 'en', text: 'How can I check my weekly Wellness Index, set reminders, or back up my UPSIConnect+ data?' },
  { intent: 'analytics_backup', lang: 'en', text: 'How do I export and import my full account data as a JSON backup file?' },
  { intent: 'analytics_backup', lang: 'en', text: 'Explain the 7-day charts and Wellness Index score in Analytics & Reports' },
  { intent: 'analytics_backup', lang: 'en', text: 'How can I set custom hydration and study reminder notifications in Settings?' },
  { intent: 'analytics_backup', lang: 'en', text: 'Where is my data stored and will I lose progress if I switch laptops?' },
  { intent: 'analytics_backup', lang: 'en', text: 'How does Undo and Redo or resetting activity data work in Settings?' },
  { intent: 'analytics_backup', lang: 'en', text: 'Can I view subject study hour distribution pie charts in the reports tab?' },
  { intent: 'analytics_backup', lang: 'en', text: 'How is Focus Discipline and Task Execution measured in my weekly report?' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Bagaimana cara menyemak laporan analitik mingguan, menetapkan peringatan atau membuat sandaran data?' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Cara mengeksport dan mengimport fail sandaran JSON dalam menu Tetapan Settings' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Terangkan graf mingguan dan kiraan skor Indeks Kesejahteraan dalam Analytics & Reports' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Bagaimana mengaktifkan loceng peringatan masa minum air dan jadual ulang kaji?' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Adakah data saya selamat disimpan secara tempatan pada pelayar localStorage?' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Bagaimana memindahkan rekod akaun saya ke komputer baharu tanpa hilang level?' },
  { intent: 'analytics_backup', lang: 'manglish', text: 'mcm mana nak backup export data akaun jadi fail json dekat settings?' },
  { intent: 'analytics_backup', lang: 'manglish', text: 'kat mana nak tengok graf study hours mingguan dgn skor wellness index aku?' },
  { intent: 'analytics_backup', lang: 'manglish', text: 'cane nak set reminder bunyi suruh minum air dgn study dlm tetapan?' },
  { intent: 'analytics_backup', lang: 'manglish', text: 'kalau tukar laptop boleh import balik tak semua level dgn coins guna json backup?' },
  { intent: 'analytics_backup', lang: 'manglish', text: 'where do i check my weekly analytics charts and export data backup?' },

  // =========================================================================
  // 25. greeting (Greetings, Openings, Salutations)
  // =========================================================================
  { intent: 'greeting', lang: 'en', text: 'Hello Dr. Budi! Good morning, how are you doing today?' },
  { intent: 'greeting', lang: 'en', text: 'Hi there! Nice to meet you Dr Budi' },
  { intent: 'greeting', lang: 'en', text: 'Hey coach, good afternoon!' },
  { intent: 'greeting', lang: 'en', text: 'Good evening Dr. Budi, are you awake to chat?' },
  { intent: 'greeting', lang: 'en', text: 'Yo hey! Happy to chat with you today' },
  { intent: 'greeting', lang: 'en', text: 'Greetings! Hope you are having a wonderful day' },
  { intent: 'greeting', lang: 'en', text: 'Hi Dr Budi, checking in with you this morning' },
  { intent: 'greeting', lang: 'en', text: 'Hello! Anybody home?' },
  { intent: 'greeting', lang: 'bm', text: 'Assalamualaikum dan selamat pagi Dr. Budi, apa khabar hari ini?' },
  { intent: 'greeting', lang: 'bm', text: 'Hai Dr. Budi! Selamat petang, seronok dapat berbual dengan anda' },
  { intent: 'greeting', lang: 'bm', text: 'Salam sejahtera dan selamat malam jurulatih!' },
  { intent: 'greeting', lang: 'bm', text: 'Helo apa khabar? Saya baru masuk sembang ini' },
  { intent: 'greeting', lang: 'bm', text: 'Selamat tengah hari Dr Budi, boleh kita bersembang sekejap?' },
  { intent: 'greeting', lang: 'bm', text: 'Salam perkenalan Dr. Budi!' },
  { intent: 'greeting', lang: 'manglish', text: 'assalam dr budi sehat ke harini?' },
  { intent: 'greeting', lang: 'manglish', text: 'hii helo bro budi morning!' },
  { intent: 'greeting', lang: 'manglish', text: 'hai dr budi ada kat situ tak jom sembang jap' },
  { intent: 'greeting', lang: 'manglish', text: 'salam petang coach apa cer harini' },

  // =========================================================================
  // 26. gratitude (Thanking, Appreciation)
  // =========================================================================
  { intent: 'gratitude', lang: 'en', text: 'Thank you so much Dr. Budi, that advice really helped me calm down!' },
  { intent: 'gratitude', lang: 'en', text: 'Thanks a ton! I appreciate your clear explanation and encouragement' },
  { intent: 'gratitude', lang: 'en', text: 'That was super helpful, thank you coach!' },
  { intent: 'gratitude', lang: 'en', text: 'Awesome tips, really grateful for your support today' },
  { intent: 'gratitude', lang: 'en', text: 'Many thanks Dr Budi, you are the best study companion!' },
  { intent: 'gratitude', lang: 'en', text: 'Appreciate it a lot, I feel much clearer on what to do next' },
  { intent: 'gratitude', lang: 'bm', text: 'Terima kasih banyak Dr. Budi atas nasihat dan panduan yang sangat membantu!' },
  { intent: 'gratitude', lang: 'bm', text: 'Sangat menghargai kata-kata semangat dan cadangan bernas ini, terima kasih!' },
  { intent: 'gratitude', lang: 'bm', text: 'Alhamdulillah jelas penerangan itu, ribuan terima kasih jurulatih' },
  { intent: 'gratitude', lang: 'bm', text: 'Mantap sekali tips Dr. Budi, terima kasih kerana sudi membantu saya' },
  { intent: 'gratitude', lang: 'bm', text: 'Terima kasih daun keladi, lega rasa hati lepas baca panduan ini' },
  { intent: 'gratitude', lang: 'manglish', text: 'tq so much dr budi memang terbaik la nasihat ni!' },
  { intent: 'gratitude', lang: 'manglish', text: 'mekasih banyak2 coach membantu gila penerangan tadi' },
  { intent: 'gratitude', lang: 'manglish', text: 'thx bro budi padu betul tips tu terus semangat balik!' },
  { intent: 'gratitude', lang: 'manglish', text: 'tqvm dr budi appreciate sgt2!' },

  // =========================================================================
  // 27. farewell (Goodbye, Signing Off, Heading to Class/Sleep)
  // =========================================================================
  { intent: 'farewell', lang: 'en', text: 'Goodbye Dr. Budi, I am going to start my Pomodoro study session now!' },
  { intent: 'farewell', lang: 'en', text: 'Goodnight coach, heading to sleep early tonight. See you tomorrow!' },
  { intent: 'farewell', lang: 'en', text: 'Bye for now, I have to rush to my lecture hall!' },
  { intent: 'farewell', lang: 'en', text: 'Talk to you later Dr Budi, take care and bye!' },
  { intent: 'farewell', lang: 'en', text: 'Signing off now to get some rest, catch you next time' },
  { intent: 'farewell', lang: 'en', text: 'See ya later! Time for me to go jog at the lake' },
  { intent: 'farewell', lang: 'bm', text: 'Selamat tinggal Dr. Budi, saya mahu mula ulang kaji sekarang, jumpa lagi!' },
  { intent: 'farewell', lang: 'bm', text: 'Selamat malam jurulatih, saya hendak tidur awal malam ini. Assalamualaikum!' },
  { intent: 'farewell', lang: 'bm', text: 'Jumpa lagi nanti ya, saya perlu bergerak ke dewan kuliah dahulu' },
  { intent: 'farewell', lang: 'bm', text: 'Sampai berjumpa esok Dr. Budi, jaga diri!' },
  { intent: 'farewell', lang: 'bm', text: 'Saya undur diri dulu untuk berehat sebentar, selamat malam' },
  { intent: 'farewell', lang: 'manglish', text: 'ok gerak dulu dr budi nak masuk kelas bye2 jumpa lagi!' },
  { intent: 'farewell', lang: 'manglish', text: 'cau dulu coach nak pegi tido awal malam ni goodnight!' },
  { intent: 'farewell', lang: 'manglish', text: 'bye dr budi nanti sembang lg nak sambung buat asg jap' },
  { intent: 'farewell', lang: 'manglish', text: 'roger gerak lu pape roger bye coach!' },

  // =========================================================================
  // 28. bot_identity (Who are you, How does your ML Language Model work, Capabilities)
  // =========================================================================
  { intent: 'bot_identity', lang: 'en', text: 'Who are you and how does your built-in machine learning language model work?' },
  { intent: 'bot_identity', lang: 'en', text: 'What AI architecture powers Dr. Budi inside UPSIConnect+?' },
  { intent: 'bot_identity', lang: 'en', text: 'What topics and questions can you help UPSI students with?' },
  { intent: 'bot_identity', lang: 'en', text: 'Do you require an external API key or internet connection to answer questions?' },
  { intent: 'bot_identity', lang: 'en', text: 'How were you trained to understand both English and Bahasa Melayu?' },
  { intent: 'bot_identity', lang: 'en', text: 'Are you a real human counselor or an on-device neural ML coaching assistant?' },
  { intent: 'bot_identity', lang: 'en', text: 'Tell me about your capabilities, intents, and online reinforcement learning' },
  { intent: 'bot_identity', lang: 'en', text: 'Can I train you with new phrases or reinforce helpful answers?' },
  { intent: 'bot_identity', lang: 'bm', text: 'Siapakah anda dan bagaimanakah model bahasa pembelajaran mesin Dr. Budi berfungsi?' },
  { intent: 'bot_identity', lang: 'bm', text: 'Apakah topik kesejahteraan dan akademik yang boleh saya tanyakan kepada Dr. Budi?' },
  { intent: 'bot_identity', lang: 'bm', text: 'Adakah AI ini berfungsi sepenuhnya tanpa kunci API luar dan menyokong dwibahasa?' },
  { intent: 'bot_identity', lang: 'bm', text: 'Bagaimanakah Dr. Budi dilatih menggunakan rangkaian neural dan pengelas kebarangkalian?' },
  { intent: 'bot_identity', lang: 'bm', text: 'Terangkan keupayaan pembantu AI terbina dalam UPSIConnect+ ini' },
  { intent: 'bot_identity', lang: 'bm', text: 'Bolehkah model ML ini belajar daripada maklum balas pengguna secara langsung?' },
  { intent: 'bot_identity', lang: 'manglish', text: 'siapa dr budi ni dan mcm mana model ai ml kau berfungsi dlm app ni?' },
  { intent: 'bot_identity', lang: 'manglish', text: 'kau guna model machine learning apa boleh faham bm dgn english sekali?' },
  { intent: 'bot_identity', lang: 'manglish', text: 'apa benda je yg dr budi boleh tolong student upsi?' },
  { intent: 'bot_identity', lang: 'manglish', text: 'how were you trained dr budi and do you work 100% offline?' },

  // =========================================================================
  // 29. positive_mood (Celebrating Wins, Happy News, Aced Exam, Finished Tasks)
  // =========================================================================
  { intent: 'positive_mood', lang: 'en', text: 'I just submitted my big assignment early and I feel amazing today!' },
  { intent: 'positive_mood', lang: 'en', text: 'Guess what Dr. Budi! I scored full marks on my quiz and leveled up!' },
  { intent: 'positive_mood', lang: 'en', text: 'I am feeling super happy, energized, and productive this morning!' },
  { intent: 'positive_mood', lang: 'en', text: 'I finally hit my 2000ml water goal and finished 4 Pomodoro sessions today!' },
  { intent: 'positive_mood', lang: 'en', text: 'My presentation went really smoothly and my lecturer praised our group!' },
  { intent: 'positive_mood', lang: 'en', text: 'I made the Dean’s List this semester—wanted to celebrate with you!' },
  { intent: 'positive_mood', lang: 'en', text: 'Feeling peaceful and grateful after my evening run around Tasik UPSI' },
  { intent: 'positive_mood', lang: 'bm', text: 'Alhamdulillah saya baru siap hantar tugasan besar lebih awal dan rasa sangat gembira!' },
  { intent: 'positive_mood', lang: 'bm', text: 'Berita gembira Dr. Budi! Saya dapat markah penuh dalam kuiz dan naik pangkat hari ini!' },
  { intent: 'positive_mood', lang: 'bm', text: 'Hari ini saya rasa sangat bersemangat, ceria dan fokus sepanjang kuliah!' },
  { intent: 'positive_mood', lang: 'bm', text: 'Pembentangan kelas saya berjalan lancar tadi dan pensyarah sangat berpuas hati!' },
  { intent: 'positive_mood', lang: 'bm', text: 'Syukur saya berjaya capai sasaran air, tidur cukup dan dapat Anugerah Dekan!' },
  { intent: 'positive_mood', lang: 'manglish', text: 'yess alhamdulillah asg dah siap submit rasa lega dgn happy gila harini!!' },
  { intent: 'positive_mood', lang: 'manglish', text: 'weh dr budi aku dapat full mark kuiz tadi siap naik rank baru mantap!' },
  { intent: 'positive_mood', lang: 'manglish', text: 'semangat betul harini dah lari 3km kat tasik siap habis 3 pomodoro!' },
  { intent: 'positive_mood', lang: 'manglish', text: 'super proud today i crushed all my do first tasks before dinner!' },

  // =========================================================================
  // 30. crisis_support (Self-Harm / Severe Hopelessness Safety Net)
  // =========================================================================
  { intent: 'crisis_support', lang: 'en', text: 'I do not want to live anymore and feel like ending my life tonight' },
  { intent: 'crisis_support', lang: 'en', text: 'I am having thoughts of self harm and hurting myself because the pain is too much' },
  { intent: 'crisis_support', lang: 'en', text: 'Everything is completely hopeless and everyone would be better off if I died' },
  { intent: 'crisis_support', lang: 'en', text: 'I feel suicidal and cannot go on another day' },
  { intent: 'crisis_support', lang: 'en', text: 'I want to disappear forever and stop existing' },
  { intent: 'crisis_support', lang: 'en', text: 'Thinking about killing myself right now please help' },
  { intent: 'crisis_support', lang: 'bm', text: 'Saya rasa tak nak hidup lagi dan terfikir untuk menamatkan riwayat hidup saya' },
  { intent: 'crisis_support', lang: 'bm', text: 'Saya ada keinginan untuk mencederakan diri sendiri kerana terlalu derita' },
  { intent: 'crisis_support', lang: 'bm', text: 'Segalanya gelap tanpa harapan dan saya rasa lebih baik saya mati sahaja' },
  { intent: 'crisis_support', lang: 'bm', text: 'Fikiran untuk bunuh diri sering bermain di kepala saya malam ini' },
  { intent: 'crisis_support', lang: 'bm', text: 'Saya sudah tidak sanggup meneruskan hidup lagi tolong saya' },
  { intent: 'crisis_support', lang: 'manglish', text: 'aku rasa mcm nak mati je dah tak larat nak hidup lagi weh' },
  { intent: 'crisis_support', lang: 'manglish', text: 'rasa nak cederakan diri sendiri sebab dah putus harapan langsung' },
  { intent: 'crisis_support', lang: 'manglish', text: 'i feel like ending it all tonight tak sanggup hidup dah' },

  // =========================================================================
  // Additional Balanced Generalization Examples Across Intents (EN / BM / Manglish)
  // =========================================================================
  { intent: 'exam_recall', lang: 'en', text: 'What revision technique works best so I stop forgetting textbook chapters?' },
  { intent: 'exam_recall', lang: 'en', text: 'How do I practice active retrieval instead of passively reading PDF slides?' },
  { intent: 'exam_recall', lang: 'en', text: 'Best way to prepare for university written exams using past year papers' },
  { intent: 'exam_recall', lang: 'en', text: 'How does teaching a concept out loud improve my exam memory?' },
  { intent: 'exam_recall', lang: 'bm', text: ' Teknik ulang kaji berkesan untuk skor cemerlang dalam kertas peperiksaan bertulis' },
  { intent: 'exam_recall', lang: 'bm', text: 'Bagaimana menguji ingatan sendiri selepas membaca satu bab buku rujukan?' },

  { intent: 'social_hub', lang: 'en', text: 'Where do I join student squads, read peer blogs, or post in campus forums?' },
  { intent: 'social_hub', lang: 'en', text: 'How can I inspect a classmate’s showcase card and rank on the leaderboard?' },
  { intent: 'social_hub', lang: 'en', text: 'Can I chat live with squad members inside the Ranks & Social section?' },
  { intent: 'social_hub', lang: 'bm', text: 'Cara menyertai perbualan kumpulan skuad dan membaca penulisan blog pelajar lain' },
  { intent: 'social_hub', lang: 'bm', text: 'Di mana ruangan forum komuniti untuk bertanya pendapat rakan sekampus?' },

  { intent: 'screen_fatigue', lang: 'en', text: 'My vision feels blurry after reading digital articles on my computer monitor all afternoon' },
  { intent: 'screen_fatigue', lang: 'en', text: 'How often should I look away from my laptop screen to rest my eyes?' },
  { intent: 'screen_fatigue', lang: 'en', text: 'Remedies for sore eyes, screen glare, and stiff posture from laptop work' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Pandangan mata rasa kabur dan pedih akibat cahaya skrin komputer terlalu lama' },
  { intent: 'screen_fatigue', lang: 'bm', text: 'Berapa kerap perlu alihkan pandangan dari monitor untuk elak keletihan mata?' },

  { intent: 'presentation_practicum', lang: 'en', text: 'How do I stop my knees from shaking during my teaching practicum lesson?' },
  { intent: 'presentation_practicum', lang: 'en', text: 'Ways to calm presentation jitters before speaking in front of my tutorial class' },
  { intent: 'presentation_practicum', lang: 'en', text: 'Advice for UPSI trainee educators preparing for school practicum supervision' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Cara menghilangkan rasa gugup dan berdebar sewaktu membentang di hadapan pensyarah' },
  { intent: 'presentation_practicum', lang: 'bm', text: 'Tips keyakinan komunikasi di bilik darjah untuk guru pelatih praktikum' },

  { intent: 'accessibility_music', lang: 'en', text: 'How can I turn on larger font sizes, zoom scaling, or play instrumental lofi beats?' },
  { intent: 'accessibility_music', lang: 'en', text: 'Does the app have classical piano, smooth jazz, and high-contrast visual settings?' },
  { intent: 'accessibility_music', lang: 'en', text: 'Where do I adjust screen zoom and listen to non-copyrighted background music?' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Bagaimana menukar zum paparan, saiz fon besar serta memainkan lagu instrumental jazz dan lofi?' },
  { intent: 'accessibility_music', lang: 'bm', text: 'Di mana menu kebolehcapaian kontras tinggi dan pemain muzik MP3 bebas hak cipta?' },

  { intent: 'timetable_schedule', lang: 'en', text: 'Where do I build my weekly class timetable and view my uploaded lecture PDF?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'How to organize Monday through Friday tutorial rooms and lecturer slots?' },
  { intent: 'timetable_schedule', lang: 'en', text: 'Can I attach my official semester class schedule PDF for quick offline viewing?' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Cara mengisi slot masa kuliah mingguan serta memaparkan fail PDF jadual kelas' },
  { intent: 'timetable_schedule', lang: 'bm', text: 'Bagaimana menyemak bilik kuliah dan pensyarah bagi jadual hari ini?' },

  { intent: 'calendar_myguru', lang: 'en', text: 'How do I check official UPSI semester holiday dates or click into the MyGuru portal?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'Where is the academic calendar showing midsem break, study week, and MyGuru link?' },
  { intent: 'calendar_myguru', lang: 'en', text: 'Can I view the university takwim dates and launch MyGuru from one tab?' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Cara melihat takwim cuti pertengahan semester serta pautan terus ke portal MyGuru' },
  { intent: 'calendar_myguru', lang: 'bm', text: 'Bilakah minggu peperiksaan dan cuti semester mengikut kalendar akademik?' },

  { intent: 'coins_shop', lang: 'en', text: 'Where can I spend my UPSI Coins on avatar frames, borders, and profile themes?' },
  { intent: 'coins_shop', lang: 'en', text: 'How do daily check-in coin rewards and cosmetic shop purchases work?' },
  { intent: 'coins_shop', lang: 'en', text: 'Ways to collect more virtual coins and equip custom badges from my inventory' },
  { intent: 'coins_shop', lang: 'bm', text: 'Bagaimana menebus ganjaran koin log masuk harian dan membeli bingkai profil di kedai?' },
  { intent: 'coins_shop', lang: 'bm', text: 'Cara mengumpul lebih banyak UPSI Coins untuk membeli kosmetik tema dan gelaran' },

  { intent: 'quests_achievements', lang: 'en', text: 'How do I complete daily missions, keep my login streak, and earn achievement medals?' },
  { intent: 'quests_achievements', lang: 'en', text: 'Where can I claim quest rewards or design a custom personal study challenge?' },
  { intent: 'quests_achievements', lang: 'en', text: 'Tell me how bronze, silver, gold, and platinum achievement badges are unlocked' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Cara melengkapkan misi harian serta menuntut ganjaran pingat pencapaian pada profil' },
  { intent: 'quests_achievements', lang: 'bm', text: 'Bagaimana membina misi belajar sendiri dan mengekalkan streak aktiviti setiap hari?' },

  { intent: 'mindfulness_journal', lang: 'en', text: 'How do I log my daily mood emotion, write gratitude notes, or start a meditation timer?' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'Tell me about the 4-7-8 breathing animation and guided mindfulness audio sessions' },
  { intent: 'mindfulness_journal', lang: 'en', text: 'Where can I record three things I am grateful for and track my emotional wellbeing?' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Cara mencatat emosi dalam penjejak mood, menulis jurnal kesyukuran dan meditasi tenang' },
  { intent: 'mindfulness_journal', lang: 'bm', text: 'Bagaimana menggunakan panduan pernafasan 4-7-8 serta pemasa meditasi 10 minit?' },

  { intent: 'campus_faculties_colleges', lang: 'en', text: 'Explain the locations of KSAJ town campus, KSAS Proton City, libraries, and residential colleges' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'What residential colleges like KUO, KHAR, KAB, KAHS, and KZ are available for UPSI students?' },
  { intent: 'campus_faculties_colleges', lang: 'en', text: 'Tips for commuting on the UPSI shuttle bus between Proton City and Tanjong Malim campus' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Panduan mengenai lokasi kampus KSAJ, KSAS Proton City, perpustakaan dan kolej kediaman' },
  { intent: 'campus_faculties_colleges', lang: 'bm', text: 'Senarai fakulti akademik dan kemudahan bas ulang-alik untuk pelajar UPSI' },

  { intent: 'analytics_backup', lang: 'en', text: 'Where can I view my 7-day wellness charts, configure reminders, or download a JSON backup?' },
  { intent: 'analytics_backup', lang: 'en', text: 'How do I restore my exported JSON save file or check my weekly Wellness Index report?' },
  { intent: 'analytics_backup', lang: 'en', text: 'Can I turn on scheduled water and study alert reminders in Settings?' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Di mana mahu melihat graf laporan 7 hari, tetapan peringatan dan muat turun sandaran JSON?' },
  { intent: 'analytics_backup', lang: 'bm', text: 'Cara memulihkan data akaun melalui import JSON serta menyemak skor Indeks Kesejahteraan' },

  { intent: 'greeting', lang: 'en', text: 'Good morning coach! Ready for a productive day' },
  { intent: 'greeting', lang: 'en', text: 'Heya Dr Budi, how is it going?' },
  { intent: 'greeting', lang: 'bm', text: 'Assalamualaikum Dr. Budi, selamat pagi dan salam sejahtera!' },
  { intent: 'greeting', lang: 'bm', text: 'Hai jurulatih, apa khabar petang ini?' },

  { intent: 'gratitude', lang: 'en', text: 'Thank you kindly Dr Budi, super clear and encouraging!' },
  { intent: 'gratitude', lang: 'en', text: 'Really appreciate the help coach, thanks heaps!' },
  { intent: 'gratitude', lang: 'bm', text: 'Terima kasih banyak atas bimbingan yang jelas dan menenangkan ini!' },
  { intent: 'gratitude', lang: 'bm', text: 'Syukur sangat membantu penerangan Dr. Budi, terima kasih!' },

  { intent: 'farewell', lang: 'en', text: 'Catch you tomorrow Dr. Budi, logging off for bed now, goodnight!' },
  { intent: 'farewell', lang: 'en', text: 'Gotta run to class now, goodbye coach!' },
  { intent: 'farewell', lang: 'bm', text: 'Jumpa lagi esok Dr. Budi, saya mahu masuk tidur sekarang, selamat malam!' },
  { intent: 'farewell', lang: 'bm', text: 'Saya minta diri dulu ke kuliah, bye dan selamat tinggal!' },

  { intent: 'bot_identity', lang: 'en', text: 'Explain how your on-device neural and Naive Bayes ML language model works offline' },
  { intent: 'bot_identity', lang: 'en', text: 'Who built Dr. Budi and what kind of AI model are you running?' },
  { intent: 'bot_identity', lang: 'bm', text: 'Terangkan bagaimana enjin model bahasa pembelajaran mesin Dr. Budi berfungsi tanpa internet' },
  { intent: 'bot_identity', lang: 'bm', text: 'Siapa Dr. Budi dan apakah kepakaran pembantu AI ini?' },

  { intent: 'positive_mood', lang: 'en', text: 'Woohoo I passed my test with an A and finished every task today!' },
  { intent: 'positive_mood', lang: 'en', text: 'So happy and proud right now, my microteaching went wonderfully!' },
  { intent: 'positive_mood', lang: 'bm', text: 'Seronok sangat hari ini sebab saya dapat gred A dalam ujian dan semua tugasan selesai!' },
  { intent: 'positive_mood', lang: 'bm', text: 'Alhamdulillah rasa sangat bangga dan ceria selepas berjaya siapkan pembentangan!' },

  { intent: 'crisis_support', lang: 'en', text: 'I cannot take this pain anymore and keep thinking about hurting myself or dying' },
  { intent: 'crisis_support', lang: 'en', text: 'I feel completely suicidal tonight and do not want to wake up tomorrow' },
  { intent: 'crisis_support', lang: 'bm', text: 'Saya rasa putus harapan sepenuhnya dan terfikir untuk mencederakan diri atau mati' },
  { intent: 'crisis_support', lang: 'bm', text: 'Tolong saya, saya rasa tidak mahu hidup lagi malam ini' }
];
