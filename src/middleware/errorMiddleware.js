import multer from 'multer';
import { env } from '../configs/env.js';
import { uploadConfig } from '../configs/upload.js';
import { AppError } from '../utils/AppError.js';

export function notFoundMiddleware(req, _res, next) {
  next(
    new AppError(
      `Rota não encontrada: ${req.method} ${req.originalUrl}`,
      404,
      'ROUTE_NOT_FOUND',
    ),
  );
}

export function errorMiddleware(err, _req, res, _next) {
  let statusCode = 500;
  let errorCode = 'INTERNAL_SERVER_ERROR';
  let message = 'Erro interno do servidor.';
  let details = null;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.code;
    message = err.message;
    details = err.details;
  } else if (err?.name === 'TokenExpiredError') {
    statusCode = 401;
    errorCode = 'TOKEN_EXPIRED';
    message = 'Token JWT expirado. Faça login novamente.';
  } else if (err?.name === 'JsonWebTokenError' || err?.name === 'NotBeforeError') {
    statusCode = 401;
    errorCode = 'TOKEN_INVALID';
    message = 'Token JWT inválido.';
  } else if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      errorCode = 'FILE_TOO_LARGE';
      message = `A imagem excede o limite máximo permitido de ${uploadConfig.maxFileSizeMb} MB.`;
      details = { maxSizeMb: uploadConfig.maxFileSizeMb };
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      statusCode = 400;
      errorCode = 'UNEXPECTED_FILE_FIELD';
      message = `Campo de arquivo inesperado. Envie apenas o campo "${uploadConfig.fieldName}".`;
      details = { expectedField: uploadConfig.fieldName, receivedField: err.field };
    } else {
      statusCode = 400;
      errorCode = 'UPLOAD_ERROR';
      message = `Erro no upload do arquivo: ${err.message}`;
    }
  } else if (err?.code === 'SQLITE_CONSTRAINT' || err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    if (err.message?.toLowerCase().includes('unique')) {
      statusCode = 409;
      errorCode = 'UNIQUE_CONSTRAINT_VIOLATION';
      message = 'Já existe um registro com este valor único.';
    } else if (err.message?.toLowerCase().includes('foreign key')) {
      statusCode = 400;
      errorCode = 'FOREIGN_KEY_CONSTRAINT_VIOLATION';
      message = 'Referência inválida a outro registro.';
    } else {
      statusCode = 400;
      errorCode = 'DATABASE_CONSTRAINT_ERROR';
      message = 'Violação de restrição no banco de dados.';
    }
  } else if (err?.type === 'entity.parse.failed') {
    statusCode = 400;
    errorCode = 'INVALID_JSON';
    message = 'O corpo da requisição contém JSON inválido.';
  } else if (!env.isProduction && err?.message) {
    message = err.message;
  }

  const payload = {
    status: 'error',
    error: errorCode,
    message,
  };

  if (details !== null && details !== undefined) {
    payload.details = details;
  }

  if (!env.isProduction && err?.stack && statusCode >= 500) {
    payload.stack = err.stack;
  }

  if (statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  return res.status(statusCode).json(payload);
}
