import jwt from 'jsonwebtoken';
import { isProduction, jwtSecret } from '../config.js';
import { db } from '../db.js';
import { HttpError } from '../http-error.js';

const COOKIE_NAME = 'petcare_token';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function publicUser(user) {
  const provider = db
    .prepare('SELECT id, name, category, zone FROM providers WHERE user_id = ?')
    .get(user.id);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    zone: user.zone || '',
    providerId: provider?.id ?? null,
    providerName: provider?.name ?? null,
    providerCategory: provider?.category ?? null,
  };
}

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email, name: user.name },
    jwtSecret,
    { expiresIn: '7d' },
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: MAX_AGE,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

export function requireAuth(req, _res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    next(new HttpError(401, 'Debes iniciar sesión para continuar'));
    return;
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) {
      next(new HttpError(401, 'La sesión ya no es válida'));
      return;
    }
    req.user = user;
    next();
  } catch {
    next(new HttpError(401, 'La sesión expiró. Inicia sesión de nuevo'));
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new HttpError(403, 'No tienes permiso para acceder a esta sección'));
      return;
    }
    next();
  };
}
