import fs from 'node:fs';
import path from 'node:path';

// Base de datos aislada para las pruebas automatizadas.
const testDbPath = path.join('/tmp/opencode', 'petcare-test.db');
fs.mkdirSync(path.dirname(testDbPath), { recursive: true });
for (const suffix of ['', '-wal', '-shm']) {
  try {
    fs.unlinkSync(`${testDbPath}${suffix}`);
  } catch {
    // El archivo puede no existir todavía.
  }
}
process.env.DB_PATH = testDbPath;
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const { initSchema } = await import('../src/db.js');
const { seedDatabase } = await import('../src/seed.js');

initSchema();
seedDatabase();
