export const CATEGORY_LABELS = {
  veterinaria: 'Veterinaria',
  peluqueria: 'Peluquería y estética',
  paseos: 'Paseos',
  guarderia: 'Guardería',
};

export const CATEGORY_DESCRIPTIONS = {
  veterinaria: 'Consultas, vacunas y urgencias',
  peluqueria: 'Baño, corte y cuidado de piel',
  paseos: 'Recorridos y juego al aire libre',
  guarderia: 'Cuidado temporal y hospedaje',
};

export const ZONES = [
  'Chapinero',
  'Usaquén',
  'Suba',
  'Teusaquillo',
  'Kennedy',
  'Engativá',
  'Centro',
];

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const ZONE_OPTIONS = ZONES.map((zone) => ({ value: zone, label: zone }));

export const STATUS_LABELS = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  rejected: 'Rechazada',
  cancelled: 'Cancelada',
  attended: 'Atendida',
};

export const STATUS_TONES = {
  pending: 'pendiente',
  confirmed: 'confirmada',
  rejected: 'rechazada',
  cancelled: 'rechazada',
  attended: 'atendida',
};

const moneyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const longDateFormatter = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

const shortDateFormatter = new Intl.DateTimeFormat('es-CO', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

function dateFromISO(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

export function formatPrice(value) {
  return moneyFormatter.format(Number(value || 0));
}

export function formatDateLong(iso) {
  return capitalize(longDateFormatter.format(dateFromISO(iso)));
}

export function formatDateShort(iso) {
  return capitalize(shortDateFormatter.format(dateFromISO(iso))).replace('.', '');
}

export function formatDateTime(isoDate, startTime) {
  return `${formatDateLong(isoDate)} · ${startTime}`;
}

export function categoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

export function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export function statusTone(status) {
  return STATUS_TONES[status] || 'pendiente';
}

export function isActiveStatus(status) {
  return status === 'pending' || status === 'confirmed';
}

export function bookingDateTime(booking) {
  return new Date(`${booking.date}T${booking.startTime}:00`);
}
