import { useState } from 'react';
import { PawPrint, Plus } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import PetCard from '../components/PetCard.jsx';
import PetForm from '../components/PetForm.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Boton from '../components/Boton.jsx';
import { useApi } from '../lib/useApi.js';
import { useToast } from '../context/ToastContext.jsx';
import { api, ApiError } from '../lib/api.js';

export default function PetsPage() {
  const petsState = useApi('/pets');
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const { showToast } = useToast();

  const pets = petsState.data?.pets || [];

  async function deletePet(pet) {
    const confirmed = window.confirm(
      `¿Eliminar el perfil de ${pet.name}? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;

    setDeletingId(pet.id);
    try {
      await api(`/pets/${pet.id}`, { method: 'DELETE' });
      showToast('Mascota eliminada');
      petsState.reload();
    } catch (requestError) {
      showToast(
        requestError instanceof ApiError
          ? requestError.message
          : 'No pudimos eliminar la mascota.',
        'error',
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (petsState.loading) return <Loading full label="Cargando tus mascotas..." />;

  return (
    <div className="contenedor pagina">
      <PageHeader
        eyebrow="Mis mascotas"
        title="Los datos de tu familia"
        subtitle="Registra la información básica para asociarla a tus reservas."
        actions={
          <Boton onClick={() => setShowForm((current) => !current)}>
            <Plus size={18} aria-hidden="true" />
            {showForm ? 'Cerrar formulario' : 'Agregar mascota'}
          </Boton>
        }
      />

      {showForm ? (
        <PetForm
          title="Nueva mascota"
          onCancel={() => setShowForm(false)}
          onCreated={() => {
            setShowForm(false);
            petsState.reload();
          }}
        />
      ) : null}

      {petsState.error ? (
        <ErrorState error={petsState.error} onRetry={petsState.reload} />
      ) : null}

      {!petsState.error && pets.length === 0 ? (
        <EmptyState
          icon={PawPrint}
          title="Aún no tienes mascotas registradas"
          message="Agrega a tu mascota para poder reservar servicios y llevar su historial en PetCare."
          action={
            <Boton onClick={() => setShowForm(true)}>
              <Plus size={18} aria-hidden="true" />
              Registrar mi primera mascota
            </Boton>
          }
        />
      ) : null}

      {!petsState.error && pets.length > 0 ? (
        <>
          <p className="texto-secundario nota-lista">
            {pets.length} {pets.length === 1 ? 'mascota registrada' : 'mascotas registradas'}. No
            puedes eliminar una mascota con reservas activas.
          </p>
          <div className="mascotas-grid">
            {pets.map((pet) => (
              <div key={pet.id} className={deletingId === pet.id ? 'mascota-borrando' : ''}>
                <PetCard pet={pet} onDelete={deletePet} />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
