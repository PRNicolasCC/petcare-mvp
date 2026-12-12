import fs from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { ZodError } from 'zod';
import { clientDist, clientOrigin, isProduction } from './config.js';
import { HttpError } from './http-error.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import petRoutes from './routes/pets.js';
import bookingRoutes from './routes/bookings.js';
import providerRoutes from './routes/provider.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(
    cors({
      origin: clientOrigin,
      credentials: true,
    }),
  );
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'PetCare API', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/catalog', catalogRoutes);
  app.use('/api/pets', petRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/provider', providerRoutes);

  app.use('/api', (_req, _res, next) => {
    next(new HttpError(404, 'La ruta solicitada no existe'));
  });

  if (isProduction && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.use((req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      res.sendFile('index.html', { root: clientDist });
    });
  }

  app.use((error, _req, res, _next) => {
    if (error instanceof ZodError) {
      res.status(400).json({
        error: 'Revisa los datos ingresados',
        details: error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    if (error instanceof HttpError) {
      res.status(error.status).json({
        error: error.message,
        ...(error.details ? { details: error.details } : {}),
      });
      return;
    }

    if (String(error.code || '').includes('SQLITE_CONSTRAINT')) {
      res.status(409).json({ error: 'La operación entra en conflicto con datos existentes' });
      return;
    }

    if (!isProduction) console.error(error);
    res.status(500).json({ error: 'Ocurrió un error inesperado. Intenta de nuevo.' });
  });

  return app;
}
