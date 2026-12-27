import { AppError } from './AppError.js';

export function normalizeEmail(email) {
  if (typeof email !== 'string') {
    return '';
  }
  return email.trim().toLowerCase();
}

export function trimString(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

export function parsePositiveInt(value, fieldName = 'id') {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(
      `O parâmetro "${fieldName}" deve ser um número inteiro positivo.`,
      400,
      'INVALID_PARAMETER',
      { field: fieldName, received: value },
    );
  }
  return parsed;
}
