/**
 * Shared Bilingual (EN + BM + Manglish) Text Preprocessor, Cross-Lingual Concept Aligner
 * & Multi-Scale Subword Feature Extractor.
 *
 * Used identically by both the offline training pipeline (scripts/trainChatbotModel.mjs)
 * and the browser inference engine (js/modules/mlChatbotEngine.js) to guarantee zero train-serve skew.
 */

import { COLLOQUIAL_NORMALIZATION_MAP, FOLLOW_UP_TRIGGERS } from '../data/chatbotTrainingCorpus.js';

export const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'to', 'of', 'in', 'on', 'at', 'by', 'for', 'with', 'from', 'as', 'into',
  'it', 'its', 'this', 'that', 'these', 'those', 'and', 'or', 'but', 'if',
  'do', 'does', 'did', 'so', 'up', 'out', 'just', 'very', 'really',
  'yang', 'dan', 'di', 'ke', 'dari', 'daripada', 'pada', 'untuk', 'dengan',
  'ini', 'itu', 'adalah', 'ialah', 'dalam', 'atau', 'juga', 'sudah', 'telah',
  'akan', 'ada', 'oleh', 'kerana', 'sebab', 'pun', 'la', 'lah', 'je', 'ja', 'eh'
]);

/**
 * Domain-general Bilingual Lexical Synsets (EN <-> BM Cross-Lingual Semantic Projection).
 * Maps English & Bahasa Melayu synonyms onto shared semantic concept anchors (x:<concept>)
 * so training patterns transfer cleanly across languages without any dataset split leakage.
 */
