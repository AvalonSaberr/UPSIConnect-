/**
 * Active Recall Quiz Bank for Post-Study Pomodoro Sessions
 * Verifies study integrity & awards immersion bonus XP
 */

export const QUIZ_BANK = {
  general: [
    {
      question: "Which study technique relies on testing yourself rather than passively re-reading notes?",
      options: ["Active Recall", "Cramming", "Linear Highlighting", "Subconscious Listening"],
      correct: 0,
      explanation: "Active recall forces the brain to retrieve information from memory, strengthening neural connections."
    },
    {
      question: "What is the recommended interval for a standard Pomodoro technique session?",
      options: ["25 minutes focus, 5 minutes break", "45 minutes focus, no break", "10 minutes focus, 20 minutes break", "60 minutes focus, 30 minutes break"],
      correct: 0,
      explanation: "The classic Pomodoro method uses 25-minute concentrated work blocks followed by 5-minute restorative breaks."
    },
    {
      question: "In the Eisenhower Matrix, tasks that are 'Important but Not Urgent' belong to which action?",
      options: ["Schedule / Decide", "Do Immediately", "Delegate", "Eliminate"],
      correct: 0,
      explanation: "Important but Not Urgent tasks (like revision, exercise, and long-term projects) should be scheduled systematically."
    }
  ],
  computing: [
    {
      question: "What is the time complexity of looking up an element in a balanced Hash Map on average?",
      options: ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
      correct: 0,
      explanation: "Hash maps provide average O(1) constant time lookups using computed hash keys."
    },
    {
      question: "Which of the following is a primary principle of Object-Oriented Programming (OOP)?",
      options: ["Encapsulation", "Compilation", "Vectorization", "Defragmentation"],
      correct: 0,
      explanation: "The four main pillars of OOP are Encapsulation, Abstraction, Inheritance, and Polymorphism."
    },
    {
      question: "In SQL databases, which statement is used to retrieve data from a table?",
      options: ["SELECT", "EXTRACT", "FETCH_ALL", "QUERY"],
      correct: 0,
      explanation: "The SELECT statement is standard across relational databases to query rows from tables."
    }
  ],
  education: [
    {
      question: "According to Bloom's Revised Taxonomy, which cognitive level represents the highest order of thinking?",
      options: ["Creating", "Remembering", "Applying", "Analyzing"],
      correct: 0,
      explanation: "Creating (generating new ideas, products, or perspectives) is at the pinnacle of Bloom's Taxonomy."
    },
    {
      question: "Jean Piaget's theory of cognitive development proposes how many distinct stages?",
      options: ["4 Stages", "3 Stages", "5 Stages", "6 Stages"],
      correct: 0,
      explanation: "Piaget outlined 4 stages: Sensorimotor, Preoperational, Concrete Operational, and Formal Operational."
    },
    {
      question: "What does pedagogical scaffolding primarily aim to achieve?",
      options: ["Provide temporary supportive framework to foster learner autonomy", "Test students under timed conditions", "Replace the teacher with textbooks", "Grade assignments automatically"],
      correct: 0,
      explanation: "Scaffolding provides structured support tailored to a student's Zone of Proximal Development (ZPD)."
    }
  ],
  health: [
    {
      question: "What is the minimum recommended daily water intake for average young adults in tropical climates?",
      options: ["2.0 to 2.5 Liters", "0.5 Liters", "5.0 Liters", "1.0 Liter"],
      correct: 0,
      explanation: "Health organizations recommend 2.0 to 2.5 liters of water daily, especially in warm climates like Malaysia."
    },
    {
      question: "Which stage of sleep is most critical for memory consolidation and cognitive processing?",
      options: ["REM & Slow-Wave Deep Sleep", "Light Stage 1 Sleep", "Drowsiness Phase", "Sleep Inertia"],
      correct: 0,
      explanation: "Deep slow-wave sleep and REM sleep solidify memories and clear metabolic waste from brain tissues."
    },
    {
      question: "Which hormone regulates the human sleep-wake circadian rhythm?",
      options: ["Melatonin", "Insulin", "Adrenaline", "Thyroxine"],
      correct: 0,
      explanation: "Melatonin is produced by the pineal gland in response to darkness to promote restful sleep."
    }
  ],
  languages: [
    {
      question: "Which subfield of linguistics investigates internal word structure and morphemic rules?",
      options: ["Morphology (Morfologi)", "Phonology (Fonologi)", "Syntax (Sintaksis)", "Semantics (Semantik)"],
      correct: 0,
      explanation: "Morphology is the study of word formation and the relationships between morphemes."
    },
    {
      question: "In second language acquisition (TESL), what does 'comprehensible input' (i+1) refer to?",
      options: ["Language input slightly beyond the learner's current mastery level", "Rote repetition of grammatical paradigms", "Translation of texts into the native tongue", "Memorization of bilingual dictionaries"],
      correct: 0,
      explanation: "Stephen Krashen's Input Hypothesis posits that learners acquire language when exposed to input that is slightly above their current level (i+1)."
    },
    {
      question: "In Malay grammar (Tatabahasa Bahasa Melayu), ayat manakah yang menggunakan hukum D-M (Diterangkan-Menerangkan) dengan betul?",
      options: ["Goreng pisang -> Pisang goreng", "Cili sos -> Sos cili", "Lain-lain hal -> Hal-hal lain", "Semua di atas adalah contoh betul"],
      correct: 3,
      explanation: "Hukum D-M menetapkan bahawa unsur yang diterangkan mesti hadir sebelum unsur yang menerangkan (cth. pisang goreng, sos cili, hal-hal lain)."
    }
  ],
  communication: [
    {
      question: "In Intercultural Communication, which Hofstede dimension distinguishes group-oriented solidarity from individual achievement?",
      options: ["Collectivism vs. Individualism", "Power Distance Index", "Uncertainty Avoidance", "Long-Term Orientation"],
      correct: 0,
      explanation: "Collectivism emphasizes communal cohesion and shared responsibility, prominent across Malaysian cultural contexts."
    },
    {
      question: "In Aristotle's rhetorical triangle for persuasive public speaking, what does 'Ethos' establish?",
      options: ["Speaker credibility, integrity, and authority", "Emotional resonance and empathy", "Logical argumentation and empirical facts", "Strategic timing of the delivery"],
      correct: 0,
      explanation: "Ethos appeals to character and ethical credibility to earn audience trust and engagement."
    },
    {
      question: "Which non-verbal communication cue carries the greatest influence in active listening feedback?",
      options: ["Supportive eye contact and affirmative nodding", "Checking wrist watch", "Looking at the presentation screen constantly", "Crossed arms posture"],
      correct: 0,
      explanation: "Attentive eye contact and open posture convey empathy, respect, and cognitive engagement."
    }
  ]
};

