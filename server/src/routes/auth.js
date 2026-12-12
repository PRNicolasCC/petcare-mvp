import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db.js';
import { HttpError } from '../http-error.js';
import {
  clearAuthCookie,
  publicUser,
  requireAuth,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { CATEGORY_VALUES, parse } from '../validation.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre completo').max(80),
  email: z.string().trim().toLowerCase().email('Escribe un correo válido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').max(72),
  role: z.enum(['owner', 'provider'], { message: 'Selecciona un tipo de cuenta' }),
  phone: z.string().trim().max(20).optional().default(''),
  zone: z.string().trim().min(2, 'Selecciona una zona').max(60),
  businessName: z.string().trim().max(100).optional().default(''),
  category: z.enum(CATEGORY_VALUES).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Escribe un correo válido'),
  password: z.string().min(1, 'Escribe tu contraseña'),
});

router.post('/register', (req, res) => {
  const data = parse(registerSchema, req.body, 'Revisa los datos de registro');

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(data.email);
  if (existing) {
    throw new HttpError(409, 'Ya existe una cuenta con este correo');
  }

  const passwordHash = bcrypt.hashSync(data.password, 10);

  const userId = db.transaction(() => {
    const id = Number(
      db
        .prepare(
          `INSERT INTO users (name, email, password_hash, role, phone, zone)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .run(data.name, data.email, passwordHash, data.role, data.phone, data.zone).lastInsertRowid,
    );

    if (data.role === 'provider') {
      db.prepare(
        `INSERT INTO providers (user_id, name, category, description, zone, address, price_from, rating, reviews_count, phone)
         VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, ?)`,
      ).run(
        id,
        data.businessName || data.name,
        data.category || 'veterinaria',
        'Proveedor registrado en PetCare. Completa la descripción de tus servicios.',
        data.zone,
        '',
        data.phone,
      );
    }

    return id;
  })();

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const token = signToken(user);
  setAuthCookie(res, token);

  res.status(201).json({
    message: 'Cuenta creada correctamente',
    user: publicUser(user),
  });
});

router.post('/login', (req, res) => {
  const data = parse(loginSchema, req.body, 'Revisa los datos de acceso');
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(data.email);

  if (!user || !bcrypt.compareSync(data.password, user.password_hash)) {
    throw new HttpError(401, 'Correo o contraseña incorrectos');
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  res.json({
    message: 'Bienvenido de nuevo',
    user: publicUser(user),
  });
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Sesión cerrada' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
