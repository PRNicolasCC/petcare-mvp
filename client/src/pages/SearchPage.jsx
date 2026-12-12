import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import ProviderCard from '../components/ProviderCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Campo from '../components/Campo.jsx';
import Boton from '../components/Boton.jsx';
import { CategoryIcon } from '../components/Iconos.jsx';
import { useApi } from '../lib/useApi.js';
import { CATEGORY_LABELS, ZONES } from '../lib/format.js';

const PRICE_OPTIONS = [
  { value: '', label: 'Cualquier precio' },
  { value: '25000', label: 'Hasta $25.000' },
  { value: '45000', label: 'Hasta $45.000' },
  { value: '65000', label: 'Hasta $65.000' },
  { value: '100000', label: 'Hasta $100.000' },
];

const SORT_OPTIONS = [
  { value: 'rating', label: 'Mejor calificados' },
  { value: 'price', label: 'Menor precio' },
  { value: 'name', label: 'Nombre (A–Z)' },
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('categoria') || '');
  const [zone, setZone] = useState(searchParams.get('zona') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('precio') || '');
  const [sort, setSort] = useState(searchParams.get('orden') || 'rating');
  const [debouncedQ, setDebouncedQ] = useState(q);
  const metaState = useApi('/catalog/meta');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q), 280);
    return () => clearTimeout(timer);
  }, [q]);

  const path = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedQ.trim()) params.set('q', debouncedQ.trim());
    if (category) params.set('category', category);
    if (zone) params.set('zone', zone);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (sort) params.set('sort', sort);
    return `/catalog/providers?${params.toString()}`;
  }, [debouncedQ, category, zone, maxPrice, sort]);

  const providersState = useApi(path);
  const providers = providersState.data?.providers || [];
  const total = providersState.data?.total ?? providers.length;
  const activeFilters = Boolean(category || zone || maxPrice || debouncedQ.trim());

  function updateUrl(nextCategory) {
    const params = new URLSearchParams();
    if (nextCategory) params.set('categoria', nextCategory);
    if (zone) params.set('zona', zone);
    if (maxPrice) params.set('precio', maxPrice);
    if (sort) params.set('orden', sort);
    if (q.trim()) params.set('q', q.trim());
    setSearchParams(params, { replace: true });
    setCategory(nextCategory);
  }

  function clearFilters() {
    setQ('');
    setDebouncedQ('');
    setCategory('');
    setZone('');
    setMaxPrice('');
    setSort('rating');
    setSearchParams({}, { replace: true });
  }

  const zones = metaState.data?.zones?.length ? metaState.data.zones : ZONES;

  return (
    <div className="contenedor pagina">
      <PageHeader
        eyebrow="Búsqueda de servicios"
        title="Encuentra el cuidado ideal"
        subtitle="Filtra por categoría, zona y precio. Revisa la disponibilidad antes de reservar."
        actions={
          <Link className="boton boton--secundario" to="/reservas">
            Ver mis reservas
          </Link>
        }
      />

      <section className="panel-busqueda" aria-label="Buscador y filtros">
        <form
          className="buscador"
          onSubmit={(event) => {
            event.preventDefault();
            setDebouncedQ(q);
          }}
        >
          <div className="campo__con-icono">
            <Search size={20} aria-hidden="true" />
            <label className="solo-lector" htmlFor="buscar-servicio">
              Buscar servicio, proveedor o zona
            </label>
            <input
              id="buscar-servicio"
              className="campo__entrada"
              type="search"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Busca “baño”, “veterinaria”, “paseo” o una zona..."
            />
          </div>
          <Boton type="submit">
            <Search size={18} aria-hidden="true" />
            Buscar
          </Boton>
        </form>

        <div className="filtros" role="group" aria-label="Categorías de servicio">
          <button
            type="button"
            className="filtro"
            aria-pressed={category === ''}
            onClick={() => updateUrl('')}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Todas
          </button>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className="filtro"
              aria-pressed={category === value}
              onClick={() => updateUrl(value)}
            >
              <CategoryIcon category={value} size={17} />
              {label}
            </button>
          ))}
        </div>

        <div className="filtros-campos">
          <Campo
            label="Zona"
            name="zona"
            as="select"
            value={zone}
            onChange={(event) => setZone(event.target.value)}
            options={[{ value: '', label: 'Todas las zonas' }, ...zones.map((item) => ({ value: item, label: item }))]}
          />
          <Campo
            label="Precio máximo"
            name="precio"
            as="select"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            options={PRICE_OPTIONS}
          />
          <Campo
            label="Ordenar por"
            name="orden"
            as="select"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            options={SORT_OPTIONS}
          />
          <div className="filtros-campos__accion">
            <Boton variant="secundario" onClick={clearFilters} disabled={!activeFilters}>
              <X size={17} aria-hidden="true" />
              Limpiar filtros
            </Boton>
          </div>
        </div>
      </section>

      <div className="resultados-cabecera" aria-live="polite">
        <p>
          <strong>{total}</strong> {total === 1 ? 'proveedor encontrado' : 'proveedores encontrados'}
          {debouncedQ.trim() ? ` para “${debouncedQ.trim()}”` : ''}
        </p>
        {activeFilters ? (
          <span className="texto-secundario">Puedes combinar los filtros con la búsqueda.</span>
        ) : null}
      </div>

      {providersState.loading ? <Loading label="Buscando servicios..." /> : null}

      {providersState.error ? (
        <ErrorState error={providersState.error} onRetry={providersState.reload} />
      ) : null}

      {!providersState.loading && !providersState.error && providers.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No encontramos servicios con esos filtros"
          message="Prueba con otra categoría, amplía la zona o cambia el precio máximo."
          action={
            <Boton variant="secundario" onClick={clearFilters}>
              Limpiar filtros
            </Boton>
          }
        />
      ) : null}

      {!providersState.loading && !providersState.error && providers.length > 0 ? (
        <ul className="lista resultados">
          {providers.map((provider) => (
            <li key={provider.id}>
              <ProviderCard provider={provider} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
