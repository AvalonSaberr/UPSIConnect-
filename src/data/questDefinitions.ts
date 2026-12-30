// src/data/questDefinitions.ts

export type QuestFrequency = "daily" | "weekly" | "monthly";
export type QuestReward = {
  xp: number;
  coins?: number;
  cosmeticItemId?: string; // optional reward for shop item / title
};

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  frequency: QuestFrequency;
  // Conditions are expressed as a simple key/value that the app can evaluate.
  // For example, { type: "pomodoroSessions", count: 3 } means the user must
  // complete 3 pomodoro sessions in the given period.
  condition: Record<string, any>;
  reward: QuestReward;
}

export const questDefinitions: QuestDefinition[] = [
  // Daily quests
  {
    id: "daily_pomodoro_3",
    title: "Pomodoro Power",
    description: "Complete 3 Pomodoro sessions in a day.",
    frequency: "daily",
    condition: { type: "pomodoroSessions", count: 3 },
    reward: { xp: 50, coins: 10 },
  },
  {
    id: "daily_mood_log",
    title: "Mood Tracker",
    description: "Log your mood at least 5 times today.",
    frequency: "daily",
    condition: { type: "moodEntries", count: 5 },
    reward: { xp: 30, coins: 5 },
  },
  {
    id: "daily_meditation",
    title: "Mindful Minute",
    description: "Finish a guided meditation session.",
    frequency: "daily",
    condition: { type: "meditationCompleted", sessionId: "any" },
    reward: { xp: 40, coins: 8 },
  },

  // Weekly quests
  {
    id: "weekly_timetable_upload",
    title: "Timetable Tidy",
    description: "Upload your weekly timetable PDF.",
    frequency: "weekly",
    condition: { type: "timetableUploaded", week: "current" },
    reward: { xp: 120, coins: 25 },
  },
  {
    id: "weekly_social_share",
    title: "Spread the Word",
    description: "Share UPSIConnect+ on social media (at least once this week).",
    frequency: "weekly",
    condition: { type: "socialShare", platform: "any" },
    reward: { xp: 100, coins: 20, cosmeticItemId: "badge_social" },
  },
  {
    id: "weekly_streak_5",
    title: "Streak Keeper",
    description: "Maintain a login streak of 5 consecutive days.",
    frequency: "weekly",
    condition: { type: "loginStreak", days: 5 },
    reward: { xp: 150, coins: 30 },
  },

  // Monthly quests
  {
    id: "monthly_quiz_master",
    title: "Quiz Champion",
    description: "Score at least 80% on the monthly wellness quiz.",
    frequency: "monthly",
    condition: { type: "quizScore", minScore: 80 },
    reward: { xp: 300, coins: 60, cosmeticItemId: "title_quiz_master" },
  },
  {
    id: "monthly_community_contributor",
    title: "Community Helper",
    description: "Contribute a helpful tip or resource to the community board.",
    frequency: "monthly",
    condition: { type: "communityPost", count: 1 },
    reward: { xp: 250, coins: 50 },
  },
  {
    id: "monthly_upsi_coins_spent",
    title: "Smart Spender",
    description: "Spend at least 200 UPSI coins on shop items this month.",
    frequency: "monthly",
    condition: { type: "coinsSpent", amount: 200 },
    reward: { xp: 350, cosmeticItemId: "badge_spender" },
  },
];
