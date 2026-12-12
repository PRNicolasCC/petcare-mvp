import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Chip from '../components/Chip.jsx';
import Boton from '../components/Boton.jsx';
import { CategoryIcon } from '../components/Iconos.jsx';
import { useApi } from '../lib/useApi.js';
import {
  categoryLabel,
  formatDateLong,
  formatDateShort,
  formatPrice,
} from '../lib/format.js';

function slotState(slot) {
  if (slot.isPast) return { kind: 'past', label: 'Ya pasó' };
  if (slot.status === 'available') return { kind: 'available', label: 'Disponible' };
  if (slot.status === 'blocked') return { kind: 'blocked', label: 'Bloqueado' };
  return { kind: 'occupied', label: 'Ocupado' };
}

export default function ProviderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApi(`/catalog/providers/${id}`);
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    if (!data) return;
    const firstAvailable = data.availability.find((day) =>
      day.slots.some((slot) => slot.status === 'available' && !slot.isPast),
    );
    setSelectedDate((current) => {
      if (current && data.availability.some((day) => day.date === current)) return current;
      return firstAvailable?.date || data.availability[0]?.date || '';
    });
  }, [data]);

  if (loading) return <Loading full label="Cargando el proveedor..." />;
  if (error) {
    return (
      <div className="contenedor pagina">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  }

  const provider = data.provider;
  const services = data.services || [];
  const days = data.availability || [];
  const selectedDay = days.find((day) => day.date === selectedDate);
  const firstService = services[0];

  function goToBooking(serviceId, slotId = '') {
    const params = new URLSearchParams();
    if (selectedDate) params.set('fecha', selectedDate);
    if (slotId) params.set('franja', String(slotId));
    const query = params.toString();
    navigate(`/reservar/${provider.id}/${serviceId}${query ? `?${query}` : ''}`);
  }

  return (
    <div className="contenedor pagina">
      <Link className="enlace-volver" to="/buscar">
        <ArrowLeft size={18} aria-hidden="true" />
        Volver a la búsqueda
      </Link>

      <section className="proveedor-hero">
        <div className="proveedor-hero__marca">
          <span className="proveedor-hero__icono" aria-hidden="true">
            <CategoryIcon category={provider.category} size={34} />
          </span>
          <div>
            <span className="eyebrow">{categoryLabel(provider.category)}</span>
            <h1 className="titulo">{provider.name}</h1>
            <div className="proveedor-hero__meta">
              <span>
                <Star size={16} aria-hidden="true" />
                {provider.rating.toFixed(1)} · {provider.reviewsCount} opiniones
              </span>
              <span>
                <MapPin size={16} aria-hidden="true" />
                {provider.zone} · {provider.address}
              </span>
              <span>
                <Phone size={16} aria-hidden="true" />
                {provider.phone}
              </span>
            </div>
          </div>
        </div>
        <p className="proveedor-hero__descripcion">{provider.description}</p>
        <div className="proveedor-hero__precio">
          <span>Servicios desde</span>
          <strong>{formatPrice(provider.minPrice)}</strong>
        </div>
      </section>

      <div className="cuadricula">
        <div className="col-principal contenido">
          <section className="seccion" aria-labelledby="servicios-titulo">
            <div className="seccion__encabezado">
              <h2 className="subtitulo" id="servicios-titulo">
                Servicios disponibles
              </h2>
              <span className="texto-secundario">{services.length} opciones</span>
            </div>
            <ul className="lista">
              {services.map((service) => (
                <li className="servicio-item" key={service.id}>
                  <div className="servicio-item__texto">
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                    <span className="servicio-item__meta">
                      <Clock size={15} aria-hidden="true" />
                      {service.durationMin} min
                    </span>
                  </div>
                  <div className="servicio-item__accion">
                    <strong>{formatPrice(service.price)}</strong>
                    <Boton variant="secundario" onClick={() => goToBooking(service.id)}>
                      Reservar
                    </Boton>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="seccion" aria-labelledby="disponibilidad-titulo">
            <div className="seccion__encabezado">
              <h2 className="subtitulo" id="disponibilidad-titulo">
                Horarios disponibles
              </h2>
              <span className="texto-secundario">Próximos 14 días</span>
            </div>

            {days.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Aún no hay horarios publicados"
                message="Este proveedor no tiene franjas disponibles en los próximos días. Vuelve a intentarlo más tarde."
              />
            ) : (
              <>
                <div className="selector-fechas" role="tablist" aria-label="Selecciona un día">
                  {days.slice(0, 10).map((day) => {
                    const available = day.slots.filter(
                      (slot) => slot.status === 'available' && !slot.isPast,
                    ).length;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        role="tab"
                        aria-selected={selectedDate === day.date}
                        className={`selector-fechas__dia ${selectedDate === day.date ? 'activo' : ''}`}
                        onClick={() => setSelectedDate(day.date)}
                      >
                        <span>{formatDateShort(day.date)}</span>
                        <small>{available} cupos</small>
                      </button>
                    );
                  })}
                </div>

                <div className="calendario-panel">
                  <div className="calendario-panel__cabecera">
                    <h3>{selectedDate ? formatDateLong(selectedDate) : 'Selecciona un día'}</h3>
                    <ul className="leyenda-horarios" aria-label="Convenciones de los horarios">
                      <li>
                        <span className="punto punto--disponible" aria-hidden="true" />
                        Disponible
                      </li>
                      <li>
                        <span className="punto punto--ocupado" aria-hidden="true" />
                        Ocupado
                      </li>
                      <li>
                        <span className="punto punto--bloqueado" aria-hidden="true" />
                        Bloqueado
                      </li>
                    </ul>
                  </div>

                  <div className="franjas">
                    {(selectedDay?.slots || []).map((slot) => {
                      const state = slotState(slot);
                      const disabled = state.kind !== 'available';
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          className={`franja franja--${state.kind}`}
                          disabled={disabled}
                          aria-label={
                            disabled
                              ? `${slot.startTime}, ${state.label}`
                              : `Reservar a las ${slot.startTime}`
                          }
                          onClick={() => firstService && goToBooking(firstService.id, slot.id)}
                        >
                          <span>{slot.startTime}</span>
                          <small>{state.label}</small>
                        </button>
                      );
                    })}
                  </div>

                  {selectedDay && selectedDay.slots.every((slot) => slot.isPast || slot.status !== 'available') ? (
                    <p className="texto-secundario calendario-panel__nota">
                      Este día no tiene cupos disponibles. Prueba con otra fecha.
                    </p>
                  ) : null}
                </div>
              </>
            )}
          </section>
        </div>

        <aside className="col-lateral contenido">
          <section className="caja caja--suave">
            <h2 className="subtitulo">Cómo reservar</h2>
            <ol className="pasos">
              <li>
                <span>1</span>
                <div>
                  <strong>Elige el servicio</strong>
                  <p>Revisa duración y precio antes de continuar.</p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>Selecciona fecha y hora</strong>
                  <p>Las franjas ocupadas no se pueden elegir.</p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Confirma tu mascota</strong>
                  <p>Envía la solicitud y espera la respuesta del proveedor.</p>
                </div>
              </li>
            </ol>
            {firstService ? (
              <Boton className="boton--ancho" onClick={() => goToBooking(firstService.id)}>
                Reservar ahora
              </Boton>
            ) : null}
          </section>

          <section className="caja">
            <h2 className="subtitulo">Información del proveedor</h2>
            <ul className="lista-datos">
              <li>
                <MapPin size={18} aria-hidden="true" />
                <span>
                  <strong>Dirección</strong>
                  {provider.address}, {provider.zone}
                </span>
              </li>
              <li>
                <Phone size={18} aria-hidden="true" />
                <span>
                  <strong>Teléfono</strong>
                  {provider.phone}
                </span>
              </li>
              <li>
                <Star size={18} aria-hidden="true" />
                <span>
                  <strong>Calificación</strong>
                  {provider.rating.toFixed(1)} de 5 · {provider.reviewsCount} opiniones
                </span>
              </li>
            </ul>
          </section>

          <section className="caja caja--nota">
            <ShieldCheck size={24} aria-hidden="true" />
            <h2 className="subtitulo">Reserva con tranquilidad</h2>
            <p className="texto-secundario">
              La solicitud queda <Chip status="pending" /> hasta que el proveedor la revise. Si no
              puede atenderte, te avisaremos en Mis reservas para que busques otra opción.
            </p>
            <p className="texto-secundario">
              <CheckCircle2 size={16} aria-hidden="true" /> No se realizan pagos dentro de este MVP.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
