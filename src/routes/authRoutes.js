import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateLogin, validateRegister } from '../middleware/validateMiddleware.js';

const authRoutes = Router();

authRoutes.post('/register', validateRegister, authController.register);
authRoutes.post('/login', validateLogin, authController.login);
authRoutes.get('/me', authMiddleware, authController.me);

export { authRoutes };
