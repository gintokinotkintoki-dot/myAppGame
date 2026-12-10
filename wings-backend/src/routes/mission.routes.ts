import { Router } from 'express';
import { completeMission, listMissions } from '../controllers/missions.controller';

export const missionsRouter = Router();

missionsRouter.get('/:userId', listMissions);
missionsRouter.post('/:userId/:missionId/complete', completeMission);