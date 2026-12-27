import { env } from './env.js';

export const uploadConfig = {
  directory: env.uploadDir,
  maxFileSizeBytes: Math.round(env.maxUploadSizeMb * 1024 * 1024),
  maxFileSizeMb: env.maxUploadSizeMb,
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  fieldName: 'image',
};
