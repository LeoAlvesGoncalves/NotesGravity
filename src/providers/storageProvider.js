import fs from 'node:fs/promises';
import path from 'node:path';
import { uploadConfig } from '../configs/upload.js';
import { env } from '../configs/env.js';

export const storageProvider = {
  async ensureUploadDir() {
    await fs.mkdir(uploadConfig.directory, { recursive: true });
  },

  resolveSafePath(filePath) {
    if (!filePath) {
      return null;
    }

    const absolutePath = path.isAbsolute(filePath)
      ? path.resolve(filePath)
      : path.resolve(env.rootDir, filePath);

    const normalizedUploadDir = path.resolve(uploadConfig.directory);
    const relative = path.relative(normalizedUploadDir, absolutePath);

    // Impede path traversal fora da pasta de uploads
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      return null;
    }

    return absolutePath;
  },

  toRelativePath(absolutePath) {
    return path.relative(env.rootDir, absolutePath).replace(/\\/g, '/');
  },

  async deleteFile(filePath) {
    const safePath = this.resolveSafePath(filePath);
    if (!safePath) {
      return false;
    }

    try {
      await fs.unlink(safePath);
      return true;
    } catch (error) {
      if (error.code === 'ENOENT') {
        return false;
      }
      throw error;
    }
  },
};
