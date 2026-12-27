import { authService } from '../services/authService.js';
import { sendCreated, sendSuccess } from '../utils/response.js';

export const authController = {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      return sendCreated(res, result);
    } catch (error) {
      return next(error);
    }
  },

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      return sendSuccess(res, result);
    } catch (error) {
      return next(error);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getProfile(req.user.id);
      return sendSuccess(res, user);
    } catch (error) {
      return next(error);
    }
  },
};
