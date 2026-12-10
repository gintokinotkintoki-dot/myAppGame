import { Request, Response } from 'express';
import { db } from '../db/memoryDb';
import { sumBadgeValues } from '../utils/rewards';

export function getLeaderboard(req: Request, res: Response): void {
  const sortBy = String(req.query.sortBy || 'combined');

  const rows = Array.from(db.users.values()).map((u) => {
    const collectiveBadgeValue = sumBadgeValues(u.earnedMedals);
    const totalScore = u.coins + collectiveBadgeValue;
    return {
      userId: u.id,
      displayName: u.displayName,
      species: u.character.species,
      coins: u.coins,
      badgeCount: u.earnedMedals.length,
      collectiveBadgeValue,
      totalScore,
    };
  });

  rows.sort((a, b) => {
    if (sortBy === 'coins') return b.coins - a.coins;
    if (sortBy === 'badges') return b.collectiveBadgeValue - a.collectiveBadgeValue;
    return b.totalScore - a.totalScore;
  });

  const ranked = rows.map((entry, idx) => ({
    rank: idx + 1,
    ...entry,
  }));

  res.json({ sortBy, entries: ranked });
}