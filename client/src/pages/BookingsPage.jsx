import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Search } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import BookingCard from '../components/BookingCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Boton from '../components/Boton.jsx';
import { useApi } from '../lib/useApi.js';
import { useToast } from '../context/ToastContext.jsx';
import { api, ApiError } from '../lib/api.js';

const TABS = [
  { value: 'todas', label: 'Todas' },
  { value: 'pendientes', label: 'Pendientes' },
  { value: 'confirmadas', label: 'Confirmadas' },
  { value: 'historial', label: 'Historial' },
];

export default function BookingsPage() {
  const bookingsState = useApi('/bookings');
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState('todas');
  const [cancelingId, setCancelingId] = useState(null);
  const { showToast } = useToast();
  const newBookingId = Number(searchParams.get('nueva'));

  const bookings = bookingsState.data?.bookings || [];

  const counts = useMemo(
    () => ({
      todas: bookings.length,
      pendientes: bookings.filter((booking) => booking.status === 'pending').length,
      confirmadas: bookings.filter((booking) => booking.status === 'confirmed').length,
      historial: bookings.filter((booking) =>
        ['attended', 'rejected', 'cancelled'].includes(booking.status),
      ).length,
    }),
    [bookings],
  );

  const visible = useMemo(() => {
    if (tab === 'pendientes') return bookings.filter((booking) => booking.status === 'pending');
    if (tab === 'confirmadas') return bookings.filter((booking) => booking.status === 'confirmed');
    if (tab === 'historial') {
      return bookings.filter((booking) =>
        ['attended', 'rejected', 'cancelled'].includes(booking.status),
      );
    }
    return bookings;
  }, [bookings, tab]);

  async function cancelBooking(booking) {
    const confirmed = window.confirm(
      `¿Cancelar la solicitud de ${booking.service.name} en ${booking.provider.name}?`,
    );
    if (!confirmed) return;

    setCancelingId(booking.id);
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: 'PATCH' });
      showToast('Solicitud cancelada. El horario volvió a quedar disponible.');
      bookingsState.reload();
    } catch (requestError) {
      showToast(
        requestError instanceof ApiError
          ? requestError.message
          : 'No pudimos cancelar la solicitud.',
        'error',
      );
    } finally {
      setCancelingId(null);
    }
  }

  if (bookingsState.loading) return <Loading full label="Cargando tus reservas..." />;

  return (
    <div className="contenedor pagina">
      <PageHeader
        eyebrow="Mis reservas"
        title="Tus solicitudes y citas"
        subtitle="Consulta el estado de cada reserva y cancela las que aún están pendientes."
        actions={
          <Link className="boton boton--principal" to="/buscar">
            <Search size={18} aria-hidden="true" />
            Buscar otro servicio
          </Link>
        }
      />

      {newBookingId ? (
        <div className="alerta alerta--exito" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          Tu solicitud fue enviada. El proveedor la revisará y verás el cambio de estado aquí.
        </div>
      ) : null}

      {bookingsState.error ? (
        <ErrorState error={bookingsState.error} onRetry={bookingsState.reload} />
      ) : null}

      {!bookingsState.error ? (
        <>
          <div className="tabs" role="tablist" aria-label="Filtrar reservas por estado">
            {TABS.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={tab === item.value}
                className={`tab ${tab === item.value ? 'activo' : ''}`}
                onClick={() => setTab(item.value)}
              >
                {item.label}
                <span>{counts[item.value]}</span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={bookings.length ? 'No hay reservas en esta categoría' : 'Aún no tienes reservas'}
              message={
                bookings.length
                  ? 'Cambia de pestaña para revisar tus otras solicitudes.'
                  : 'Busca un servicio, elige un horario disponible y envía tu primera solicitud.'
              }
              action={
                bookings.length ? null : (
                  <Link className="boton boton--principal" to="/buscar">
                    Explorar servicios
                  </Link>
                )
              }
            />
          ) : (
            <ul className="lista reservas-lista">
              {visible.map((booking) => (
                <li key={booking.id} className={booking.id === newBookingId ? 'reserva-nueva' : ''}>
                  <BookingCard
                    booking={booking}
                    actions={
                      <>
                        <Link
                          className="boton boton--secundario boton--pequeno"
                          to={`/proveedor/${booking.provider.id}`}
                        >
                          Ver proveedor
                        </Link>
                        {booking.status === 'pending' ? (
                          <Boton
                            variant="peligro"
                            className="boton--pequeno"
                            loading={cancelingId === booking.id}
                            onClick={() => cancelBooking(booking)}
                          >
                            Cancelar solicitud
                          </Boton>
                        ) : null}
                      </>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </div>
  );
}
