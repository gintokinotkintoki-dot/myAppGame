export type AuthMode = 'guest' | 'account';
export type AnimalSpecies = 'cat' | 'bear' | 'wolf' | 'fox' | 'panda';
export type BodyShapeId = 'lean' | 'average' | 'stocky' | 'tall_slim';
export type SkillNodeState = 'locked' | 'unlocked' | 'in_progress' | 'completed';

export interface BodyMetrics {
  weightKg: number;
  heightCm: number;
  bodyShape: BodyShapeId;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  totalWorkoutsLogged: number;
  totalRestDaysLogged: number;
  consistencyPercent: number;
  lastLogDayKey: string | null;
  loggedWorkoutToday: boolean;
  loggedRestToday: boolean;
}

export interface UserRecord {
  id: string;
  authMode: AuthMode;
  email?: string;
  displayName: string;
  character: {
    species: AnimalSpecies;
    nickname: string;
    bodyMetrics: BodyMetrics;
    morphStage: 1 | 2 | 3 | 4 | 5;
    morphProgress: number;
  };
  coins: number;
  earnedMedals: string[];
  streak: StreakState;
}

export interface DailyMissionRecord {
  id: string;
  title: string;
  exerciseType: string;
  targetRepsPerSet: number;
  targetSets: number;
  completedSets: number;
  totalRepsLoggedToday: number;
  linkedSkillNodeId: string;
  isCompleted: boolean;
}

export interface SkillNodeRecord {
  id: string;
  label: string;
  branch: string;
  tier: number;
  parentIds: string[];
  childIds: string[];
  targetRepsForBar: number;
  currentReps: number;
  optimalRepsToUnlock: number;
  status: SkillNodeState;
}