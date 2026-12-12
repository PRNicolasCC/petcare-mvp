import bcrypt from 'bcryptjs';
import { db, initSchema } from './db.js';
import { addDaysISO } from './time.js';

export const CATEGORIES = [
  { value: 'veterinaria', label: 'Veterinaria', icon: 'stethoscope' },
  { value: 'peluqueria', label: 'Peluquería y estética', icon: 'scissors' },
  { value: 'paseos', label: 'Paseos', icon: 'footprints' },
  { value: 'guarderia', label: 'Guardería', icon: 'home' },
];

export const ZONES = ['Chapinero', 'Usaquén', 'Suba', 'Teusaquillo', 'Kennedy', 'Engativá', 'Centro'];

export const DEMO_PASSWORD = 'PetCare123';

const PROVIDERS = [
  {
    user: { name: 'Andrés Rojas', email: 'andres@petcare.co', phone: '300 123 4567' },
    name: 'Veterinaria Huellitas',
    category: 'veterinaria',
    zone: 'Chapinero',
    address: 'Calle 63 # 11-32',
    priceFrom: 45000,
    rating: 4.8,
    reviewsCount: 124,
    description:
      'Atención veterinaria integral con enfoque preventivo. Consulta general, vacunación y acompañamiento cercano para perros y gatos.',
    services: [
      { name: 'Consulta general', price: 45000, durationMin: 30, description: 'Valoración clínica, revisión de signos vitales y plan de cuidado.' },
      { name: 'Vacunación', price: 60000, durationMin: 30, description: 'Aplicación de vacunas con carné y seguimiento del esquema.' },
      { name: 'Desparasitación', price: 35000, durationMin: 20, description: 'Control de parásitos internos y externos según peso y edad.' },
    ],
  },
  {
    user: { name: 'Camila Torres', email: 'camila@petcare.co', phone: '301 555 8899' },
    name: 'Peluquería Patitas Felices',
    category: 'peluqueria',
    zone: 'Usaquén',
    address: 'Carrera 15 # 116-40',
    priceFrom: 35000,
    rating: 4.9,
    reviewsCount: 98,
    description:
      'Baño, corte y cuidado estético con productos hipoalergénicos. Trabajamos con paciencia y sin jaulas de secado forzado.',
    services: [
      { name: 'Baño y corte', price: 55000, durationMin: 90, description: 'Baño, secado, corte de pelo y perfume suave.' },
      { name: 'Baño sencillo', price: 35000, durationMin: 45, description: 'Baño con shampoo hipoalergénico y secado.' },
      { name: 'Corte de uñas', price: 15000, durationMin: 20, description: 'Corte y limpieza de uñas con revisión de almohadillas.' },
    ],
  },
  {
    user: { name: 'Diego Ramírez', email: 'diego@petcare.co', phone: '310 222 3344' },
    name: 'Paseos Andrés',
    category: 'paseos',
    zone: 'Suba',
    address: 'Calle 145 # 92-18',
    priceFrom: 18000,
    rating: 4.7,
    reviewsCount: 76,
    description:
      'Paseos seguros y entretenidos con reporte de recorrido, fotos y agua fresca. Grupos pequeños según tamaño y energía.',
    services: [
      { name: 'Paseo de 30 minutos', price: 18000, durationMin: 30, description: 'Recorrido por zonas verdes cercanas con reporte al finalizar.' },
      { name: 'Paseo de 60 minutos', price: 30000, durationMin: 60, description: 'Paseo extendido con juego y entrenamiento básico.' },
    ],
  },
  {
    user: { name: 'Laura Gómez', email: 'laura@petcare.co', phone: '320 777 1122' },
    name: 'Guardería El Hueso',
    category: 'guarderia',
    zone: 'Teusaquillo',
    address: 'Calle 34 # 17-55',
    priceFrom: 35000,
    rating: 4.6,
    reviewsCount: 54,
    description:
      'Cuidado temporal en un espacio amplio, con zonas de descanso separadas y acompañamiento durante todo el día.',
    services: [
      { name: 'Guardería por día', price: 60000, durationMin: 480, description: 'Cuidado de 8 horas con alimentación y dos salidas.' },
      { name: 'Medio día', price: 35000, durationMin: 240, description: 'Cuidado de 4 horas con una salida y descanso.' },
    ],
  },
  {
    user: { name: 'Carlos Méndez', email: 'carlos@petcare.co', phone: '311 444 6655' },
    name: 'Clínica Veterinaria San Patricio',
    category: 'veterinaria',
    zone: 'Kennedy',
    address: 'Avenida 1 de Mayo # 62-30',
    priceFrom: 55000,
    rating: 4.5,
    reviewsCount: 210,
    description:
      'Clínica con servicio de consulta, urgencias y ayudas diagnósticas. Atención para perros, gatos y pequeños mamíferos.',
    services: [
      { name: 'Consulta general', price: 55000, durationMin: 30, description: 'Consulta con historia clínica y recomendaciones.' },
      { name: 'Urgencias', price: 90000, durationMin: 45, description: 'Atención prioritaria de estabilización y valoración.' },
      { name: 'Ecografía', price: 120000, durationMin: 40, description: 'Estudio ecográfico con informe del especialista.' },
    ],
  },
  {
    user: { name: 'Valentina Cruz', email: 'valentina@petcare.co', phone: '312 888 9900' },
    name: 'Spa Canino Bigotes',
    category: 'peluqueria',
    zone: 'Chapinero',
    address: 'Calle 53 # 7-24',
    priceFrom: 40000,
    rating: 4.8,
    reviewsCount: 143,
    description:
      'Spa canino con baño, corte de raza, hidratación y cuidado de piel. Ambiente tranquilo y atención personalizada.',
    services: [
      { name: 'Baño y corte', price: 70000, durationMin: 90, description: 'Baño, corte según raza y secado manual.' },
      { name: 'Spa completo', price: 95000, durationMin: 120, description: 'Baño, corte, hidratación, limpieza de oídos y perfume.' },
    ],
  },
  {
    user: { name: 'Juan Peña', email: 'juan@petcare.co', phone: '313 111 2233' },
    name: 'Paseo & Juego',
    category: 'paseos',
    zone: 'Usaquén',
    address: 'Carrera 6 # 119-12',
    priceFrom: 15000,
    rating: 4.4,
    reviewsCount: 61,
    description:
      'Paseos grupales y personalizados con GPS compartido al inicio y al final del recorrido. Ideal para mascotas sociables.',
    services: [
      { name: 'Paseo grupal', price: 15000, durationMin: 45, description: 'Paseo con máximo cuatro mascotas y reporte fotográfico.' },
      { name: 'Paseo personalizado', price: 25000, durationMin: 45, description: 'Paseo individual adaptado al ritmo de tu mascota.' },
    ],
  },
  {
    user: { name: 'Paula Restrepo', email: 'paula@petcare.co', phone: '314 555 7788' },
    name: 'Hotel Mascotas Casa Feliz',
    category: 'guarderia',
    zone: 'Suba',
    address: 'Calle 127 # 54-60',
    priceFrom: 40000,
    rating: 4.7,
    reviewsCount: 89,
    description:
      'Hospedaje y cuidado diurno con cámaras, rutinas de juego y alimentación personalizada. Reportes diarios para la familia.',
    services: [
      { name: 'Guardería por noche', price: 70000, durationMin: 720, description: 'Hospedaje con alimentación, paseos y reporte diario.' },
      { name: 'Día de juego', price: 40000, durationMin: 300, description: 'Jornada de socialización y juego supervisado.' },
    ],
  },
];

