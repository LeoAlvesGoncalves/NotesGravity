import { taskService } from '../services/taskService.js';
import { parsePositiveInt } from '../utils/normalizers.js';
import { sendCreated, sendNoContent, sendSuccess } from '../utils/response.js';

export const taskController = {
  async create(req, res, next) {
    try {
      const task = await taskService.create(req.user.id, req.body);
      return sendCreated(res, task);
    } catch (error) {
      return next(error);
    }
  },

  async list(req, res, next) {
    try {
      const tasks = await taskService.list(req.user.id, {
        status: req.query.status,
      });
      return sendSuccess(res, tasks, 200, { total: tasks.length });
    } catch (error) {
      return next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const taskId = parsePositiveInt(req.params.id, 'id');
      const task = await taskService.getById(taskId, req.user.id);
      return sendSuccess(res, task);
    } catch (error) {
      return next(error);
    }
  },

  async update(req, res, next) {
    try {
      const taskId = parsePositiveInt(req.params.id, 'id');
      const task = await taskService.update(taskId, req.user.id, req.body);
      return sendSuccess(res, task);
    } catch (error) {
      return next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const taskId = parsePositiveInt(req.params.id, 'id');
      await taskService.remove(taskId, req.user.id);
      return sendNoContent(res);
    } catch (error) {
      return next(error);
    }
  },
};
