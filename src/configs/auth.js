import { env } from './env.js';

export const authConfig = {
  secret: env.jwtSecret,
  expiresIn: env.jwtExpiresIn || '1d',
  saltRounds: 10,
};
