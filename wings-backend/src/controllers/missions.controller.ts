import { Request, Response } from 'express';
import { createDefaultMissions, db } from '../db/memoryDb';
import { allocateMedalForReps, calculateSetCoins } from '../utils/rewards';
import { applyDailyActivity } from '../utils/streakTime';

export function listMissions(req: Request, res: Response): void {
  const { userId } = req.params;
  if (!db.users.has(userId)) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const missions = db.missionsByUser.get(userId) ?? createDefaultMissions();
  db.missionsByUser.set(userId, missions);
  res.json({ missions });
}

export function completeMission(req: Request, res: Response): void {
  const { userId, missionId } = req.params;
  const { completedSetsInRun, repsPerCompletedSet } = req.body as {
    completedSetsInRun: number;
    repsPerCompletedSet: number;
  };

  const user = db.users.get(userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const missions = db.missionsByUser.get(userId) ?? createDefaultMissions();
  const mission = missions.find((m) => m.id === missionId);
  if (!mission) {
    res.status(404).json({ error: 'Mission not found' });
    return;
  }

  const sets = Math.max(0, Number(completedSetsInRun) || 0);
  const repsPerSet = Math.max(0, Number(repsPerCompletedSet) || 0);
  const totalRepsInRun = sets * repsPerSet;

  // Rule: 1 coin per completed rep set
  const coinsEarned = calculateSetCoins(sets);
  // Rule: Gradually increasing medal allocated by reps
  const medalAwarded = allocateMedalForReps(totalRepsInRun);

  mission.completedSets += sets;
  mission.totalRepsLoggedToday += totalRepsInRun;
  if (mission.completedSets >= mission.targetSets) {
    mission.isCompleted = true;
  }

  user.coins += coinsEarned;
  if (!user.earnedMedals.includes(medalAwarded.id)) {
    user.earnedMedals.push(medalAwarded.id);
  }
  user.streak = applyDailyActivity(user.streak, 'workout');

  // Feed reps into linked skill node & unlock children when optimal reps reached
  const tree = db.skillTreeByUser.get(userId) ?? [];
  const unlockedChildIds: string[] = [];
  const linkedNode = tree.find((n) => n.id === mission.linkedSkillNodeId);

  if (linkedNode && linkedNode.status !== 'locked') {
    linkedNode.currentReps += totalRepsInRun;
    if (linkedNode.currentReps >= linkedNode.optimalRepsToUnlock) {
      linkedNode.status = 'completed';
      for (const candidate of tree) {
        if (
          linkedNode.childIds.includes(candidate.id) &&
          candidate.status === 'locked'
        ) {
          const parentsDone = candidate.parentIds.every((pid) => {
            const p = tree.find((x) => x.id === pid);
            return p?.status === 'completed';
          });
          if (parentsDone) {
            candidate.status = 'unlocked';
            unlockedChildIds.push(candidate.id);
          }
        }
      }
    } else if (linkedNode.currentReps > 0) {
      linkedNode.status = 'in_progress';
    }
  }

  db.missionsByUser.set(userId, missions);
  db.skillTreeByUser.set(userId, tree);
  db.users.set(userId, user);

  res.json({
    summary: {
      missionId: mission.id,
      missionTitle: mission.title,
      completedSetsCount: sets,
      totalRepsInRun,
      coinsEarned,
      medalAwarded,
      medalValueAdded: medalAwarded.pointValue,
      unlockedNextSkillNodeId: unlockedChildIds[0] ?? null,
    },
    user,
    mission,
    skillTree: tree,
  });
}