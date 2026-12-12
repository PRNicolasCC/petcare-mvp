import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  PawPrint,
  Plus,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Campo from '../components/Campo.jsx';
import Boton from '../components/Boton.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Chip from '../components/Chip.jsx';
import PetForm from '../components/PetForm.jsx';
import { CategoryIcon } from '../components/Iconos.jsx';
import { useApi } from '../lib/useApi.js';
import { useToast } from '../context/ToastContext.jsx';
import { api, ApiError } from '../lib/api.js';
import {
  categoryLabel,
  formatDateLong,
  formatDateShort,
  formatPrice,
} from '../lib/format.js';

export default function BookingPage() {
  const params = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const providerId = Number(params.providerId);
  const routeServiceId = Number(params.serviceId);

  const providerState = useApi(`/catalog/providers/${providerId}`);
  const petsState = useApi('/pets');

  const [selectedServiceId, setSelectedServiceId] = useState(routeServiceId);
  const [selectedDate, setSelectedDate] = useState(searchParams.get('fecha') || '');
  const [selectedSlotId, setSelectedSlotId] = useState(searchParams.get('franja') || '');
  const [selectedPetId, setSelectedPetId] = useState('');
  const [notes, setNotes] = useState('');
  const [pets, setPets] = useState([]);
  const [showPetForm, setShowPetForm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const slotsState = useApi(
    selectedDate ? `/catalog/providers/${providerId}/availability?date=${selectedDate}` : null,
  );

  useEffect(() => {
    if (!providerState.data) return;
    const { availability, services } = providerState.data;
    const firstAvailable = availability.find((day) =>
      day.slots.some((slot) => slot.status === 'available' && !slot.isPast),
    );
    setSelectedDate((current) => {
      if (current && availability.some((day) => day.date === current)) return current;
      return firstAvailable?.date || availability[0]?.date || '';
    });
    setSelectedServiceId((current) => {
      if (services.some((service) => service.id === Number(current))) return current;
      return services[0]?.id || '';
    });
  }, [providerState.data]);

  useEffect(() => {
    if (!petsState.data) return;
    setPets(petsState.data.pets);
    setSelectedPetId((current) => current || petsState.data.pets[0]?.id || '');
  }, [petsState.data]);

  const slots = slotsState.data?.slots || [];

  useEffect(() => {
    if (!selectedSlotId || !slotsState.data) return;
    const stillAvailable = slots.some(
      (slot) => slot.id === Number(selectedSlotId) && slot.status === 'available' && !slot.isPast,
    );
    if (!stillAvailable) setSelectedSlotId('');
  }, [slots, selectedSlotId, slotsState.data]);

  const provider = providerState.data?.provider;
  const services = providerState.data?.services || [];
  const days = providerState.data?.availability || [];
  const service = services.find((item) => item.id === Number(selectedServiceId)) || services[0];
  const selectedSlot = slots.find((slot) => slot.id === Number(selectedSlotId));
  const selectedPet = pets.find((pet) => pet.id === Number(selectedPetId));
  const canSubmit = Boolean(service && selectedSlot && selectedPet && !submitting);

  const summaryDate = selectedDate ? formatDateLong(selectedDate) : 'Selecciona una fecha';
  const summaryTime = selectedSlot
    ? `${selectedSlot.startTime} – ${selectedSlot.endTime}`
    : 'Selecciona un horario';

  const serviceOptions = useMemo(
    () =>
      services.map((item) => ({
        value: String(item.id),
        label: `${item.name} · ${formatPrice(item.price)}`,
      })),
    [services],
  );

  if (providerState.loading || petsState.loading) {
    return <Loading full label="Preparando tu reserva..." />;
  }
  if (providerState.error || petsState.error) {
    return (
      <div className="contenedor pagina">
        <ErrorState
          error={providerState.error || petsState.error}
          onRetry={() => {
            providerState.reload();
            petsState.reload();
          }}
        />
      </div>
    );
  }

  function chooseDate(date) {
    setSelectedDate(date);
    setSelectedSlotId('');
    setError('');
  }

  function chooseSlot(slot) {
    setSelectedSlotId(String(slot.id));
    setError('');
  }

  function petCreated(pet) {
    setPets((current) => [...current, pet]);
    setSelectedPetId(String(pet.id));
    setShowPetForm(false);
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setError('');
    setSubmitting(true);
    try {
      const payload = await api('/bookings', {
        method: 'POST',
        body: {
          petId: Number(selectedPetId),
          serviceId: Number(service.id),
          availabilityId: Number(selectedSlot.id),
          notes,
        },
      });
      showToast('Solicitud enviada. El proveedor confirmará tu reserva.');
      navigate(`/reservas?nueva=${payload.booking.id}`);
    } catch (requestError) {
      const message =
        requestError instanceof ApiError
          ? requestError.message
          : 'No pudimos enviar la solicitud. Intenta de nuevo.';
      setError(message);
      if (requestError instanceof ApiError && requestError.status === 409) {
        setSelectedSlotId('');
        slotsState.reload();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="contenedor pagina">
      <Link className="enlace-volver" to={`/proveedor/${providerId}`}>
        <ArrowLeft size={18} aria-hidden="true" />
        Volver al proveedor
      </Link>

      <PageHeader
        eyebrow="Solicitud de reserva"
        title="Confirma los datos de tu cita"
        subtitle="Revisa el servicio, elige una franja disponible y asocia a tu mascota."
      />

      <div className="cuadricula">
        <div className="col-principal contenido">
          <section className="caja" aria-labelledby="paso-servicio">
            <div className="paso-cabecera">
              <span className="paso-numero">1</span>
              <div>
                <h2 className="subtitulo" id="paso-servicio">
                  Servicio
                </h2>
                <p className="texto-secundario">Puedes cambiar el servicio si el proveedor ofrece varios.</p>
              </div>
            </div>
            <Campo
              label="Servicio a reservar"
              name="servicio"
              as="select"
              value={String(selectedServiceId)}
              onChange={(event) => setSelectedServiceId(event.target.value)}
              options={serviceOptions}
            />
            {service ? (
              <div className="servicio-resumen">
                <span className="servicio-resumen__icono" aria-hidden="true">
                  <CategoryIcon category={provider.category} size={22} />
                </span>
                <div>
                  <strong>{service.name}</strong>
                  <p>{service.description}</p>
                  <span>
                    <Clock size={15} aria-hidden="true" />
                    {service.durationMin} min · {formatPrice(service.price)}
                  </span>
                </div>
              </div>
            ) : null}
          </section>

          <section className="caja" aria-labelledby="paso-fecha">
            <div className="paso-cabecera">
              <span className="paso-numero">2</span>
              <div>
                <h2 className="subtitulo" id="paso-fecha">
                  Fecha y horario
                </h2>
                <p className="texto-secundario">Las franjas ocupadas o bloqueadas no se pueden elegir.</p>
              </div>
            </div>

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
                    onClick={() => chooseDate(day.date)}
                  >
                    <span>{formatDateShort(day.date)}</span>
                    <small>{available} cupos</small>
                  </button>
                );
              })}
            </div>

            <div className="calendario-panel">
              <div className="calendario-panel__cabecera">
                <h3>{summaryDate}</h3>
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

              {slotsState.loading ? <Loading label="Consultando horarios..." /> : null}
              {slotsState.error ? (
                <ErrorState error={slotsState.error} onRetry={slotsState.reload} />
              ) : null}

              {!slotsState.loading && !slotsState.error ? (
                <div className="franjas">
                  {slots.map((slot) => {
                    const isPast = slot.isPast;
                    const available = slot.status === 'available' && !isPast;
                    const label = isPast
                      ? 'Ya pasó'
                      : slot.status === 'available'
                        ? 'Disponible'
                        : slot.status === 'blocked'
                          ? 'Bloqueado'
                          : 'Ocupado';
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        className={`franja franja--${available ? 'available' : isPast ? 'past' : slot.status}`}
                        aria-pressed={selectedSlotId === String(slot.id)}
                        disabled={!available}
                        onClick={() => chooseSlot(slot)}
                      >
                        <span>{slot.startTime}</span>
                        <small>{label}</small>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {!slotsState.loading && !slotsState.error && slots.length === 0 ? (
                <p className="texto-secundario">No hay horarios publicados para este día.</p>
              ) : null}
            </div>
          </section>

          <section className="caja" aria-labelledby="paso-mascota">
            <div className="paso-cabecera">
              <span className="paso-numero">3</span>
              <div>
                <h2 className="subtitulo" id="paso-mascota">
                  Mascota
                </h2>
                <p className="texto-secundario">Asocia la reserva a una mascota registrada.</p>
              </div>
            </div>

            {pets.length ? (
              <div className="mascota-selector">
                <Campo
                  label="Mascota que recibirá el servicio"
                  name="mascota"
                  as="select"
                  value={String(selectedPetId)}
                  onChange={(event) => setSelectedPetId(event.target.value)}
                  options={pets.map((pet) => ({
                    value: String(pet.id),
                    label: `${pet.name} · ${pet.species}${pet.breed ? ` · ${pet.breed}` : ''}`,
                  }))}
                />
                <Boton variant="secundario" onClick={() => setShowPetForm((current) => !current)}>
                  <Plus size={17} aria-hidden="true" />
                  Registrar otra mascota
                </Boton>
              </div>
            ) : (
              <div className="alerta alerta--info" role="status">
                <PawPrint size={18} aria-hidden="true" />
                Aún no tienes mascotas registradas. Crea un perfil para continuar.
              </div>
            )}

            {selectedPet ? (
              <div className="mascota-elegida">
                <span className="placa" aria-hidden="true">
                  {selectedPet.name.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <strong>{selectedPet.name}</strong>
                  <span>
                    {selectedPet.species}
                    {selectedPet.breed ? ` · ${selectedPet.breed}` : ''}
                    {selectedPet.age ? ` · ${selectedPet.age} años` : ''}
                  </span>
                </div>
                <Link className="seccion__enlace" to="/mascotas">
                  Administrar
                </Link>
              </div>
            ) : null}

            {showPetForm || !pets.length ? (
              <PetForm
                title="Registrar mascota"
                onCreated={petCreated}
                onCancel={() => setShowPetForm(false)}
              />
            ) : null}
          </section>

          <section className="caja" aria-labelledby="paso-notas">
            <div className="paso-cabecera">
              <span className="paso-numero">4</span>
              <div>
                <h2 className="subtitulo" id="paso-notas">
                  Notas para el proveedor
                </h2>
                <p className="texto-secundario">Opcional: alergias, comportamiento o indicaciones.</p>
              </div>
            </div>
            <Campo
              label="Observaciones"
              name="notas"
              as="textarea"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Ej. Luna es tranquila, pero le temen los ruidos fuertes."
              rows={3}
            />
          </section>
        </div>

        <aside className="col-lateral contenido">
          <section className="caja caja--resumen" aria-labelledby="resumen-reserva">
            <h2 className="subtitulo" id="resumen-reserva">
              Resumen de la reserva
            </h2>

            {provider ? (
              <div className="resumen-proveedor">
                <span className="reserva-card__icono" aria-hidden="true">
                  <CategoryIcon category={provider.category} size={22} />
                </span>
                <div>
                  <strong>{provider.name}</strong>
                  <span>{categoryLabel(provider.category)}</span>
                </div>
              </div>
            ) : null}

            <dl className="resumen-lista">
              <div>
                <dt>Servicio</dt>
                <dd>{service?.name || '—'}</dd>
              </div>
              <div>
                <dt>Fecha</dt>
                <dd>{summaryDate}</dd>
              </div>
              <div>
                <dt>Horario</dt>
                <dd>{summaryTime}</dd>
              </div>
              <div>
                <dt>Mascota</dt>
                <dd>{selectedPet?.name || 'Sin seleccionar'}</dd>
              </div>
              <div>
                <dt>Duración</dt>
                <dd>{service ? `${service.durationMin} min` : '—'}</dd>
              </div>
            </dl>

            <div className="resumen-total">
              <span>Total estimado</span>
              <strong>{service ? formatPrice(service.price) : '—'}</strong>
            </div>

            <div className="alerta alerta--info" role="status">
              <Info size={18} aria-hidden="true" />
              <div>
                La reserva queda en estado <Chip status="pending" /> hasta que el proveedor la
                confirme.
              </div>
            </div>

            {error ? (
              <div className="alerta alerta--error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                {error}
              </div>
            ) : null}

            <Boton
              type="button"
              className="boton--ancho"
              loading={submitting}
              disabled={!canSubmit}
              onClick={handleSubmit}
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              Enviar solicitud
            </Boton>

            <p className="resumen-nota">
              <ShieldCheck size={16} aria-hidden="true" />
              No se realizan pagos dentro de este MVP.
            </p>
          </section>

          <section className="caja caja--suave">
            <h2 className="subtitulo">¿Qué pasa después?</h2>
            <ol className="pasos pasos--compactos">
              <li>
                <span>
                  <UserRound size={16} aria-hidden="true" />
                </span>
                <div>
                  <strong>El proveedor revisa</strong>
                  <p>Recibirá tu solicitud en su panel.</p>
                </div>
              </li>
              <li>
                <span>
                  <CalendarDays size={16} aria-hidden="true" />
                </span>
                <div>
                  <strong>Confirma o rechaza</strong>
                  <p>Verás el cambio en Mis reservas.</p>
                </div>
              </li>
              <li>
                <span>
                  <CheckCircle2 size={16} aria-hidden="true" />
                </span>
                <div>
                  <strong>Asiste a tu cita</strong>
                  <p>Lleva a tu mascota en el horario acordado.</p>
                </div>
              </li>
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
