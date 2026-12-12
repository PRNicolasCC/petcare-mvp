import express from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { HttpError } from '../http-error.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { parse } from '../validation.js';

const router = express.Router();

const petSchema = z.object({
  name: z.string().trim().min(2, 'Escribe el nombre de la mascota').max(60),
  species: z.enum(['Perro', 'Gato', 'Ave', 'Otro'], { message: 'Selecciona una especie' }),
  breed: z.string().trim().max(80).optional().default('Mestizo (criollo)'),
  age: z.coerce.number().int().min(0).max(40).optional().nullable(),
  weight: z.coerce.number().min(0.1).max(120).optional().nullable(),
  notes: z.string().trim().max(300).optional().default(''),
});

function shapePet(row) {
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    breed: row.breed,
    age: row.age,
    weight: row.weight,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

router.get('/', requireAuth, requireRole('owner'), (req, res) => {
  const pets = db
    .prepare('SELECT * FROM pets WHERE owner_id = ? AND active = 1 ORDER BY created_at ASC')
    .all(req.user.id)
    .map(shapePet);
  res.json({ pets });
});

router.post('/', requireAuth, requireRole('owner'), (req, res) => {
  const data = parse(petSchema, req.body, 'Revisa los datos de la mascota');

  const id = Number(
    db
      .prepare(
        `INSERT INTO pets (owner_id, name, species, breed, age, weight, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        req.user.id,
        data.name,
        data.species,
        data.breed,
        data.age ?? null,
        data.weight ?? null,
        data.notes,
      ).lastInsertRowid,
  );

  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);
  res.status(201).json({ message: 'Mascota registrada', pet: shapePet(pet) });
});

router.delete('/:id', requireAuth, requireRole('owner'), (req, res) => {
  const id = Number(req.params.id);
  const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND owner_id = ? AND active = 1').get(
    id,
    req.user.id,
  );
  if (!pet) throw new HttpError(404, 'No encontramos esta mascota');

  const activeBookings = db
    .prepare(
      `SELECT COUNT(*) AS total FROM bookings
        WHERE pet_id = ? AND status IN ('pending', 'confirmed')`,
    )
    .get(id).total;
  if (activeBookings > 0) {
    throw new HttpError(409, 'No puedes eliminar una mascota con reservas activas');
  }

  db.prepare('UPDATE pets SET active = 0 WHERE id = ?').run(id);
  res.json({ message: 'Mascota eliminada' });
});

export default router;
