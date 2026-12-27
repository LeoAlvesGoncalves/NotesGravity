import { jwtProvider } from '../providers/jwtProvider.js';
import { AppError } from '../utils/AppError.js';

export function authMiddleware(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(
      new AppError(
        'Token de autenticação não fornecido. Envie o header Authorization: Bearer <token>.',
        401,
        'TOKEN_MISSING',
      ),
    );
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return next(
      new AppError(
        'Formato do header Authorization inválido. Use: Bearer <token>.',
        401,
        'TOKEN_MALFORMED',
      ),
    );
  }

  const token = parts[1];

  try {
    const decoded = jwtProvider.verify(token);
    const userId = Number(decoded.sub);

    if (!Number.isInteger(userId) || userId <= 0) {
      return next(new AppError('Token JWT inválido.', 401, 'TOKEN_INVALID'));
    }

    req.user = {
      id: userId,
      email: decoded.email,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
