import { MedalDefinition, RepSetRecord } from '../types/mission';

export const MEDAL_TIERS: MedalDefinition[] = [
  {
    id: 'bronze_spark',
    name: 'Bronze Spark',
    minRepsRequired: 10,
    pointValue: 25,
    color: '#CD7F32',
  },
  {
    id: 'silver_stride',
    name: 'Silver Stride',
    minRepsRequired: 25,
    pointValue: 60,
    color: '#C0C0C0',
  },
  {
    id: 'gold_wing',
    name: 'Gold Wing',
    minRepsRequired: 50,
    pointValue: 120,
    color: '#F5B82E',
  },
  {
    id: 'platinum_crest',
    name: 'Platinum Crest',
    minRepsRequired: 100,
    pointValue: 250,
    color: '#7CE8FF',
  },
  {
    id: 'diamond_apex',
    name: 'Diamond Apex',
    minRepsRequired: 200,
    pointValue: 500,
    color: '#D966B8',
  },
];

/**
 * Rule: 1 coin per completed rep set (where completedReps >= targetReps).
 */
export function calculateCoinsForSets(sets: RepSetRecord[]): number {
  return sets.filter((s) => s.completedReps >= s.targetReps).length;
}

/**
 * Gradually allocates a higher medal tier as total reps increase.
 */
export function getMedalForReps(totalReps: number): MedalDefinition {
  let selected: MedalDefinition = MEDAL_TIERS[0];
  for (const tier of MEDAL_TIERS) {
    if (totalReps >= tier.minRepsRequired) {
      selected = tier;
    }
  }
  return selected;
}

export function calculateCollectiveBadgeValue(medalIds: string[]): number {
  const map = new Map(MEDAL_TIERS.map((m) => [m.id, m.pointValue]));
  return medalIds.reduce((sum, id) => sum + (map.get(id as MedalDefinition['id']) ?? 0), 0);
}