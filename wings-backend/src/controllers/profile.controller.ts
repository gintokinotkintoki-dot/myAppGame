import { Request, Response } from 'express';
import { db } from '../db/memoryDb';
import { AnimalSpecies, BodyShapeId } from '../types/models';
import { applyDailyActivity } from '../utils/streakTime';

export function getProfile(req: Request, res: Response): void {
  const { userId } = req.params;
  const user = db.users.get(userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user });
}

export function updateCharacterSetup(req: Request, res: Response): void {
  const { userId } = req.params;
  const user = db.users.get(userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const { species, nickname, weightKg, heightCm, bodyShape } = req.body as {
    species?: AnimalSpecies;
    nickname?: string;
    weightKg?: number;
    heightCm?: number;
    bodyShape?: BodyShapeId;
  };

  user.character = {
    ...user.character,
    species: species ?? user.character.species,
    nickname: nickname?.trim() || user.character.nickname,
    bodyMetrics: {
      weightKg:
        typeof weightKg === 'number' && weightKg > 0
          ? weightKg
          : user.character.bodyMetrics.weightKg,
      heightCm:
        typeof heightCm === 'number' && heightCm > 0
          ? heightCm
          : user.character.bodyMetrics.heightCm,
      bodyShape: bodyShape ?? user.character.bodyMetrics.bodyShape,
    },
  };

  db.users.set(userId, user);
  res.json({ user });
}

export function logDailyStreakActivity(req: Request, res: Response): void {
  const { userId } = req.params;
  const { type } = req.body as { type?: 'workout' | 'rest' };
  const user = db.users.get(userId);

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (type !== 'workout' && type !== 'rest') {
    res.status(400).json({ error: 'type must be "workout" or "rest"' });
    return;
  }

  user.streak = applyDailyActivity(user.streak, type);
  db.users.set(userId, user);
  res.json({ streak: user.streak, user });
}