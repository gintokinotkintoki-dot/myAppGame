import { Router } from 'express';
import { createGuestSession, loginAccount } from '../controllers/auth.controller';

export const authRouter = Router();

authRouter.post('/guest', createGuestSession);
authRouter.post('/login', loginAccount);