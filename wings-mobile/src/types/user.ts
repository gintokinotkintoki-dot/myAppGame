export type AuthMode = 'guest' | 'account';

export type AnimalSpecies = 'cat' | 'bear' | 'wolf' | 'fox' | 'panda';

export type BodyShapeId = 'lean' | 'average' | 'stocky' | 'tall_slim';

export type CharacterMorphStage = 1 | 2 | 3 | 4 | 5;

export interface BodyMetrics {
  weightKg: number;
  heightCm: number;
  bodyShape: BodyShapeId;
}

export interface CharacterConfig {
  species: AnimalSpecies;
  nickname: string;
  bodyMetrics: BodyMetrics;
  /** 1 (starter) -> 5 (peak WINGS physique) driven by skill tree progress */
  morphStage: CharacterMorphStage;
  /** 0.0 to 1.0 smooth blend factor between current stage and next stage */
  morphProgress: number;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  totalWorkoutsLogged: number;
  totalRestDaysLogged: number;
  consistencyPercent: number;
  /** ISO date string (YYYY-MM-DD) using WINGS's 4:00 AM daily reset boundary */
  lastLogDayKey: string | null;
  loggedWorkoutToday: boolean;
  loggedRestToday: boolean;
}

export interface UserProfile {
  id: string;
  authMode: AuthMode;
  email?: string;
  displayName: string;
  character: CharacterConfig;
  coins: number;
  earnedMedals: string[]; // Medal IDs
  streak: StreakState;
}