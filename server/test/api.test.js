import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();
const owner = request.agent(app);
const provider = request.agent(app);
const anonymous = request(app);

const OWNER = { email: 'maria@petcare.co', password: 'PetCare123' };
const PROVIDER = { email: 'andres@petcare.co', password: 'PetCare123' };

async function login(agent, credentials) {
  const response = await agent.post('/api/auth/login').send(credentials);
  expect(response.status).toBe(200);
  return response.body.user;
}

function firstAvailableSlot(availability) {
  for (const day of availability) {
    const slot = day.slots.find((item) => item.status === 'available' && !item.isPast);
    if (slot) return { date: day.date, slot };
  }
  return null;
}

let ownerUser;
let providerUser;

beforeAll(async () => {
  ownerUser = await login(owner, OWNER);
  providerUser = await login(provider, PROVIDER);
});

describe('Salud y catálogo', () => {
  it('responde el estado del servicio', async () => {
    const response = await anonymous.get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('lista proveedores con datos para la tarjeta', async () => {
    const response = await anonymous.get('/api/catalog/providers');
    expect(response.status).toBe(200);
    expect(response.body.total).toBeGreaterThan(0);
    const first = response.body.providers[0];
    expect(first).toMatchObject({
      id: expect.any(Number),
      name: expect.any(String),
      category: expect.any(String),
      zone: expect.any(String),
      rating: expect.any(Number),
    });
    expect(Array.isArray(first.services)).toBe(true);
    expect(typeof first.minPrice).toBe('number');
  });

  it('filtra por categoría, zona y precio máximo', async () => {
    const byCategory = await anonymous.get('/api/catalog/providers?category=veterinaria');
    expect(byCategory.status).toBe(200);
    expect(byCategory.body.providers.every((item) => item.category === 'veterinaria')).toBe(true);

    const byZone = await anonymous.get('/api/catalog/providers?zone=Chapinero');
    expect(byZone.body.providers.every((item) => item.zone === 'Chapinero')).toBe(true);

    const byPrice = await anonymous.get('/api/catalog/providers?maxPrice=40000');
    expect(byPrice.body.providers.every((item) => item.minPrice <= 40000)).toBe(true);
  });

  it('busca por texto y ordena por precio', async () => {
    const search = await anonymous.get('/api/catalog/providers?q=baño');
    expect(search.status).toBe(200);
    expect(search.body.total).toBeGreaterThan(0);

    const sorted = await anonymous.get('/api/catalog/providers?sort=price');
    const prices = sorted.body.providers.map((item) => item.minPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('devuelve el detalle con servicios y disponibilidad', async () => {
    const list = await anonymous.get('/api/catalog/providers');
    const id = list.body.providers[0].id;

    const detail = await anonymous.get(`/api/catalog/providers/${id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.provider.id).toBe(id);
    expect(detail.body.services.length).toBeGreaterThan(0);
    expect(detail.body.availability.length).toBeGreaterThan(0);
    expect(detail.body.availability[0].slots.length).toBeGreaterThan(0);
  });

  it('devuelve 404 para un proveedor inexistente', async () => {
    const response = await anonymous.get('/api/catalog/providers/999999');
    expect(response.status).toBe(404);
  });
});

describe('Autenticación', () => {
  it('expone el usuario autenticado mediante cookie', async () => {
    const response = await owner.get('/api/auth/me');
    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(OWNER.email);
    expect(response.body.user.role).toBe('owner');
  });

  it('rechaza el acceso sin sesión', async () => {
    const response = await anonymous.get('/api/pets');
    expect(response.status).toBe(401);
  });

  it('valida credenciales incorrectas', async () => {
    const response = await anonymous
      .post('/api/auth/login')
      .send({ email: OWNER.email, password: 'incorrecta' });
    expect(response.status).toBe(401);
  });

  it('valida el registro con datos incompletos', async () => {
    const response = await anonymous
      .post('/api/auth/register')
      .send({ name: 'A', email: 'no-es-correo', password: '123', role: 'owner', zone: 'X' });
    expect(response.status).toBe(400);
    expect(Array.isArray(response.body.details)).toBe(true);
  });

  it('impide registrar un correo duplicado', async () => {
    const response = await anonymous.post('/api/auth/register').send({
      name: 'Otra María',
      email: OWNER.email,
      password: 'PetCare123',
      role: 'owner',
      zone: 'Chapinero',
    });
    expect(response.status).toBe(409);
  });

  it('impide que un propietario use rutas de proveedor', async () => {
    const response = await owner.get('/api/provider/requests');
    expect(response.status).toBe(403);
  });
});

describe('Mascotas', () => {
  it('registra una mascota y la devuelve en el listado', async () => {
    const created = await owner.post('/api/pets').send({
      name: 'Toby',
      species: 'Perro',
      breed: 'Beagle',
      age: 2,
      weight: 9.5,
      notes: 'Muy sociable',
    });
    expect(created.status).toBe(201);
    expect(created.body.pet.name).toBe('Toby');

    const list = await owner.get('/api/pets');
    expect(list.status).toBe(200);
    expect(list.body.pets.some((pet) => pet.id === created.body.pet.id)).toBe(true);
  });

  it('valida la especie de la mascota', async () => {
    const response = await owner.post('/api/pets').send({ name: 'Nube', species: 'Dragón' });
    expect(response.status).toBe(400);
  });
});

describe('Reserva y flujo con el proveedor', () => {
  let booking;
  let slot;
  let pet;
  let service;

  beforeAll(async () => {
    const pets = await owner.get('/api/pets');
    pet = pets.body.pets[0];

    const providerResponse = await owner.get(`/api/provider/requests`);
    expect(providerResponse.status).toBe(403);

    // Reservamos con el proveedor de la cuenta demo para cerrar el circuito completo.
    const summary = await provider.get('/api/provider/summary');
    const providerId = summary.body.provider.id;
    const detail = await owner.get(`/api/catalog/providers/${providerId}`);
    const found = firstAvailableSlot(detail.body.availability);
    expect(found).toBeTruthy();
    slot = found.slot;
    service = detail.body.services[0];
  });

  it('crea una solicitud de reserva pendiente', async () => {
    const response = await owner.post('/api/bookings').send({
      petId: pet.id,
      serviceId: service.id,
      availabilityId: slot.id,
      notes: 'Prueba automatizada del flujo de reserva.',
    });
    expect(response.status).toBe(201);
    expect(response.body.booking.status).toBe('pending');
    booking = response.body.booking;
  });

  it('impide reservar dos veces la misma franja', async () => {
    const response = await owner.post('/api/bookings').send({
      petId: pet.id,
      serviceId: service.id,
      availabilityId: slot.id,
    });
    expect(response.status).toBe(409);
  });

  it('muestra la solicitud al proveedor', async () => {
    const response = await provider.get('/api/provider/requests');
    expect(response.status).toBe(200);
    expect(response.body.requests.some((item) => item.id === booking.id)).toBe(true);
  });

  it('confirma la reserva desde el panel del proveedor', async () => {
    const response = await provider
      .patch(`/api/provider/requests/${booking.id}`)
      .send({ status: 'confirmed' });
    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('confirmed');
  });

  it('refleja la confirmación en las reservas del propietario', async () => {
    const response = await owner.get('/api/bookings');
    const updated = response.body.bookings.find((item) => item.id === booking.id);
    expect(updated.status).toBe('confirmed');
  });

  it('marca la reserva como atendida', async () => {
    const response = await provider
      .patch(`/api/provider/requests/${booking.id}`)
      .send({ status: 'attended' });
    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('attended');
  });

  it('no permite cancelar una reserva ya atendida', async () => {
    const response = await owner.patch(`/api/bookings/${booking.id}/cancel`);
    expect(response.status).toBe(409);
  });

  it('no permite eliminar una mascota con reservas activas', async () => {
    const created = await owner
      .post('/api/pets')
      .send({ name: 'Rocco', species: 'Gato', breed: 'Criollo' });
    const petId = created.body.pet.id;

    const summary = await provider.get('/api/provider/summary');
    const detail = await owner.get(`/api/catalog/providers/${summary.body.provider.id}`);
    const found = firstAvailableSlot(detail.body.availability);
    expect(found).toBeTruthy();

    const reserved = await owner.post('/api/bookings').send({
      petId,
      serviceId: detail.body.services[0].id,
      availabilityId: found.slot.id,
    });
    expect(reserved.status).toBe(201);

    const deletion = await owner.delete(`/api/pets/${petId}`);
    expect(deletion.status).toBe(409);

    const cancelled = await owner.patch(`/api/bookings/${reserved.body.booking.id}/cancel`);
    expect(cancelled.status).toBe(200);

    const retry = await owner.delete(`/api/pets/${petId}`);
    expect(retry.status).toBe(200);
  });
});

describe('Resumen del proveedor', () => {
  it('devuelve métricas y el perfil del proveedor', async () => {
    const response = await provider.get('/api/provider/summary');
    expect(response.status).toBe(200);
    expect(response.body.provider.name).toBeTruthy();
    expect(response.body.summary).toMatchObject({
      pending: expect.any(Number),
      confirmed: expect.any(Number),
      attended: expect.any(Number),
    });
  });
});
