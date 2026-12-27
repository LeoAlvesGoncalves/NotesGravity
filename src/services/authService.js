import { userRepository } from '../repositories/userRepository.js';
import { hashProvider } from '../providers/hashProvider.js';
import { jwtProvider } from '../providers/jwtProvider.js';
import { authConfig } from '../configs/auth.js';
import { AppError } from '../utils/AppError.js';
import { normalizeEmail, trimString } from '../utils/normalizers.js';

export const authService = {
  async register({ name, email, password }) {
    const cleanName = trimString(name);
    const cleanEmail = normalizeEmail(email);

    const existingUser = await userRepository.findByEmail(cleanEmail);
    if (existingUser) {
      throw new AppError(
        'Já existe um usuário cadastrado com este e-mail.',
        409,
        'EMAIL_ALREADY_IN_USE',
        { email: cleanEmail },
      );
    }

    const passwordHash = await hashProvider.generate(password);
    const user = await userRepository.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
    });

    const token = jwtProvider.sign(
      { sub: user.id, email: user.email },
      { expiresIn: authConfig.expiresIn },
    );

    return {
      user,
      token,
      expiresIn: authConfig.expiresIn,
    };
  },

  async login({ email, password }) {
    const cleanEmail = normalizeEmail(email);
    const user = await userRepository.findByEmail(cleanEmail);

    if (!user) {
      throw new AppError(
        'E-mail ou senha inválidos.',
        401,
        'INVALID_CREDENTIALS',
      );
    }

    const passwordMatches = await hashProvider.compare(password, user.password_hash);
    if (!passwordMatches) {
      throw new AppError(
        'E-mail ou senha inválidos.',
        401,
        'INVALID_CREDENTIALS',
      );
    }

    const token = jwtProvider.sign(
      { sub: user.id, email: user.email },
      { expiresIn: authConfig.expiresIn },
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      token,
      expiresIn: authConfig.expiresIn,
    };
  },

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404, 'USER_NOT_FOUND');
    }
    return user;
  },
};
