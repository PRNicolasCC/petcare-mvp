import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  PawPrint,
  Search,
  Sparkles,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Ticket from '../components/Ticket.jsx';
import PetCard from '../components/PetCard.jsx';
import Chip from '../components/Chip.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { CategoryIcon } from '../components/Iconos.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../lib/useApi.js';
import {
  CATEGORY_LABELS,
  bookingDateTime,
  formatDateShort,
  isActiveStatus,
} from '../lib/format.js';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function OwnerDashboardPage() {
  const { user } = useAuth();
  const petsState = useApi('/pets');
  const bookingsState = useApi('/bookings');

  if (petsState.loading || bookingsState.loading) {
    return <Loading full label="Preparando tu panel..." />;
  }
  if (petsState.error || bookingsState.error) {
    return (
      <div className="contenedor pagina">
        <ErrorState
          error={petsState.error || bookingsState.error}
          onRetry={() => {
            petsState.reload();
            bookingsState.reload();
          }}
        />
      </div>
    );
  }

  const pets = petsState.data?.pets || [];
  const bookings = bookingsState.data?.bookings || [];
  const now = new Date();
  const upcoming = bookings
    .filter((booking) => isActiveStatus(booking.status) && bookingDateTime(booking) >= now)
    .sort((a, b) => bookingDateTime(a) - bookingDateTime(b));
  const nextBooking = upcoming[0] || null;
  const activeCount = bookings.filter((booking) => isActiveStatus(booking.status)).length;
  const history = bookings
    .filter((booking) => !isActiveStatus(booking.status))
    .sort((a, b) => bookingDateTime(b) - bookingDateTime(a))
    .slice(0, 3);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthCount = bookings.filter((booking) => {
    const date = new Date(`${booking.date}T12:00:00`);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  }).length;

  return (
    <div className="contenedor pagina">
      <PageHeader
        eyebrow="Panel del propietario"
        title={`${greeting()}, ${user.name.split(' ')[0]}`}
        subtitle="Este es el resumen de Luna, Milo y sus próximos servicios."
        actions={
          <Link className="boton boton--principal" to="/buscar">
            <Search size={18} aria-hidden="true" />
            Buscar servicios
          </Link>
        }
      />

      <div className="resumen">
        <div className="resumen__dato resumen__dato--destacado">
          <span className="resumen__rotulo">Próxima cita</span>
          <strong className="resumen__numero resumen__numero--fecha">
            {nextBooking ? formatDateShort(nextBooking.date) : '—'}
          </strong>
          <span className="resumen__detalle">
            {nextBooking ? `${nextBooking.startTime} · ${nextBooking.service.name}` : 'Sin citas próximas'}
          </span>
        </div>
        <div className="resumen__dato">
          <span className="resumen__rotulo">Reservas activas</span>
          <strong className="resumen__numero">{activeCount}</strong>
          <span className="resumen__detalle">Pendientes o confirmadas</span>
        </div>
        <div className="resumen__dato">
          <span className="resumen__rotulo">Mascotas</span>
          <strong className="resumen__numero">{pets.length}</strong>
          <span className="resumen__detalle">Con perfil en PetCare</span>
        </div>
      </div>

      <div className="cuadricula">
        <div className="col-principal contenido">
          <section className="seccion" aria-labelledby="proxima-cita">
            <div className="seccion__encabezado">
              <h2 className="subtitulo" id="proxima-cita">
                Tu próxima cita
              </h2>
              <Link className="seccion__enlace" to="/reservas">
                Ver todas
              </Link>
            </div>
            {nextBooking ? (
              <Ticket booking={nextBooking} />
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="Aún no tienes una cita próxima"
                message="Busca un servicio por categoría, revisa los horarios disponibles y envía tu primera solicitud."
                action={
                  <Link className="boton boton--principal" to="/buscar">
                    Explorar servicios
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                }
              />
            )}
          </section>

          <section className="seccion" aria-labelledby="historial-reciente">
            <div className="seccion__encabezado">
              <h2 className="subtitulo" id="historial-reciente">
                Historial reciente
              </h2>
              <span className="texto-secundario">{monthCount} movimientos este mes</span>
            </div>

            {history.length ? (
              <ul className="lista">
                {history.map((booking) => (
                  <li key={booking.id}>
                    <Link className="historial-item" to="/reservas">
                      <span className="historial-item__icono" aria-hidden="true">
                        <CategoryIcon category={booking.provider.category} size={20} />
                      </span>
                      <span className="historial-item__texto">
                        <strong>{booking.service.name}</strong>
                        <span>
                          {booking.provider.name} · {formatDateShort(booking.date)} · {booking.pet.name}
                        </span>
                      </span>
                      <Chip status={booking.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="texto-secundario">
                Cuando completes tu primera reserva, aquí verás el historial de servicios.
              </p>
            )}
          </section>

          <section className="seccion" aria-labelledby="categorias">
            <div className="seccion__encabezado">
              <h2 className="subtitulo" id="categorias">
                Explora por categoría
              </h2>
            </div>
            <div className="categorias-grid">
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <Link className="categoria-card" key={value} to={`/buscar?categoria=${value}`}>
                  <span className="categoria-card__icono" aria-hidden="true">
                    <CategoryIcon category={value} size={22} />
                  </span>
                  <span>{label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="col-lateral contenido">
          <section className="seccion" aria-labelledby="mis-mascotas">
            <div className="seccion__encabezado">
              <h2 className="subtitulo" id="mis-mascotas">
                Mis mascotas
              </h2>
              <Link className="seccion__enlace" to="/mascotas">
                Administrar
              </Link>
            </div>
            {pets.length ? (
              <ul className="lista">
                {pets.map((pet) => (
                  <li key={pet.id}>
                    <PetCard pet={pet} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={PawPrint}
                title="Registra a tu mascota"
                message="Agrega sus datos para asociarla a tus reservas."
                action={
                  <Link className="boton boton--secundario" to="/mascotas">
                    Agregar mascota
                  </Link>
                }
              />
            )}
          </section>

          <section className="caja caja--suave" aria-labelledby="consejo-petcare">
            <span className="categoria-card__icono" aria-hidden="true">
              <Sparkles size={20} />
            </span>
            <h2 className="subtitulo" id="consejo-petcare">
              Tip PetCare
            </h2>
            <p className="texto-secundario">
              Antes de reservar, revisa la zona, el precio y la duración del servicio. Así eliges la
              opción que mejor se adapta a tu mascota.
            </p>
            <Link className="seccion__enlace" to="/buscar">
              Buscar servicios
            </Link>
          </section>

          <section className="caja" aria-labelledby="estado-solicitudes">
            <span className="categoria-card__icono" aria-hidden="true">
              <ClipboardList size={20} />
            </span>
            <h2 className="subtitulo" id="estado-solicitudes">
              Estados de una reserva
            </h2>
            <ul className="leyenda-estados">
              <li>
                <Chip status="pending" /> El proveedor aún no responde.
              </li>
              <li>
                <Chip status="confirmed" /> La cita quedó confirmada.
              </li>
              <li>
                <Chip status="attended" /> El servicio ya se realizó.
              </li>
              <li>
                <Chip status="rejected" /> El proveedor no pudo atenderla.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
