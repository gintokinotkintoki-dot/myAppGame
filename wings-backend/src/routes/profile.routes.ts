import { Router } from 'express';
import {
  getProfile,
  logDailyStreakActivity,
  updateCharacterSetup,
} from '../controllers/profile.controller';

export const profileRouter = Router();

profileRouter.get('/:userId', getProfile);
profileRouter.put('/:userId/character', updateCharacterSetup);
profileRouter.post('/:userId/streak', logDailyStreakActivity);