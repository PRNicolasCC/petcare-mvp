import express from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { HttpError } from '../http-error.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getBookingById, listBookingsForProvider } from '../booking-utils.js';
import { parse } from '../validation.js';

const router = express.Router();

router.use(requireAuth, requireRole('provider'));

function providerFor(userId) {
  const provider = db.prepare('SELECT * FROM providers WHERE user_id = ?').get(userId);
  if (!provider) throw new HttpError(404, 'No tienes un perfil de proveedor');
  return provider;
}

router.get('/requests', (req, res) => {
  const provider = providerFor(req.user.id);
  res.json({ requests: listBookingsForProvider(provider.id) });
});

router.get('/summary', (req, res) => {
  const provider = providerFor(req.user.id);
  const counts = db
    .prepare(
      `SELECT status, COUNT(*) AS total
         FROM bookings
        WHERE provider_id = ?
        GROUP BY status`,
    )
    .all(provider.id);
  const byStatus = Object.fromEntries(counts.map((row) => [row.status, row.total]));
  res.json({
    provider: { id: provider.id, name: provider.name, category: provider.category, zone: provider.zone },
    summary: {
      pending: byStatus.pending || 0,
      confirmed: byStatus.confirmed || 0,
      attended: byStatus.attended || 0,
      rejected: byStatus.rejected || 0,
      cancelled: byStatus.cancelled || 0,
      total: Object.values(byStatus).reduce((sum, value) => sum + value, 0),
    },
  });
});

const updateSchema = z.object({
  status: z.enum(['confirmed', 'rejected', 'attended'], {
    message: 'Selecciona una acción válida',
  }),
});

router.patch('/requests/:id', (req, res) => {
  const provider = providerFor(req.user.id);
  const data = parse(updateSchema, req.body, 'Selecciona una acción válida');
  const booking = db
    .prepare('SELECT * FROM bookings WHERE id = ? AND provider_id = ?')
    .get(Number(req.params.id), provider.id);
  if (!booking) throw new HttpError(404, 'No encontramos esta solicitud');

  const allowed = {
    pending: ['confirmed', 'rejected'],
    confirmed: ['attended'],
  };
  if (!allowed[booking.status]?.includes(data.status)) {
    throw new HttpError(409, 'Esta solicitud ya no permite esa acción');
  }

  db.transaction(() => {
    db.prepare(
      `UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?`,
    ).run(data.status, booking.id);

    if (booking.availability_id) {
      const availabilityStatus = data.status === 'rejected' ? 'available' : 'booked';
      db.prepare('UPDATE availability SET status = ? WHERE id = ?').run(
        availabilityStatus,
        booking.availability_id,
      );
    }
  })();

  res.json({
    message:
      data.status === 'confirmed'
        ? 'Reserva confirmada'
        : data.status === 'rejected'
          ? 'Solicitud rechazada'
          : 'Reserva marcada como atendida',
    booking: getBookingById(booking.id),
  });
});

export default router;
