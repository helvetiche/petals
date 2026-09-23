export interface UserProfile {
  name: string;
  avatar: string;
  /** leaderboard position within the cohort */
  rank: number;
  /** total learners in the cohort */
  cohortSize: number;
  level: number;
  xp: number;
  xpToNextLevel: number;
  /** current daily streak in days */
  streak: number;
}
