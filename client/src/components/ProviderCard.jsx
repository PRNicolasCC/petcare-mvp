import { Link } from 'react-router-dom';
import { ChevronRight, Clock, MapPin, Star } from 'lucide-react';
import { CategoryIcon } from './Iconos.jsx';
import { categoryLabel, formatDateShort, formatPrice } from '../lib/format.js';

export default function ProviderCard({ provider }) {
  const nextSlot = provider.nextSlot
    ? `Próximo horario: ${formatDateShort(provider.nextSlot.date)} · ${provider.nextSlot.startTime}`
    : 'Sin horarios próximos';

  return (
    <Link
      to={`/proveedor/${provider.id}`}
      className="tarjeta-proveedor tarjeta-proveedor--enlace"
      aria-label={`Ver horarios de ${provider.name}`}
    >
      <span className="tarjeta-proveedor__foto" aria-hidden="true">
        <CategoryIcon category={provider.category} size={28} />
      </span>

      <div className="tarjeta-proveedor__cuerpo">
        <div className="tarjeta-proveedor__fila">
          <span className="tarjeta-proveedor__nombre">{provider.name}</span>
          <span className="tarjeta-proveedor__rating">
            <Star size={15} aria-hidden="true" />
            {provider.rating.toFixed(1)}
            <span>({provider.reviewsCount})</span>
          </span>
        </div>

        <span className="tarjeta-proveedor__categoria">{categoryLabel(provider.category)}</span>
        <p className="tarjeta-proveedor__detalle">{provider.description}</p>

        <div className="tarjeta-proveedor__meta">
          <span>
            <MapPin size={16} aria-hidden="true" />
            {provider.zone}
          </span>
          <span>
            <Clock size={16} aria-hidden="true" />
            {nextSlot}
          </span>
        </div>

        <div className="etiquetas-servicio">
          {(provider.services || []).slice(0, 3).map((service) => (
            <span className="etiqueta-servicio" key={service.id}>
              {service.name}
            </span>
          ))}
        </div>
      </div>

      <div className="tarjeta-proveedor__precio">
        <span className="tarjeta-proveedor__desde">Desde</span>
        <strong>{formatPrice(provider.minPrice)}</strong>
        <span className="boton boton--secundario boton--pequeno">
          Ver horarios
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
