import express from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { HttpError } from '../http-error.js';
import { addDaysISO, isFutureSlot, nowHHMM, todayISO } from '../time.js';
import { CATEGORIES, ZONES } from '../seed.js';
import { parse } from '../validation.js';

const router = express.Router();

const listSchema = z.object({
  q: z.string().trim().max(80).optional().default(''),
  category: z.string().trim().optional().default(''),
  zone: z.string().trim().optional().default(''),
  maxPrice: z.coerce.number().int().positive().optional(),
  sort: z.enum(['rating', 'price', 'name']).optional().default('rating'),
});

function shapeProvider(row, services) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    zone: row.zone,
    address: row.address,
    priceFrom: row.price_from,
    minPrice: row.min_price ?? row.price_from,
    rating: row.rating,
    reviewsCount: row.reviews_count,
    phone: row.phone,
    services,
    nextSlot: row.next_slot
      ? {
          date: row.next_slot.slice(0, 10),
          startTime: row.next_slot.slice(11, 16),
        }
      : null,
  };
}

router.get('/meta', (_req, res) => {
  res.json({ categories: CATEGORIES, zones: ZONES });
});

router.get('/providers', (req, res) => {
  const filters = parse(listSchema, req.query, 'Revisa los filtros de búsqueda');
  const today = todayISO();
  const now = nowHHMM();
  const conditions = [];
  const params = [];

  if (filters.q) {
    conditions.push(`(
      p.name LIKE ? OR p.description LIKE ? OR p.zone LIKE ? OR
      EXISTS (SELECT 1 FROM services sx WHERE sx.provider_id = p.id AND sx.active = 1 AND sx.name LIKE ?)
    )`);
    const like = `%${filters.q}%`;
    params.push(like, like, like, like);
  }

  if (filters.category) {
    conditions.push(`p.category = ?`);
    params.push(filters.category);
  }

  if (filters.zone) {
    conditions.push(`p.zone = ?`);
    params.push(filters.zone);
  }

  if (filters.maxPrice) {
    conditions.push(
      `(SELECT MIN(price) FROM services sm WHERE sm.provider_id = p.id AND sm.active = 1) <= ?`,
    );
    params.push(filters.maxPrice);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = {
    rating: 'p.rating DESC, p.reviews_count DESC',
    price: 'min_price ASC, p.rating DESC',
    name: 'p.name ASC',
  }[filters.sort];

  const rows = db
    .prepare(
      `SELECT p.*,
        (SELECT MIN(price) FROM services sp WHERE sp.provider_id = p.id AND sp.active = 1) AS min_price,
        (SELECT MIN(a.date || 'T' || a.start_time)
           FROM availability a
          WHERE a.provider_id = p.id
            AND a.status = 'available'
            AND (a.date > ? OR (a.date = ? AND a.start_time > ?))) AS next_slot
       FROM providers p
       ${where}
       ORDER BY ${orderBy}`,
    )
    .all(today, today, now, ...params);

  const ids = rows.map((row) => row.id);
  let servicesByProvider = new Map();
  if (ids.length) {
    const placeholders = ids.map(() => '?').join(',');
    const services = db
      .prepare(
        `SELECT id, provider_id, name, category, description, price, duration_min
           FROM services
          WHERE provider_id IN (${placeholders}) AND active = 1
          ORDER BY price ASC`,
      )
      .all(...ids);
    servicesByProvider = services.reduce((map, service) => {
      const list = map.get(service.provider_id) || [];
      list.push({
        id: service.id,
        name: service.name,
        category: service.category,
        description: service.description,
        price: service.price,
        durationMin: service.duration_min,
      });
      map.set(service.provider_id, list);
      return map;
    }, new Map());
  }

  res.json({
    providers: rows.map((row) => shapeProvider(row, servicesByProvider.get(row.id) || [])),
    total: rows.length,
    filters,
  });
});

router.get('/providers/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Proveedor inválido');

  const row = db
    .prepare(
      `SELECT p.*,
        (SELECT MIN(price) FROM services sp WHERE sp.provider_id = p.id AND sp.active = 1) AS min_price
       FROM providers p WHERE p.id = ?`,
    )
    .get(id);

  if (!row) throw new HttpError(404, 'No encontramos este proveedor');

  const services = db
    .prepare(
      `SELECT id, name, category, description, price, duration_min
         FROM services WHERE provider_id = ? AND active = 1 ORDER BY price ASC`,
    )
    .all(id)
    .map((service) => ({
      id: service.id,
      name: service.name,
      category: service.category,
      description: service.description,
      price: service.price,
      durationMin: service.duration_min,
    }));

  const availability = db
    .prepare(
      `SELECT id, date, start_time, end_time, status
         FROM availability
        WHERE provider_id = ? AND date >= ? AND date <= ?
        ORDER BY date ASC, start_time ASC`,
    )
    .all(id, todayISO(), addDaysISO(13));

  const days = [];
  const byDate = new Map();
  for (const slot of availability) {
    if (!byDate.has(slot.date)) {
      const day = { date: slot.date, slots: [] };
      byDate.set(slot.date, day);
      days.push(day);
    }
    byDate.get(slot.date).slots.push({
      id: slot.id,
      startTime: slot.start_time,
      endTime: slot.end_time,
      status: slot.status,
      isPast: !isFutureSlot(slot.date, slot.start_time),
    });
  }

  const provider = shapeProvider(row, services);
  res.json({ provider, services, availability: days });
});

router.get('/providers/:id/availability', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Proveedor inválido');

  const date = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato AAAA-MM-DD')
    .parse(req.query.date || todayISO());

  const provider = db.prepare('SELECT id, name FROM providers WHERE id = ?').get(id);
  if (!provider) throw new HttpError(404, 'No encontramos este proveedor');

  const slots = db
    .prepare(
      `SELECT id, date, start_time, end_time, status
         FROM availability
        WHERE provider_id = ? AND date = ?
        ORDER BY start_time ASC`,
    )
    .all(id, date)
    .map((slot) => ({
      id: slot.id,
      startTime: slot.start_time,
      endTime: slot.end_time,
      status: slot.status,
      isPast: !isFutureSlot(slot.date, slot.start_time),
    }));

  res.json({ date, slots });
});

export default router;
