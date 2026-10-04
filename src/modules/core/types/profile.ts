export interface UserProfile {
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  /** Gardens this person has shared with the community. */
  shared: number;
  /** Gardens regrown (forked) from others. */
  forked: number;
  level: number;
  xp: number;
  xpToNextLevel: number;
  /** current daily streak in days */
  streak: number;
}