const BILINGUAL_CONCEPT_CLUSTERS = [
  ['stress_panic', ['stress', 'stressed', 'anxious', 'anxiety', 'panic', 'panicking', 'overwhelmed', 'burnout', 'overthink', 'overthinking', 'worry', 'worried', 'cortisol', 'stres', 'tertekan', 'tekanan', 'resah', 'keresahan', 'panik', 'cemas', 'gelisah', 'serabut', 'terbeban', 'tepu']],
  ['fitness_rank', ['fitness', 'workout', 'workouts', 'rank', 'ranks', 'tier', 'tiers', 'cadet', 'ranger', 'vanguard', 'luminary', 'platinum', 'athlete', 'calories', 'kecergasan', 'pangkat', 'lencana', 'kalori']],
  ['sleep_rest', ['sleep', 'sleeping', 'sleepy', 'insomnia', 'bedtime', 'nap', 'circadian', 'melatonin', 'caffeine', 'coffee', 'groggy', 'nighter', 'awake', 'tidur', 'lelap', 'lelapkan', 'mengantuk', 'berjaga', 'kopi', 'kafein', 'insomnia']],
  ['time_matrix', ['eisenhower', 'matrix', 'quadrant', 'quadrants', 'prioritize', 'priority', 'urgent', 'delegate', 'eliminate', 'time', 'triage', 'matriks', 'kuadran', 'keutamaan', 'segera', 'masa']],
  ['water_hydrate', ['water', 'hydration', 'hydrate', 'dehydration', 'dehydrated', 'thirsty', 'liter', 'liters', 'ml', 'milliliters', 'glasses', 'weather', 'heat', 'air', 'hidrasi', 'dehidrasi', 'dahaga', 'gelas', 'botol', 'panas', 'terik']],
  ['pomodoro_game', ['pomodoro', 'wordle', 'tetris', 'sudoku', 'minigame', 'minigames', 'procrastinate', 'procrastination', 'procrastinating', 'sprint', 'sprints', 'timer', 'doomscrolling', 'tangguh', 'bertangguh', 'pemasa', 'permainan']],
  ['clinic_counsel', ['pku', 'counseling', 'counselor', 'counselors', 'clinic', 'doctor', 'healthcare', 'bitarasiswa', 'heal', '15555', '15999', 'kasih', 'hotline', 'fever', 'sick', 'kaunseling', 'kaunselor', 'klinik', 'rawatan', 'perubatan', 'doktor', 'kecemasan', 'demam']],
  ['food_diet', ['protein', 'meal', 'meals', 'food', 'foods', 'nutrition', 'nutritious', 'diet', 'eggs', 'tofu', 'tempeh', 'oats', 'noodles', 'maggi', 'snacks', 'snack', 'breakfast', 'lunch', 'makanan', 'pemakanan', 'menu', 'sarapan', 'lauk', 'telur', 'tauhu', 'oat', 'sayur', 'snek', 'jimat']],
  ['jog_outdoor', ['jog', 'jogging', 'running', 'brisk', 'tasik', 'cardio', 'track', 'padang', 'badminton', 'futsal', 'outdoor', 'laps', 'joging', 'lari', 'larian', 'riadah', 'rekreasi', 'trek', 'bersukan']],
  ['motivate_drive', ['unmotivated', 'motivation', 'motivate', 'lazy', 'laziness', 'momentum', 'inspire', 'inspired', 'discipline', 'slacking', 'stuck', 'motivasi', 'semangat', 'malas', 'disiplin', 'bangkit', 'dorongan']],
  ['exam_revision', ['recall', 'feynman', 'spaced', 'repetition', 'memorize', 'flashcards', 'highlighting', 'cgpa', 'pointer', 'exam', 'exams', 'finals', 'midterm', 'revision', 'peperiksaan', 'hafal', 'menghafal', 'nota', 'kuiz', 'dekan']],
  ['lonely_home', ['lonely', 'loneliness', 'homesick', 'homesickness', 'family', 'parents', 'hometown', 'roommate', 'roommates', 'shy', 'introvert', 'alone', 'isolated', 'sunyi', 'kesunyian', 'rindu', 'rindukan', 'kampung', 'keluarga', 'pemalu', 'sepi', 'asrama']],
  ['group_team', ['teammate', 'teammates', 'rider', 'riders', 'uncooperative', 'teamwork', 'rubric', 'bluetick', 'conflict', 'groupmate', 'kumpulan', 'berkumpulan', 'sepasukan', 'kerjasama', 'konflik', 'ketua']],
  ['money_ptptn', ['ptptn', 'scholarship', 'allowance', 'finance', 'financial', 'saving', 'savings', 'broke', 'discount', 'discounts', 'ktmb', 'ets', 'komuter', 'loan', 'boros', 'biasiswa', 'pinjaman', 'kewangan', 'wang', 'duit', 'pokai', 'tabung', 'simpanan', 'diskaun']],
  ['social_forum', ['forum', 'forums', 'blog', 'blogs', 'squad', 'squads', 'leaderboard', 'leaderboards', 'directory', 'threads', 'thread', 'komuniti', 'sembang', 'artikel', 'pendahulu', 'direktori']],
  ['eye_screen', ['eye', 'eyes', 'strain', 'screen', 'laptop', 'glare', 'detox', 'ergonomic', 'neck', 'migraine', 'migraines', 'vision', 'rule202020', 'mata', 'skrin', 'silau', 'leher', 'tengkuk', 'penglihatan', 'komputer']],
  ['present_teach', ['stage', 'fright', 'presentation', 'presentations', 'present', 'microteaching', 'practicum', 'speaking', 'trembles', 'shake', 'rph', 'viva', 'pembentangan', 'praktikum', 'gemuruh', 'menggigil', 'berucap', 'pengajaran', 'guru']],
  ['a11y_music', ['accessibility', 'zoom', 'font', 'contrast', 'dyslexia', 'lofi', 'jazz', 'classical', 'mp3', 'royalty', 'copyrighted', 'rain', 'soundscape', 'soundscapes', 'kebolehcapaian', 'tulisan', 'zum', 'kontras', 'muzik', 'lagu', 'klasikal', 'hujan']],
  ['timetable_class', ['timetable', 'unisis', 'venue', 'venues', 'lecturer', 'monday', 'friday', 'slot', 'slots', 'color', 'jadual', 'kuliah', 'subjek', 'dewan', 'pensyarah', 'mingguan']],
  ['calendar_portal', ['calendar', 'myguru', 'takwim', 'milestone', 'milestones', 'midsem', 'vacation', 'holiday', 'commence', 'kalendar', 'cuti', 'portal']],
  ['coins_cosmetic', ['coin', 'coins', 'shop', 'cosmetic', 'cosmetics', 'border', 'borders', 'frame', 'frames', 'equip', 'inventory', 'jackpot', 'kedai', 'koin', 'kosmetik', 'bingkai', 'tema', 'inventori']],
  ['quest_medal', ['quest', 'quests', 'mission', 'missions', 'medal', 'medals', 'achievement', 'achievements', 'streak', 'flame', 'claim', 'misi', 'pencapaian', 'pingat', 'tuntut']],
  ['mood_meditate', ['mood', 'gratitude', 'journal', 'meditation', 'mindfulness', 'vagus', 'rule478', 'breathwork', 'breathing', 'emosi', 'kesyukuran', 'jurnal', 'meditasi', 'pernafasan', 'nafas']],
  ['campus_college', ['ksaj', 'ksas', 'proton', 'khar', 'kuo', 'kahs', 'kab', 'bainun', 'library', 'shuttle', 'bus', 'fkmt', 'fbk', 'fpm', 'fsm', 'fpe', 'fssk', 'ftv', 'kampus', 'kolej', 'fakulti', 'perpustakaan', 'bas']],
  ['report_backup', ['analytics', 'report', 'reports', 'chart', 'charts', 'export', 'import', 'backup', 'json', 'reminder', 'reminders', 'undo', 'redo', 'analitik', 'laporan', 'graf', 'sandaran', 'eksport', 'peringatan']],
  ['hello_greet', ['hello', 'hi', 'hey', 'morning', 'afternoon', 'evening', 'greetings', 'assalamualaikum', 'assalam', 'salam', 'hai', 'helo', 'khabar', 'pagi', 'petang']],
  ['thank_appreciate', ['thank', 'thanks', 'grateful', 'appreciate', 'helpful', 'terima', 'kasih', 'menghargai', 'membantu']],
  ['bye_leave', ['goodbye', 'bye', 'goodnight', 'signing', 'later', 'tinggal', 'jumpa', 'undur', 'gerak', 'cau']],
  ['bot_self', ['architecture', 'model', 'trained', 'neural', 'api', 'offline', 'capabilities', 'siapakah', 'rangkaian', 'dwibahasa', 'keupayaan']],
  ['win_happy', ['happy', 'amazing', 'submitted', 'scored', 'celebrate', 'praised', 'proud', 'crushed', 'gembira', 'alhamdulillah', 'syukur', 'cemerlang', 'markah']],
  ['crisis_danger', ['suicide', 'suicidal', 'kill', 'dying', 'died', 'die', 'harm', 'hopeless', 'disappear', 'ending', 'bunuh', 'mati', 'cederakan', 'riwayat', 'derita']]
];

