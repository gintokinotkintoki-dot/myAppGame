export interface LeaderboardPlayer {
  rank: number;
  userId: string;
  displayName: string;
  species: string;
  isCurrentUser?: boolean;
  coins: number;
  badgeCount: number;
  /** Sum of pointValue across all earned medals/badges */
  collectiveBadgeValue: number;
  /** Combined score for overall ranking */
  totalScore: number;
}