import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { uploadConfig } from '../configs/upload.js';
import { AppError } from '../utils/AppError.js';

if (!fs.existsSync(uploadConfig.directory)) {
  fs.mkdirSync(uploadConfig.directory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(uploadConfig.directory, { recursive: true });
    cb(null, uploadConfig.directory);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, uniqueName);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const isMimeValid = uploadConfig.allowedMimeTypes.includes(file.mimetype);
  const isExtValid = uploadConfig.allowedExtensions.includes(ext);

  if (!isMimeValid || !isExtValid) {
    return cb(
      new AppError(
        `Tipo de arquivo não suportado. Envie apenas imagens nos formatos: ${uploadConfig.allowedExtensions.join(', ')}.`,
        415,
        'UNSUPPORTED_FILE_TYPE',
        {
          receivedMimeType: file.mimetype,
          receivedExtension: ext,
          allowedMimeTypes: uploadConfig.allowedMimeTypes,
          allowedExtensions: uploadConfig.allowedExtensions,
        },
      ),
    );
  }

  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: uploadConfig.maxFileSizeBytes,
    files: 1,
  },
});

export const uploadImageMiddleware = upload.single(uploadConfig.fieldName);
