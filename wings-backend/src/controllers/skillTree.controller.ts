import { Request, Response } from 'express';
import { createDefaultSkillTree, db } from '../db/memoryDb';

export function getSkillTree(req: Request, res: Response): void {
  const { userId } = req.params;
  if (!db.users.has(userId)) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const nodes = db.skillTreeByUser.get(userId) ?? createDefaultSkillTree();
  db.skillTreeByUser.set(userId, nodes);
  res.json({ nodes });
}

export function addSkillNodeReps(req: Request, res: Response): void {
  const { userId, nodeId } = req.params;
  const { repsToAdd } = req.body as { repsToAdd: number };

  const user = db.users.get(userId);
  const nodes = db.skillTreeByUser.get(userId);
  if (!user || !nodes) {
    res.status(404).json({ error: 'User or skill tree not found' });
    return;
  }

  const node = nodes.find((n) => n.id === nodeId);
  if (!node) {
    res.status(404).json({ error: 'Skill node not found' });
    return;
  }
  if (node.status === 'locked') {
    res.status(400).json({ error: 'Skill node is still locked' });
    return;
  }

  node.currentReps += Math.max(0, Number(repsToAdd) || 0);
  const unlockedChildIds: string[] = [];

  if (node.currentReps >= node.optimalRepsToUnlock) {
    node.status = 'completed';
    for (const candidate of nodes) {
      if (node.childIds.includes(candidate.id) && candidate.status === 'locked') {
        const allParentsDone = candidate.parentIds.every((pid) => {
          const parent = nodes.find((p) => p.id === pid);
          return parent?.status === 'completed';
        });
        if (allParentsDone) {
          candidate.status = 'unlocked';
          unlockedChildIds.push(candidate.id);
        }
      }
    }
  } else if (node.currentReps > 0) {
    node.status = 'in_progress';
  }

  // Gradually evolve character morphStage (1..5) as tree grows
  const trainable = nodes.filter((n) => n.id !== 'you_root');
  const ratio =
    trainable.length > 0
      ? trainable.reduce(
          (sum, n) =>
            sum +
            (n.status === 'completed'
              ? 1
              : Math.min(1, n.currentReps / Math.max(1, n.optimalRepsToUnlock)) * 0.6),
          0
        ) / trainable.length
      : 0;

  const scaled = ratio * 4;
  user.character.morphStage = Math.min(5, Math.floor(scaled) + 1) as 1 | 2 | 3 | 4 | 5;
  user.character.morphProgress =
    user.character.morphStage === 5
      ? 1
      : Number((scaled - Math.floor(scaled)).toFixed(2));

  db.skillTreeByUser.set(userId, nodes);
  db.users.set(userId, user);

  res.json({
    node,
    unlockedChildIds,
    character: user.character,
    nodes,
  });
}