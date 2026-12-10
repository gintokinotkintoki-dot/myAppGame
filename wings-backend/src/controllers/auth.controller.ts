import { Request, Response } from 'express';
import {
  createDefaultMissions,
  createDefaultSkillTree,
  db,
} from '../db/memoryDb';
import { UserRecord } from '../types/models';

function buildNewUser(params: {
  id: string;
  authMode: 'guest' | 'account';
  displayName: string;
  email?: string;
}): UserRecord {
  return {
    id: params.id,
    authMode: params.authMode,
    email: params.email,
    displayName: params.displayName,
    character: {
      species: 'cat',
      nickname: 'Tom',
      bodyMetrics: {
        weightKg: 65,
        heightCm: 172,
        bodyShape: 'average',
      },
      morphStage: 1,
      morphProgress: 0,
    },
    coins: 0,
    earnedMedals: [],
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      totalWorkoutsLogged: 0,
      totalRestDaysLogged: 0,
      consistencyPercent: 100,
      lastLogDayKey: null,
      loggedWorkoutToday: false,
      loggedRestToday: false,
    },
  };
}

export function createGuestSession(req: Request, res: Response): void {
  const { displayName } = req.body as { displayName?: string };
  const id = `guest_${Date.now()}`;
  const user = buildNewUser({
    id,
    authMode: 'guest',
    displayName: displayName?.trim() || 'Guest Athlete',
  });

  db.users.set(id, user);
  db.missionsByUser.set(id, createDefaultMissions());
  db.skillTreeByUser.set(id, createDefaultSkillTree());

  res.status(201).json({ user });
}

export function loginAccount(req: Request, res: Response): void {
  const { email, displayName } = req.body as {
    email?: string;
    displayName?: string;
  };

  if (!email || !email.trim()) {
    res.status(400).json({ error: 'Email is required for account login' });
    return;
  }

  const cleanEmail = email.trim().toLowerCase();
  const id = `acc_${Buffer.from(cleanEmail).toString('base64url')}`;

  let user = db.users.get(id);
  if (!user) {
    user = buildNewUser({
      id,
      authMode: 'account',
      email: cleanEmail,
      displayName: displayName?.trim() || cleanEmail.split('@')[0],
    });
    db.users.set(id, user);
    db.missionsByUser.set(id, createDefaultMissions());
    db.skillTreeByUser.set(id, createDefaultSkillTree());
  }

  res.json({ user });
}