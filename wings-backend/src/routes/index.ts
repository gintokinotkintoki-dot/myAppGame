import { Router } from 'express';
import { authRouter } from './auth.routes';
import { profileRouter } from './profile.routes';
import { missionsRouter } from './missions.routes';
import { skillTreeRouter } from './skillTree.routes';
import { leaderboardRouter } from './leaderboard.routes';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/profile', profileRouter);
apiRouter.use('/missions', missionsRouter);
apiRouter.use('/skill-tree', skillTreeRouter);
apiRouter.use('/leaderboard', leaderboardRouter);