const SLOT_TIMES = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

function endTime(startTime) {
  const [hour, minute] = startTime.split(':').map(Number);
  return `${String(hour + 1).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function resetDatabase() {
  db.exec(`
    DELETE FROM bookings;
    DELETE FROM availability;
    DELETE FROM services;
    DELETE FROM providers;
    DELETE FROM pets;
    DELETE FROM users;
  `);
  try {
    db.exec(`DELETE FROM sqlite_sequence WHERE name IN ('bookings','availability','services','providers','pets','users')`);
  } catch {
    // sqlite_sequence no existe si todavía no se ha insertado nada.
  }
}

export function seedDatabase() {
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);

  const transaction = db.transaction(() => {
    resetDatabase();

    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone, zone)
      VALUES (@name, @email, @passwordHash, @role, @phone, @zone)
    `);
    const insertProvider = db.prepare(`
      INSERT INTO providers (user_id, name, category, description, zone, address, price_from, rating, reviews_count, phone)
      VALUES (@userId, @name, @category, @description, @zone, @address, @priceFrom, @rating, @reviewsCount, @phone)
    `);
    const insertService = db.prepare(`
      INSERT INTO services (provider_id, name, category, description, price, duration_min)
      VALUES (@providerId, @name, @category, @description, @price, @durationMin)
    `);
    const insertAvailability = db.prepare(`
      INSERT INTO availability (provider_id, date, start_time, end_time, status)
      VALUES (@providerId, @date, @startTime, @endTime, @status)
    `);
    const insertPet = db.prepare(`
      INSERT INTO pets (owner_id, name, species, breed, age, weight, notes)
      VALUES (@ownerId, @name, @species, @breed, @age, @weight, @notes)
    `);
    const insertBooking = db.prepare(`
      INSERT INTO bookings (owner_id, pet_id, provider_id, service_id, availability_id, date, start_time, end_time, status, notes)
      VALUES (@ownerId, @petId, @providerId, @serviceId, @availabilityId, @date, @startTime, @endTime, @status, @notes)
    `);

    const ownerId = Number(
      insertUser.run({
        name: 'María Díaz',
        email: 'maria@petcare.co',
        passwordHash,
        role: 'owner',
        phone: '300 456 7890',
        zone: 'Chapinero',
      }).lastInsertRowid,
    );

    const petId = Number(
      insertPet.run({
        ownerId,
        name: 'Luna',
        species: 'Perro',
        breed: 'Mestiza (criolla)',
        age: 3,
        weight: 12.5,
        notes: 'Es tranquila, sociable y le temen los ruidos fuertes.',
      }).lastInsertRowid,
    );

    insertPet.run({
      ownerId,
      name: 'Milo',
      species: 'Gato',
      breed: 'Criollo',
      age: 2,
      weight: 4.2,
      notes: 'Prefiere viajar en guacal cerrado.',
    });

    const providerIds = [];
    const serviceIds = [];
    const availabilityIndex = new Map();

    PROVIDERS.forEach((provider, providerIndex) => {
      const providerUserId = Number(
        insertUser.run({
          name: provider.user.name,
          email: provider.user.email,
          passwordHash,
          role: 'provider',
          phone: provider.user.phone,
          zone: provider.zone,
        }).lastInsertRowid,
      );

      const providerId = Number(
        insertProvider.run({
          userId: providerUserId,
          name: provider.name,
          category: provider.category,
          description: provider.description,
          zone: provider.zone,
          address: provider.address,
          priceFrom: provider.priceFrom,
          rating: provider.rating,
          reviewsCount: provider.reviewsCount,
          phone: provider.user.phone,
        }).lastInsertRowid,
      );
      providerIds.push(providerId);

      const providerServiceIds = provider.services.map((service) =>
        Number(
          insertService.run({
            providerId,
            name: service.name,
            category: provider.category,
            description: service.description,
            price: service.price,
            durationMin: service.durationMin,
          }).lastInsertRowid,
        ),
      );
      serviceIds.push(providerServiceIds);

      for (let dayIndex = 0; dayIndex < 14; dayIndex += 1) {
        const date = addDaysISO(dayIndex);
        SLOT_TIMES.forEach((startTime, slotIndex) => {
          const marker = (providerIndex * 5 + dayIndex * 3 + slotIndex * 7) % 17;
          let status = 'available';
          if (marker === 0) status = 'blocked';
          if (marker === 1 || marker === 2) status = 'booked';

          const id = Number(
            insertAvailability.run({
              providerId,
              date,
              startTime,
              endTime: endTime(startTime),
              status,
            }).lastInsertRowid,
          );
          availabilityIndex.set(`${providerId}|${date}|${startTime}`, id);
        });
      }
    });

    const pendingSlotId = availabilityIndex.get(`${providerIds[0]}|${addDaysISO(3)}|11:00`);
    db.prepare(`UPDATE availability SET status = 'held' WHERE id = ?`).run(pendingSlotId);
    insertBooking.run({
      ownerId,
      petId,
      providerId: providerIds[0],
      serviceId: serviceIds[0][0],
      availabilityId: pendingSlotId,
      date: addDaysISO(3),
      startTime: '11:00',
      endTime: '12:00',
      status: 'pending',
      notes: 'Luna ha estado decaída y quiero una valoración general.',
    });

    const confirmedSlotId = availabilityIndex.get(`${providerIds[1]}|${addDaysISO(1)}|10:00`);
    db.prepare(`UPDATE availability SET status = 'booked' WHERE id = ?`).run(confirmedSlotId);
    insertBooking.run({
      ownerId,
      petId,
      providerId: providerIds[1],
      serviceId: serviceIds[1][0],
      availabilityId: confirmedSlotId,
      date: addDaysISO(1),
      startTime: '10:00',
      endTime: '11:00',
      status: 'confirmed',
      notes: 'Baño y corte, por favor sin secadora fuerte.',
    });

    insertBooking.run({
      ownerId,
      petId,
      providerId: providerIds[3],
      serviceId: serviceIds[3][0],
      availabilityId: null,
      date: addDaysISO(-6),
      startTime: '09:00',
      endTime: '17:00',
      status: 'attended',
      notes: 'Guardería de día mientras estuve en el trabajo.',
    });

    insertBooking.run({
      ownerId,
      petId,
      providerId: providerIds[2],
      serviceId: serviceIds[2][0],
      availabilityId: null,
      date: addDaysISO(-2),
      startTime: '15:00',
      endTime: '16:00',
      status: 'cancelled',
      notes: 'Se canceló por lluvia.',
    });
  });

  transaction();
  return { providers: PROVIDERS.length, owner: 'maria@petcare.co', provider: 'andres@petcare.co' };
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');

if (isDirectRun) {
  initSchema();
  const result = seedDatabase();
  console.log('Base de datos sembrada correctamente:', result);
  console.log(`Contraseña de las cuentas demo: ${DEMO_PASSWORD}`);
}
