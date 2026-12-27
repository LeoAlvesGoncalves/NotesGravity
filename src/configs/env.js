import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..', '..');

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

const parsePort = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const parseSizeMb = (value, fallback) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseCorsOrigin = (value) => {
  if (!value || value.trim() === '*') {
    return '*';
  }
  return value.split(',').map((origin) => origin.trim()).filter(Boolean);
};

export const env = {
  nodeEnv,
  isProduction,
  port: parsePort(process.env.PORT, 3333),
  rootDir,
  databasePath: path.resolve(rootDir, process.env.DATABASE_PATH || './src/database/app.sqlite'),
  jwtSecret: process.env.JWT_SECRET || (isProduction ? '' : 'dev-only-jwt-secret-change-in-production'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  uploadDir: path.resolve(rootDir, process.env.UPLOAD_DIR || './tmp'),
  maxUploadSizeMb: parseSizeMb(process.env.MAX_UPLOAD_SIZE_MB, 5),
  corsOrigin: parseCorsOrigin(process.env.CORS_ORIGIN),
};

if (env.isProduction && !env.jwtSecret) {
  throw new Error('JWT_SECRET deve ser definido em ambiente de produção.');
}
