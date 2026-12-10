import { Router } from 'express';
import { addSkillNodeReps, getSkillTree } from '../controllers/skillTree.controller';

export const skillTreeRouter = Router();

skillTreeRouter.get('/:userId', getSkillTree);
skillTreeRouter.post('/:userId/:nodeId/reps', addSkillNodeReps);