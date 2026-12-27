import jwt from 'jsonwebtoken';
import { authConfig } from '../configs/auth.js';

export const jwtProvider = {
  sign(payload, options = {}) {
    return jwt.sign(payload, authConfig.secret, {
      expiresIn: authConfig.expiresIn,
      ...options,
    });
  },

  verify(token) {
    return jwt.verify(token, authConfig.secret);
  },
};
