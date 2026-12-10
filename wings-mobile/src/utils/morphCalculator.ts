import { CharacterMorphStage } from '../types/user';
import { SkillNode } from '../types/skillTree';

export interface MorphCalculationResult {
  morphStage: CharacterMorphStage;
  morphProgress: number; // 0.0 to 1.0 toward next stage
  completionRatio: number; // 0.0 to 1.0 across non-root skill nodes
}

/**
 * Gradually evolves the character's body shape as skill tree nodes are completed
 * or progress toward optimal reps.
 */
export function calculateCharacterMorph(nodes: SkillNode[]): MorphCalculationResult {
  const trainableNodes = nodes.filter((n) => n.id !== 'you_root');
  if (trainableNodes.length === 0) {
    return { morphStage: 1, morphProgress: 0, completionRatio: 0 };
  }

  const weightedSum = trainableNodes.reduce((acc, node) => {
    if (node.status === 'completed') return acc + 1;
    const ratio = Math.min(1, node.currentReps / Math.max(1, node.optimalRepsToUnlock));
    return acc + ratio * 0.6;
  }, 0);

  const completionRatio = Math.min(1, weightedSum / trainableNodes.length);
  const scaled = completionRatio * 4; // 0..4 across 5 stages (1..5)
  const rawStage = Math.min(5, Math.floor(scaled) + 1) as CharacterMorphStage;
  const morphProgress = rawStage === 5 ? 1 : Number((scaled - Math.floor(scaled)).toFixed(2));

  return {
    morphStage: rawStage,
    morphProgress,
    completionRatio,
  };
}