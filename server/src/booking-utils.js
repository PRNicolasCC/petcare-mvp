import { db } from './db.js';

export const BOOKING_SELECT = `
  SELECT b.*,
         p.name AS provider_name,
         p.zone AS provider_zone,
         p.category AS provider_category,
         p.address AS provider_address,
         s.name AS service_name,
         s.price AS service_price,
         s.duration_min AS service_duration,
         pet.name AS pet_name,
         pet.species AS pet_species,
         pet.breed AS pet_breed,
         u.name AS owner_name,
         u.phone AS owner_phone,
         u.email AS owner_email
    FROM bookings b
    JOIN providers p ON p.id = b.provider_id
    JOIN services s ON s.id = b.service_id
    JOIN pets pet ON pet.id = b.pet_id
    JOIN users u ON u.id = b.owner_id
`;

export function shapeBooking(row) {
  return {
    id: row.id,
    status: row.status,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    provider: {
      id: row.provider_id,
      name: row.provider_name,
      zone: row.provider_zone,
      category: row.provider_category,
      address: row.provider_address,
    },
    service: {
      id: row.service_id,
      name: row.service_name,
      price: row.service_price,
      durationMin: row.service_duration,
    },
    pet: {
      id: row.pet_id,
      name: row.pet_name,
      species: row.pet_species,
      breed: row.pet_breed,
    },
    owner: {
      id: row.owner_id,
      name: row.owner_name,
      phone: row.owner_phone,
      email: row.owner_email,
    },
  };
}

export function getBookingById(id) {
  const row = db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(id);
  return row ? shapeBooking(row) : null;
}

export function listBookingsForOwner(ownerId) {
  return db
    .prepare(`${BOOKING_SELECT} WHERE b.owner_id = ? ORDER BY b.date DESC, b.start_time DESC`)
    .all(ownerId)
    .map(shapeBooking);
}

export function listBookingsForProvider(providerId) {
  return db
    .prepare(
      `${BOOKING_SELECT}
       WHERE b.provider_id = ?
       ORDER BY CASE b.status WHEN 'pending' THEN 0 WHEN 'confirmed' THEN 1 ELSE 2 END,
                b.date ASC, b.start_time ASC`,
    )
    .all(providerId)
    .map(shapeBooking);
}
