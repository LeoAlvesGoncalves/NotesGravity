import { getDatabase } from '../database/connection.js';

export const taskRepository = {
  async create({ userId, title, description, status }) {
    const db = await getDatabase();
    const result = await db.run(
      `INSERT INTO tasks (user_id, title, description, status)
       VALUES (?, ?, ?, ?)`,
      [userId, title, description, status],
    );

    return this.findById(result.lastID);
  },

  async findAllByUserId(userId, { status } = {}) {
    const db = await getDatabase();

    if (status) {
      return db.all(
        `SELECT id, user_id, title, description, status, created_at, updated_at
         FROM tasks
         WHERE user_id = ? AND status = ?
         ORDER BY created_at DESC, id DESC`,
        [userId, status],
      );
    }

    return db.all(
      `SELECT id, user_id, title, description, status, created_at, updated_at
       FROM tasks
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`,
      [userId],
    );
  },

  async findById(id) {
    const db = await getDatabase();
    return db.get(
      `SELECT id, user_id, title, description, status, created_at, updated_at
       FROM tasks
       WHERE id = ?`,
      [id],
    );
  },

  async update(id, { title, description, status }) {
    const db = await getDatabase();
    await db.run(
      `UPDATE tasks
       SET title = ?,
           description = ?,
           status = ?,
           updated_at = datetime('now')
       WHERE id = ?`,
      [title, description, status, id],
    );

    return this.findById(id);
  },

  async delete(id) {
    const db = await getDatabase();
    const result = await db.run('DELETE FROM tasks WHERE id = ?', [id]);
    return result.changes > 0;
  },
};
