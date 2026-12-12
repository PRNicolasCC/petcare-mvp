import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { dbPath } from './config.js';

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

export function initSchema() {
  const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  db.exec(schema);

  // Migración ligera para bases de datos creadas antes del borrado lógico de mascotas.
  const petColumns = db.prepare('PRAGMA table_info(pets)').all();
  if (!petColumns.some((column) => column.name === 'active')) {
    db.exec('ALTER TABLE pets ADD COLUMN active INTEGER NOT NULL DEFAULT 1');
  }
}

export function closeDb() {
  db.close();
}
