import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDatabase, closeDatabase } from './connection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.join(__dirname, 'migrations');

export async function runMigrations() {
  const db = await getDatabase();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const files = (await fs.readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b));

  const appliedRows = await db.all('SELECT name FROM schema_migrations');
  const appliedSet = new Set(appliedRows.map((row) => row.name));

  let appliedCount = 0;

  for (const file of files) {
    if (appliedSet.has(file)) {
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const sql = await fs.readFile(filePath, 'utf-8');

    await db.exec('BEGIN TRANSACTION;');
    try {
      await db.exec(sql);
      await db.run('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
      await db.exec('COMMIT;');
      appliedCount += 1;
      console.log(`[migrate] ${appliedCount}° Aplicada: ${file}`);
    } catch (error) {
      await db.exec('ROLLBACK;');
      throw new Error(`Falha ao aplicar migration "${file}": ${error.message}`);
    }
  }
}

const isExecutedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isExecutedDirectly) {
  runMigrations()
    .then(async () => {
      await closeDatabase();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error('[migrate] Erro:', error.message);
      await closeDatabase();
      process.exit(1);
    });
}
