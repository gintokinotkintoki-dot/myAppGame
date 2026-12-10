export type SkillBranch =
  | 'root'
  | 'horizontal_push'
  | 'vertical_push'
  | 'pull'
  | 'core'
  | 'legs';

export type SkillNodeState = 'locked' | 'unlocked' | 'in_progress' | 'completed';

export interface SkillNode {
  id: string;
  label: string;
  branch: SkillBranch;
  /** 'YOU' sits at the bottom root (tier 0); higher tiers go upward */
  tier: number;
  /** Normalized coordinates for upward canvas (x: 0..1 left-to-right, y: 0..1 bottom-to-top) */
  xRatio: number;
  yRatio: number;
  parentIds: string[];
  childIds: string[];
  /** Reps required to fill the node's loading bar (e.g., pushups from daily missions) */
  targetRepsForBar: number;
  currentReps: number;
  /** Optimal reps required to mark node complete & unlock next node(s) on branch */
  optimalRepsToUnlock: number;
  status: SkillNodeState;
  tutorialSlug?: string;
  summary: string;
}