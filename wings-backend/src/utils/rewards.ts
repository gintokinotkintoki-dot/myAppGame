export interface MedalTier {
  id: string;
  name: string;
  minReps: number;
  pointValue: number;
}

export const MEDAL_TIERS: MedalTier[] = [
  { id: 'bronze_spark', name: 'Bronze Spark', minReps: 10, pointValue: 25 },
  { id: 'silver_stride', name: 'Silver Stride', minReps: 25, pointValue: 60 },
  { id: 'gold_wing', name: 'Gold Wing', minReps: 50, pointValue: 120 },
  { id: 'platinum_crest', name: 'Platinum Crest', minReps: 100, pointValue: 250 },
  { id: 'diamond_apex', name: 'Diamond Apex', minReps: 200, pointValue: 500 },
];

export function calculateSetCoins(completedSets: number): number {
  return Math.max(0, Math.floor(completedSets));
}

export function allocateMedalForReps(totalReps: number): MedalTier {
  let chosen = MEDAL_TIERS[0];
  for (const tier of MEDAL_TIERS) {
    if (totalReps >= tier.minReps) {
      chosen = tier;
    }
  }
  return chosen;
}

export function sumBadgeValues(medalIds: string[]): number {
  const lookup = new Map(MEDAL_TIERS.map((m) => [m.id, m.pointValue]));
  return medalIds.reduce((acc, id) => acc + (lookup.get(id) ?? 0), 0);
}