const TOKEN_TO_CONCEPTS = new Map();
for (const [conceptId, words] of BILINGUAL_CONCEPT_CLUSTERS) {
  for (const w of words) {
    if (!TOKEN_TO_CONCEPTS.has(w)) TOKEN_TO_CONCEPTS.set(w, []);
    TOKEN_TO_CONCEPTS.get(w).push(`x:${conceptId}`);
  }
}

const DISTRESS_CUES = [
  'overwhelmed', 'panicking', 'panic', 'anxious', 'stressed', 'burnout', 'crying', 'cry',
  'tears', 'exhausted', 'terrified', 'scared', 'lonely', 'hopeless', 'cant cope', 'breaking down',
  'tertekan', 'serabut', 'panik', 'cemas', 'gelisah', 'takut', 'menggigil', 'sebak',
  'menangis', 'sunyi', 'putus asa', 'sesak', 'terbeban', 'down teruk', 'jem terus'
];

const POSITIVE_CUES = [
  'happy', 'amazing', 'awesome', 'excited', 'proud', 'aced', 'passed', 'leveled up',
  'full marks', 'deans list', 'great', 'peaceful', 'energized',
  'gembira', 'seronok', 'syukur', 'alhamdulillah', 'berjaya', 'cemerlang', 'lega',
  'mantap', 'padu', 'dekan', 'naik pangkat', 'full mark'
];

