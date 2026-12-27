import { Router } from 'express';
import { authRoutes } from './authRoutes.js';
import { taskRoutes } from './taskRoutes.js';
import { authController } from '../controllers/authController.js';
import { validateRegister } from '../middleware/validateMiddleware.js';

const routes = Router();

routes.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

routes.use('/auth', authRoutes);
// Alias opcional para cadastro de usuário
routes.post('/users', validateRegister, authController.register);
routes.use('/tasks', taskRoutes);

export { routes };
