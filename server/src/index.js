import { createApp } from './app.js';
import { port } from './config.js';
import { db, initSchema } from './db.js';
import { DEMO_PASSWORD, seedDatabase } from './seed.js';

initSchema();

const userCount = db.prepare('SELECT COUNT(*) AS total FROM users').get().total;
if (userCount === 0) {
  const result = seedDatabase();
  console.log('Base de datos inicial sembrada:', result);
}

const app = createApp();

const server = app.listen(port, () => {
  console.log(`PetCare API escuchando en http://localhost:${port}`);
  console.log(`Cuenta propietaria: maria@petcare.co / ${DEMO_PASSWORD}`);
  console.log(`Cuenta proveedor:   andres@petcare.co / ${DEMO_PASSWORD}`);
});

function shutdown(signal) {
  console.log(`\n${signal} recibido. Cerrando servidor...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
