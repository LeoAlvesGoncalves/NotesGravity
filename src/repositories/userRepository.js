import { getDatabase } from '../database/connection.js';

export const userRepository = {
  async findByEmail(email) {
    const db = await getDatabase();
    return db.get(
      'SELECT id, name, email, password_hash, created_at, updated_at FROM users WHERE email = ?',
      [email],
    );
  },

  async findById(id) {
    const db = await getDatabase();
    return db.get(
      'SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?',
      [id],
    );
  },

  async create({ name, email, passwordHash }) {
    const db = await getDatabase();
    const result = await db.run(
      `INSERT INTO users (name, email, password_hash)
       VALUES (?, ?, ?)`,
      [name, email, passwordHash],
    );

    return this.findById(result.lastID);
  },
};
