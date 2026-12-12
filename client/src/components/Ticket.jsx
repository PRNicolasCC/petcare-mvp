import { Link } from 'react-router-dom';
import { CalendarDays, Clock, PawPrint } from 'lucide-react';
import Chip from './Chip.jsx';
import { formatDateLong, formatPrice } from '../lib/format.js';

export default function Ticket({ booking }) {
  return (
    <div className="ticket">
      <div className="ticket__datos">
        <span className="ticket__etiqueta">Próxima cita</span>
        <strong>
          {booking.service.name} · {booking.provider.name}
        </strong>
        <span className="ticket__linea">
          <CalendarDays size={16} aria-hidden="true" />
          {formatDateLong(booking.date)}
        </span>
        <span className="ticket__linea">
          <Clock size={16} aria-hidden="true" />
          {booking.startTime} – {booking.endTime}
        </span>
        <span className="ticket__linea">
          <PawPrint size={16} aria-hidden="true" />
          {booking.pet.name} · {formatPrice(booking.service.price)}
        </span>
        <div className="ticket__estado">
          <Chip status={booking.status} />
          {booking.status === 'pending' ? (
            <span className="texto-secundario">Esperando confirmación del proveedor</span>
          ) : null}
        </div>
      </div>
      <div className="ticket__acciones">
        <Link className="boton boton--secundario boton--pequeno" to="/reservas">
          Ver mis reservas
        </Link>
      </div>
    </div>
  );
}
