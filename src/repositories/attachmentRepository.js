import { getDatabase } from '../database/connection.js';

export const attachmentRepository = {
  async create({
    taskId,
    type,
    url = null,
    filePath = null,
    fileName = null,
    mimeType = null,
    size = null,
  }) {
    const db = await getDatabase();
    const result = await db.run(
      `INSERT INTO task_attachments (task_id, type, url, file_path, file_name, mime_type, size)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [taskId, type, url, filePath, fileName, mimeType, size],
    );

    return this.findById(result.lastID);
  },

  async findById(id) {
    const db = await getDatabase();
    return db.get(
      `SELECT id, task_id, type, url, file_path, file_name, mime_type, size, created_at
       FROM task_attachments
       WHERE id = ?`,
      [id],
    );
  },

  async findByTaskId(taskId) {
    const db = await getDatabase();
    return db.all(
      `SELECT id, task_id, type, url, file_path, file_name, mime_type, size, created_at
       FROM task_attachments
       WHERE task_id = ?
       ORDER BY created_at DESC, id DESC`,
      [taskId],
    );
  },

  async findByTaskIds(taskIds) {
    if (!taskIds.length) {
      return [];
    }

    const db = await getDatabase();
    const placeholders = taskIds.map(() => '?').join(', ');
    return db.all(
      `SELECT id, task_id, type, url, file_path, file_name, mime_type, size, created_at
       FROM task_attachments
       WHERE task_id IN (${placeholders})
       ORDER BY created_at DESC, id DESC`,
      taskIds,
    );
  },

  async delete(id) {
    const db = await getDatabase();
    const result = await db.run('DELETE FROM task_attachments WHERE id = ?', [id]);
    return result.changes > 0;
  },
};
