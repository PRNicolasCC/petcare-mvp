import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const serverRoot = path.resolve(__dirname, '..');
export const projectRoot = path.resolve(serverRoot, '..');
export const clientDist = path.join(projectRoot, 'client', 'dist');
export const dbPath = process.env.DB_PATH || path.join(serverRoot, 'data', 'petcare.db');
export const port = Number(process.env.PORT || 4000);
export const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
export const jwtSecret = process.env.JWT_SECRET || 'petcare-dev-secret-cambiar-en-produccion';
export const isProduction = process.env.NODE_ENV === 'production';
export const appTimeZone = process.env.APP_TIMEZONE || 'America/Bogota';
