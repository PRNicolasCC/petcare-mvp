import { CalendarDays, Clock, MapPin, PawPrint, UserRound } from 'lucide-react';
import Chip from './Chip.jsx';
import { CategoryIcon } from './Iconos.jsx';
import { formatDateLong, formatPrice } from '../lib/format.js';

export default function BookingCard({ booking, actions, showOwner = false }) {
  return (
    <article className="reserva-card">
      <div className="reserva-card__cabecera">
        <span className="reserva-card__icono" aria-hidden="true">
          <CategoryIcon category={booking.provider.category} size={24} />
        </span>
        <div className="reserva-card__titulo">
          <h3>{showOwner ? booking.owner.name : booking.provider.name}</h3>
          <p>
            {booking.service.name}
            {showOwner ? ` · ${booking.pet.name}` : ''}
          </p>
        </div>
        <Chip status={booking.status} />
      </div>

      <dl className="reserva-card__datos">
        <div>
          <dt>
            <CalendarDays size={16} aria-hidden="true" />
            Fecha
          </dt>
          <dd>{formatDateLong(booking.date)}</dd>
        </div>
        <div>
          <dt>
            <Clock size={16} aria-hidden="true" />
            Hora
          </dt>
          <dd>
            {booking.startTime} – {booking.endTime}
          </dd>
        </div>
        <div>
          <dt>
            <PawPrint size={16} aria-hidden="true" />
            Mascota
          </dt>
          <dd>
            {booking.pet.name} · {booking.pet.species}
          </dd>
        </div>
        {showOwner ? (
          <div>
            <dt>
              <UserRound size={16} aria-hidden="true" />
              Propietario
            </dt>
            <dd>
              {booking.owner.name} · {booking.owner.phone || 'Sin teléfono'}
            </dd>
          </div>
        ) : (
          <div>
            <dt>
              <MapPin size={16} aria-hidden="true" />
              Zona
            </dt>
            <dd>{booking.provider.zone}</dd>
          </div>
        )}
      </dl>

      {booking.notes ? <p className="reserva-card__nota">“{booking.notes}”</p> : null}

      <div className="reserva-card__pie">
        <strong>{formatPrice(booking.service.price)}</strong>
        {actions ? <div className="reserva-card__acciones">{actions}</div> : null}
      </div>
    </article>
  );
}
