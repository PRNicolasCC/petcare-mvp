import express from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { HttpError } from '../http-error.js';
import { isFutureSlot } from '../time.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { parse } from '../validation.js';
import {
  getBookingById,
  listBookingsForOwner,
  listBookingsForProvider,
} from '../booking-utils.js';

const router = express.Router();

const bookingSchema = z.object({
  petId: z.coerce.number().int().positive(),
  serviceId: z.coerce.number().int().positive(),
  availabilityId: z.coerce.number().int().positive(),
  notes: z.string().trim().max(300).optional().default(''),
});

router.get('/', requireAuth, (req, res) => {
  if (req.user.role === 'provider') {
    const provider = db.prepare('SELECT id FROM providers WHERE user_id = ?').get(req.user.id);
    if (!provider) throw new HttpError(404, 'No tienes un perfil de proveedor');
    res.json({ bookings: listBookingsForProvider(provider.id) });
    return;
  }

  res.json({ bookings: listBookingsForOwner(req.user.id) });
});

router.post('/', requireAuth, requireRole('owner'), (req, res) => {
  const data = parse(bookingSchema, req.body, 'Revisa los datos de la reserva');

  const service = db
    .prepare(
      `SELECT s.*, p.name AS provider_name
         FROM services s
         JOIN providers p ON p.id = s.provider_id
        WHERE s.id = ? AND s.active = 1`,
    )
    .get(data.serviceId);
  if (!service) throw new HttpError(404, 'El servicio ya no está disponible');

  const pet = db
    .prepare('SELECT * FROM pets WHERE id = ? AND owner_id = ? AND active = 1')
    .get(data.petId, req.user.id);
  if (!pet) throw new HttpError(404, 'Selecciona una mascota registrada');

  const slot = db
    .prepare('SELECT * FROM availability WHERE id = ? AND provider_id = ?')
    .get(data.availabilityId, service.provider_id);
  if (!slot) throw new HttpError(404, 'El horario seleccionado no existe');
  if (slot.status !== 'available') {
    throw new HttpError(409, 'Ese horario acaba de ocuparse. Elige otra franja.');
  }
  if (!isFutureSlot(slot.date, slot.start_time)) {
    throw new HttpError(409, 'Ese horario ya pasó. Elige otra franja.');
  }

  let bookingId;
  try {
    bookingId = db.transaction(() => {
      const id = Number(
        db
          .prepare(
            `INSERT INTO bookings
              (owner_id, pet_id, provider_id, service_id, availability_id, date, start_time, end_time, status, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
          )
          .run(
            req.user.id,
            pet.id,
            service.provider_id,
            service.id,
            slot.id,
            slot.date,
            slot.start_time,
            slot.end_time,
            data.notes,
          ).lastInsertRowid,
      );
      db.prepare(`UPDATE availability SET status = 'held' WHERE id = ?`).run(slot.id);
      return id;
    })();
  } catch (error) {
    if (String(error.code || '').includes('SQLITE_CONSTRAINT')) {
      throw new HttpError(409, 'Ese horario acaba de ocuparse. Elige otra franja.');
    }
    throw error;
  }

  res.status(201).json({
    message: 'Solicitud enviada. El proveedor confirmará la reserva.',
    booking: getBookingById(bookingId),
  });
});

router.patch('/:id/cancel', requireAuth, requireRole('owner'), (req, res) => {
  const id = Number(req.params.id);
  const booking = db
    .prepare('SELECT * FROM bookings WHERE id = ? AND owner_id = ?')
    .get(id, req.user.id);
  if (!booking) throw new HttpError(404, 'No encontramos esta reserva');
  if (booking.status !== 'pending') {
    throw new HttpError(409, 'Solo puedes cancelar solicitudes pendientes');
  }

  db.transaction(() => {
    db.prepare(
      `UPDATE bookings SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?`,
    ).run(id);
    if (booking.availability_id) {
      db.prepare(`UPDATE availability SET status = 'available' WHERE id = ?`).run(
        booking.availability_id,
      );
    }
  })();

  res.json({ message: 'Solicitud cancelada', booking: getBookingById(id) });
});

router.get('/:id', requireAuth, (req, res) => {
  const booking = getBookingById(Number(req.params.id));
  if (!booking) throw new HttpError(404, 'No encontramos esta reserva');

  const isOwner = booking.owner.id === req.user.id;
  const provider = db.prepare('SELECT id FROM providers WHERE user_id = ?').get(req.user.id);
  const isProvider = provider && booking.provider.id === provider.id;
  if (!isOwner && !isProvider) throw new HttpError(403, 'No puedes consultar esta reserva');

  res.json({ booking });
});

export default router;
