export type ExerciseType =
  | 'pushups'
  | 'squats'
  | 'pullups'
  | 'dips'
  | 'plank_hold'
  | 'handstand_hold';

export type MedalTierId =
  | 'bronze_spark'
  | 'silver_stride'
  | 'gold_wing'
  | 'platinum_crest'
  | 'diamond_apex';

export interface MedalDefinition {
  id: MedalTierId;
  name: string;
  minRepsRequired: number;
  /** Collective point value used on the leaderboard */
  pointValue: number;
  color: string;
}

export interface RepSetRecord {
  setNumber: number;
  targetReps: number;
  completedReps: number;
  completedAt: string; // ISO timestamp
}

export interface DailyMission {
  id: string;
  title: string;
  exerciseType: ExerciseType;
  targetRepsPerSet: number;
  targetSets: number;
  completedSets: number;
  totalRepsLoggedToday: number;
  /** Linked skill node ID so reps also fill that node's loading bar */
  linkedSkillNodeId: string;
  isCompleted: boolean;
}

export interface MissionCompletionSummary {
  missionId: string;
  missionTitle: string;
  completedSetsCount: number;
  totalRepsInRun: number;
  /** Rule: 1 coin awarded per completed rep set */
  coinsEarned: number;
  /** Gradually allocated medal based on rep count */
  medalAwarded: MedalDefinition;
  /** Collective value of the awarded medal */
  medalValueAdded: number;
  unlockedNextSkillNodeId?: string | null;
}