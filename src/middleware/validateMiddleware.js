import { AppError } from '../utils/AppError.js';
import { VALID_TASK_STATUSES } from '../configs/constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildValidationMiddleware(validator) {
  return (req, _res, next) => {
    const errors = validator(req.body || {});
    if (errors.length > 0) {
      return next(
        new AppError(
          'Dados da requisição inválidos.',
          400,
          'VALIDATION_ERROR',
          errors,
        ),
      );
    }
    return next();
  };
}

export const validateRegister = buildValidationMiddleware((body) => {
  const errors = [];

  if (typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push({ field: 'name', message: 'O nome deve ter pelo menos 2 caracteres.' });
  }

  if (typeof body.email !== 'string' || !EMAIL_REGEX.test(body.email.trim())) {
    errors.push({ field: 'email', message: 'Informe um e-mail válido.' });
  }

  if (typeof body.password !== 'string' || body.password.length < 6) {
    errors.push({ field: 'password', message: 'A senha deve ter pelo menos 6 caracteres.' });
  }

  return errors;
});

export const validateLogin = buildValidationMiddleware((body) => {
  const errors = [];

  if (typeof body.email !== 'string' || !EMAIL_REGEX.test(body.email.trim())) {
    errors.push({ field: 'email', message: 'Informe um e-mail válido.' });
  }

  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.push({ field: 'password', message: 'A senha é obrigatória.' });
  }

  return errors;
});

export const validateCreateTask = buildValidationMiddleware((body) => {
  const errors = [];

  if (typeof body.title !== 'string' || body.title.trim().length < 1) {
    errors.push({ field: 'title', message: 'O título da tarefa é obrigatório.' });
  } else if (body.title.trim().length > 160) {
    errors.push({ field: 'title', message: 'O título deve ter no máximo 160 caracteres.' });
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push({ field: 'description', message: 'A descrição deve ser um texto.' });
  }

  if (body.status !== undefined && !VALID_TASK_STATUSES.includes(body.status)) {
    errors.push({
      field: 'status',
      message: `Status inválido. Valores permitidos: ${VALID_TASK_STATUSES.join(', ')}.`,
    });
  }

  return errors;
});

export const validateUpdateTask = buildValidationMiddleware((body) => {
  const errors = [];

  if (body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 1) {
      errors.push({ field: 'title', message: 'O título não pode ser vazio.' });
    } else if (body.title.trim().length > 160) {
      errors.push({ field: 'title', message: 'O título deve ter no máximo 160 caracteres.' });
    }
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push({ field: 'description', message: 'A descrição deve ser um texto.' });
  }

  if (body.status !== undefined && !VALID_TASK_STATUSES.includes(body.status)) {
    errors.push({
      field: 'status',
      message: `Status inválido. Valores permitidos: ${VALID_TASK_STATUSES.join(', ')}.`,
    });
  }

  return errors;
});

export const validateYouTubeAttachment = buildValidationMiddleware((body) => {
  const errors = [];

  if (typeof body.url !== 'string' || body.url.trim().length === 0) {
    errors.push({ field: 'url', message: 'A URL do vídeo do YouTube é obrigatória.' });
  }

  return errors;
});