export function getQuizForSubject(subjectText = "general") {
  const text = (subjectText || "").toLowerCase();
  let selectedCategory = QUIZ_BANK.general;

  if (text.includes("english") || text.includes("tesl") || text.includes("bbi") || text.includes("bbm") || text.includes("bahasa") || text.includes("melayu") || text.includes("morfo") || text.includes("syntax") || text.includes("linguistic") || text.includes("litera")) {
    selectedCategory = QUIZ_BANK.languages;
  } else if (text.includes("kom") || text.includes("communicat") || text.includes("public speak") || text.includes("hns") || text.includes("speech") || text.includes("intercultur") || text.includes("media")) {
    selectedCategory = QUIZ_BANK.communication;
  } else if (text.includes("edu") || text.includes("kps") || text.includes("teach") || text.includes("pedagog") || text.includes("psych") || text.includes("school") || text.includes("student")) {
    selectedCategory = QUIZ_BANK.education;
  } else if (text.includes("health") || text.includes("fit") || text.includes("med") || text.includes("bio") || text.includes("physio") || text.includes("sport") || text.includes("diet")) {
    selectedCategory = QUIZ_BANK.health;
  } else if (text.includes("comput") || text.includes("code") || text.includes("software") || text.includes("data") || text.includes("prog") || text.includes("tech")) {
    selectedCategory = QUIZ_BANK.computing;
  } else if (QUIZ_BANK[text]) {
    selectedCategory = QUIZ_BANK[text];
  }

  // Return random 3 questions from matched category
  const shuffled = [...selectedCategory].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 3);
}
