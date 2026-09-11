export interface StreakCell {
  id: string;
  value: number; // 0-3 intensity
}

export type YearStreakMap = Record<number, StreakCell[]>;
