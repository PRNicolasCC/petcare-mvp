import { useState } from 'react';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import Campo from './Campo.jsx';
import Boton from './Boton.jsx';

const SPECIES_OPTIONS = [
  { value: 'Perro', label: 'Perro' },
  { value: 'Gato', label: 'Gato' },
  { value: 'Ave', label: 'Ave' },
  { value: 'Otro', label: 'Otro' },
];

export default function PetForm({ onCreated, onCancel, title = 'Registrar mascota' }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    species: 'Perro',
    breed: '',
    age: '',
    weight: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = await api('/pets', {
        method: 'POST',
        body: {
          ...form,
          age: form.age === '' ? null : Number(form.age),
          weight: form.weight === '' ? null : Number(form.weight),
        },
      });
      showToast('Mascota registrada correctamente');
      onCreated?.(payload.pet);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError ? requestError.message : 'No pudimos guardar la mascota.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="caja caja--formulario" onSubmit={handleSubmit} noValidate>
      <div className="seccion__encabezado">
        <h3 className="subtitulo">{title}</h3>
        {onCancel ? (
          <button type="button" className="seccion__enlace" onClick={onCancel}>
            Cerrar
          </button>
        ) : null}
      </div>

      {error ? (
        <div className="alerta alerta--error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="campos-dobles">
        <Campo
          label="Nombre"
          name="petName"
          value={form.name}
          onChange={update('name')}
          placeholder="Ej. Luna"
          autoComplete="off"
          required
        />
        <Campo
          label="Especie"
          name="petSpecies"
          as="select"
          value={form.species}
          onChange={update('species')}
          options={SPECIES_OPTIONS}
          required
        />
      </div>

      <Campo
        label="Raza"
        name="petBreed"
        value={form.breed}
        onChange={update('breed')}
        placeholder="Ej. Mestizo (criollo)"
        list="razas-sugeridas"
        help="Si no conoces la raza, escribe “Mestizo (criollo)”."
      />
      <datalist id="razas-sugeridas">
        <option value="Mestizo (criollo)" />
        <option value="Criollo" />
        <option value="Labrador" />
        <option value="Golden Retriever" />
        <option value="Poodle" />
        <option value="Siamés" />
        <option value="Persa" />
      </datalist>

      <div className="campos-dobles">
        <Campo
          label="Edad (años)"
          name="petAge"
          type="number"
          min="0"
          max="40"
          value={form.age}
          onChange={update('age')}
          placeholder="3"
        />
        <Campo
          label="Peso (kg)"
          name="petWeight"
          type="number"
          min="0.1"
          max="120"
          step="0.1"
          value={form.weight}
          onChange={update('weight')}
          placeholder="12.5"
        />
      </div>

      <Campo
        label="Notas de cuidado"
        name="petNotes"
        as="textarea"
        value={form.notes}
        onChange={update('notes')}
        placeholder="Alergias, comportamiento o indicaciones importantes."
        rows={2}
      />

      <div className="acciones-formulario">
        <Boton type="submit" loading={loading}>
          Guardar mascota
        </Boton>
        {onCancel ? (
          <Boton variant="secundario" onClick={onCancel}>
            Cancelar
          </Boton>
        ) : null}
      </div>
    </form>
  );
}
