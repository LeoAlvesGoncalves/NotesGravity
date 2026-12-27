import bcrypt from 'bcryptjs';
import { authConfig } from '../configs/auth.js';

export const hashProvider = {
  async generate(plainText) {
    return bcrypt.hash(plainText, authConfig.saltRounds);
  },

  async compare(plainText, hashedValue) {
    return bcrypt.compare(plainText, hashedValue);
  },
};
