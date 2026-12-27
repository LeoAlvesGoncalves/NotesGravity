import { Router } from 'express';
import { taskController } from '../controllers/taskController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
  validateCreateTask,
  validateUpdateTask,
} from '../middleware/validateMiddleware.js';
import { attachmentRoutes } from './attachmentRoutes.js';

const taskRoutes = Router();

taskRoutes.use(authMiddleware);

taskRoutes.post('/', validateCreateTask, taskController.create);
taskRoutes.get('/', taskController.list);
taskRoutes.get('/:id', taskController.getById);
taskRoutes.patch('/:id', validateUpdateTask, taskController.update);
taskRoutes.delete('/:id', taskController.remove);

taskRoutes.use('/:id/attachments', attachmentRoutes);

export { taskRoutes };
