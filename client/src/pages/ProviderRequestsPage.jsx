import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, XCircle } from 'lucide-react';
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
  { value: 'pending', label: 'Pendientes' },
  { value: 'confirmed', label: 'Confirmadas' },
  { value: 'history', label: 'Historial' },
];

export default function ProviderRequestsPage() {
  const summaryState = useApi('/provider/summary');
  const requestsState = useApi('/provider/requests');
  const [tab, setTab] = useState('pending');
  const [actionId, setActionId] = useState(null);
  const { showToast } = useToast();

  const requests = requestsState.data?.requests || [];
  const summary = summaryState.data?.summary;
  const provider = summaryState.data?.provider;

  const counts = useMemo(
    () => ({
      pending: requests.filter((request) => request.status === 'pending').length,
      confirmed: requests.filter((request) => request.status === 'confirmed').length,
      history: requests.filter((request) =>
        ['attended', 'rejected', 'cancelled'].includes(request.status),
      ).length,
    }),
    [requests],
  );

  const visible = useMemo(() => {
    if (tab === 'pending') return requests.filter((request) => request.status === 'pending');
    if (tab === 'confirmed') return requests.filter((request) => request.status === 'confirmed');
    return requests.filter((request) =>
      ['attended', 'rejected', 'cancelled'].includes(request.status),
    );
  }, [requests, tab]);

  async function updateRequest(request, status) {
    if (status === 'rejected' || status === 'attended') {
      const verb = status === 'rejected' ? 'rechazar' : 'marcar como atendida';
      const confirmed = window.confirm(`¿Seguro que quieres ${verb} la reserva de ${request.pet.name}?`);
      if (!confirmed) return;
    }

    setActionId(request.id);
    try {
      const payload = await api(`/provider/requests/${request.id}`, {
        method: 'PATCH',
        body: { status },
      });
      showToast(payload.message);
      requestsState.reload();
      summaryState.reload();
    } catch (requestError) {
      showToast(
        requestError instanceof ApiError
          ? requestError.message
          : 'No pudimos actualizar la solicitud.',
        'error',
      );
    } finally {
      setActionId(null);
    }
  }

  if (summaryState.loading || requestsState.loading) {
    return <Loading full label="Cargando solicitudes..." />;
  }
  if (summaryState.error || requestsState.error) {
    return (
      <div className="contenedor pagina">
        <ErrorState
          error={summaryState.error || requestsState.error}
          onRetry={() => {
            summaryState.reload();
            requestsState.reload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="contenedor pagina">
      <PageHeader
        eyebrow="Panel del proveedor"
        title={provider?.name || 'Tus solicitudes'}
        subtitle="Revisa las solicitudes de los propietarios, confirma las citas y marca los servicios atendidos."
      />

      <div className="resumen">
        <div className="resumen__dato resumen__dato--destacado">
          <span className="resumen__rotulo">Pendientes</span>
          <strong className="resumen__numero">{summary?.pending ?? 0}</strong>
          <span className="resumen__detalle">Esperan tu respuesta</span>
        </div>
        <div className="resumen__dato">
          <span className="resumen__rotulo">Confirmadas</span>
          <strong className="resumen__numero">{summary?.confirmed ?? 0}</strong>
          <span className="resumen__detalle">Citas próximas</span>
        </div>
        <div className="resumen__dato">
          <span className="resumen__rotulo">Atendidas</span>
          <strong className="resumen__numero">{summary?.attended ?? 0}</strong>
          <span className="resumen__detalle">Servicios completados</span>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Filtrar solicitudes">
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
          icon={ClipboardList}
          title={
            tab === 'pending'
              ? 'No tienes solicitudes pendientes'
              : tab === 'confirmed'
                ? 'No hay citas confirmadas'
                : 'Todavía no hay historial'
          }
          message={
            tab === 'pending'
              ? 'Cuando un propietario solicite un servicio, aparecerá aquí para que lo aceptes o rechaces.'
              : 'Los cambios de estado se reflejarán automáticamente en el panel del propietario.'
          }
        />
      ) : (
        <ul className="lista reservas-lista">
          {visible.map((request) => (
            <li key={request.id}>
              <BookingCard
                booking={request}
                showOwner
                actions={
                  request.status === 'pending' ? (
                    <>
                      <Boton
                        className="boton--pequeno"
                        loading={actionId === request.id}
                        onClick={() => updateRequest(request, 'confirmed')}
                      >
                        <CheckCircle2 size={17} aria-hidden="true" />
                        Aceptar
                      </Boton>
                      <Boton
                        variant="peligro"
                        className="boton--pequeno"
                        disabled={actionId === request.id}
                        onClick={() => updateRequest(request, 'rejected')}
                      >
                        <XCircle size={17} aria-hidden="true" />
                        Rechazar
                      </Boton>
                    </>
                  ) : request.status === 'confirmed' ? (
                    <Boton
                      variant="secundario"
                      className="boton--pequeno"
                      loading={actionId === request.id}
                      onClick={() => updateRequest(request, 'attended')}
                    >
                      <CheckCircle2 size={17} aria-hidden="true" />
                      Marcar atendida
                    </Boton>
                  ) : null
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