export function normalizeBilingualText(rawText) {
  let text = String(rawText || '')
    .toLowerCase()
    .replace(/[\u2018\u2019`]/g, "'")
    .replace(/\b4\s*-\s*7\s*-\s*8\b/g, ' rule478 ')
    .replace(/\b20\s*-\s*20\s*-\s*20\b/g, ' rule202020 ')
    .replace(/\b50\s*-\s*30\s*-\s*20\b/g, ' rule503020 ')
    .replace(/\b5\s*-\s*4\s*-\s*3\s*-\s*2\s*-\s*1\b/g, ' rule54321 ')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bdidn't\b/g, 'did not')
    .replace(/\bdoesn't\b/g, 'does not')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bi've\b/g, 'i have')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';

  const tokens = text.split(' ');
  const expanded = [];
  for (const tok of tokens) {
    const baseTok = tok.length > 3 && tok.endsWith('2') && !/^\d+$/.test(tok)
      ? tok.slice(0, -1)
      : tok;
    if (Object.prototype.hasOwnProperty.call(COLLOQUIAL_NORMALIZATION_MAP, baseTok)) {
      expanded.push(...COLLOQUIAL_NORMALIZATION_MAP[baseTok].trim().split(/\s+/));
    } else {
      expanded.push(baseTok);
    }
  }

  return expanded.join(' ');
}

export function stemBilingualWord(word) {
  let w = word.toLowerCase();
  if (w.length <= 3) return w;

  if ((w.endsWith('lah') || w.endsWith('kah') || w.endsWith('nya')) && w.length > 6) {
    w = w.slice(0, -3);
  }

  if (w.endsWith('ingly') && w.length > 7) return w.slice(0, -5);
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if ((w.endsWith('tion') || w.endsWith('sion')) && w.length > 6) return w.slice(0, -4);
  if ((w.endsWith('ment') || w.endsWith('ness')) && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('ities') && w.length > 7) return w.slice(0, -5) + 'y';
  if (w.endsWith('ies') && w.length > 5) return w.slice(0, -3) + 'y';
  if (w.endsWith('ed') && w.length > 4) {
    w = w.slice(0, -2);
    if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is') && w.length > 4) {
      w = w.slice(0, -1);
    }
    return w;
  }
  if (w.endsWith('es') && w.length > 5 && (w.endsWith('ches') || w.endsWith('shes') || w.endsWith('xes') || w.endsWith('sses'))) {
    return w.slice(0, -2);
  }
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is') && w.length > 4) {
    w = w.slice(0, -1);
  }

  if (w.startsWith('meng') && w.length >= 8) w = w.slice(4);
  else if (w.startsWith('meny') && w.length >= 8) w = 's' + w.slice(4);
  else if ((w.startsWith('mem') || w.startsWith('men') || w.startsWith('ber') || w.startsWith('ter') || w.startsWith('per')) && w.length >= 7) {
    w = w.slice(3);
  } else if ((w.startsWith('pe') || w.startsWith('ke') || w.startsWith('se')) && w.length >= 7 && (w.endsWith('an') || w.endsWith('kan'))) {
    w = w.slice(2);
  }

  if (w.endsWith('kan') && w.length >= 7) w = w.slice(0, -3);
  else if (w.endsWith('an') && w.length >= 6) w = w.slice(0, -2);

  return w;
}

export function getFeatureModalityWeight(feat) {
  if (feat.startsWith('w:')) return 1.0;
  if (feat.startsWith('x:')) return 0.92;
  if (feat.startsWith('b:')) return 0.85;
  if (feat.startsWith('c:')) return 0.26;
  return 1.0;
}

/**
 * Extracts multi-scale lexical, cross-lingual semantic & subword features:
 * - Word unigrams (w:stem)
 * - Cross-lingual bilingual synset anchors (x:concept)
 * - Word bigrams (b:stem1_stem2)
 * - Bounded character 4-grams (c:^wor) weighted lightly for typo tolerance
 */
export function extractMultiScaleFeatures(rawText, includeCharNgrams = true) {
  const normalized = normalizeBilingualText(rawText);
  if (!normalized) return [];

  const rawTokens = normalized.split(' ').filter(tok => tok.length > 1);
  const contentTokens = rawTokens.filter(tok => !STOPWORDS.has(tok));
  const activeTokens = contentTokens.length > 0 ? contentTokens : rawTokens;

  const stems = activeTokens.map(stemBilingualWord);
  const features = [];

  for (let i = 0; i < activeTokens.length; i++) {
    const rawTok = activeTokens[i];
    const stemTok = stems[i];
    features.push(`w:${stemTok}`);

    const c1 = TOKEN_TO_CONCEPTS.get(rawTok);
    if (c1) features.push(...c1);
    if (stemTok !== rawTok) {
      const c2 = TOKEN_TO_CONCEPTS.get(stemTok);
      if (c2) features.push(...c2);
    }
  }

  for (let i = 0; i < stems.length - 1; i++) {
    features.push(`b:${stems[i]}_${stems[i + 1]}`);
  }

  if (includeCharNgrams) {
    for (const tok of activeTokens) {
      if (tok.length >= 4 && !/^\d+$/.test(tok)) {
        const padded = `^${tok.slice(0, 14)}$`;
        for (let i = 0; i <= padded.length - 4; i++) {
          features.push(`c:${padded.slice(i, i + 4)}`);
        }
      }
    }
  }

  return features;
}

export function extractLanguageTokens(rawText) {
  return String(rawText || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(tok => tok.length > 1);
}

export function analyzeAffectiveTone(rawText) {
  const norm = normalizeBilingualText(rawText);
  const rawLower = String(rawText || '').toLowerCase();

  for (const cue of DISTRESS_CUES) {
    if (norm.includes(cue) || rawLower.includes(cue)) return 'distressed';
  }
  for (const cue of POSITIVE_CUES) {
    if (norm.includes(cue) || rawLower.includes(cue)) return 'celebratory';
  }
  return 'neutral';
}

export function isFollowUpQuery(rawText) {
  const lower = String(rawText || '').toLowerCase().trim();
  if (lower.length > 75) return false;
  if (FOLLOW_UP_TRIGGERS.some(trigger => lower.includes(trigger))) return true;
  if (/^(more|lagi|next|another|elaborate|teruskan|sambung)\s*[?!.]*$/i.test(lower)) return true;
  return false;
}
