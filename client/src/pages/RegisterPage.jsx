import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Building2, Check, UserRound } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Campo from '../components/Campo.jsx';
import Boton from '../components/Boton.jsx';
import { homeFor, useAuth } from '../context/AuthContext.jsx';
import { ApiError } from '../lib/api.js';
import { CATEGORY_OPTIONS, ZONE_OPTIONS } from '../lib/format.js';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('owner');
  const [form, setForm] = useState({
    name: '',
    businessName: '',
    category: 'veterinaria',
    email: '',
    phone: '',
    zone: 'Chapinero',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role,
        phone: form.phone,
        zone: form.zone,
        ...(role === 'provider'
          ? { businessName: form.businessName, category: form.category }
          : {}),
      };
      const createdUser = await register(payload);
      navigate(homeFor(createdUser), { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'No pudimos crear la cuenta. Revisa tu conexión.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pagina-acceso">
      <div className="acceso">
        <aside className="acceso__marca">
          <Logo clear />
          <div className="acceso__mensaje">
            <span className="etiqueta-marca">Crea tu cuenta</span>
            <h1 className="titulo">Un solo lugar para cuidar mejor.</h1>
            <p>
              Si tienes una mascota, encuentra servicios y reserva. Si ofreces servicios, recibe
              solicitudes organizadas y responde desde un solo panel.
            </p>
            <ul className="lista-check">
              <li>
                <Check size={18} aria-hidden="true" />
                Perfil de mascota y reservas en un mismo lugar
              </li>
              <li>
                <Check size={18} aria-hidden="true" />
                Horarios claros: disponible, ocupado o bloqueado
              </li>
              <li>
                <Check size={18} aria-hidden="true" />
                Seguimiento del estado de cada solicitud
              </li>
            </ul>
          </div>
          <p className="acceso__nota">PetCare · Proyecto integrador 2026</p>
        </aside>

        <section className="acceso__formulario acceso__formulario--registro" aria-labelledby="titulo-registro">
          <div className="acceso__logo-celular">
            <Logo />
          </div>

          <div className="acceso__encabezado">
            <span className="eyebrow">Registro</span>
            <h2 className="titulo" id="titulo-registro">
              Crea tu cuenta
            </h2>
            <p className="texto-secundario">Elige cómo vas a usar PetCare.</p>
          </div>

          <div className="selector-rol" role="group" aria-label="Tipo de cuenta">
            <button
              type="button"
              className={`selector-rol__opcion ${role === 'owner' ? 'activa' : ''}`}
              aria-pressed={role === 'owner'}
              onClick={() => setRole('owner')}
            >
              <UserRound size={22} aria-hidden="true" />
              <span>
                <strong>Propietario</strong>
                <small>Busco servicios para mi mascota</small>
              </span>
            </button>
            <button
              type="button"
              className={`selector-rol__opcion ${role === 'provider' ? 'activa' : ''}`}
              aria-pressed={role === 'provider'}
              onClick={() => setRole('provider')}
            >
              <Building2 size={22} aria-hidden="true" />
              <span>
                <strong>Proveedor</strong>
                <small>Ofrezco servicios para mascotas</small>
              </span>
            </button>
          </div>

          {error ? (
            <div className="alerta alerta--error" role="alert">
              {error}
            </div>
          ) : null}

          <form className="acceso__campos" onSubmit={handleSubmit} noValidate>
            <Campo
              label={role === 'provider' ? 'Nombre del responsable' : 'Nombre completo'}
              name="name"
              value={form.name}
              onChange={update('name')}
              placeholder="Ej. María Díaz"
              autoComplete="name"
              required
            />

            {role === 'provider' ? (
              <>
                <Campo
                  label="Nombre del negocio"
                  name="businessName"
                  value={form.businessName}
                  onChange={update('businessName')}
                  placeholder="Ej. Veterinaria Huellitas"
                  required
                />
                <Campo
                  label="Categoría principal"
                  name="category"
                  as="select"
                  value={form.category}
                  onChange={update('category')}
                  options={CATEGORY_OPTIONS}
                  required
                />
              </>
            ) : null}

            <Campo
              label="Correo electrónico"
              name="email"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="tucorreo@ejemplo.com"
              autoComplete="email"
              required
            />

            <div className="campos-dobles">
              <Campo
                label="Teléfono"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={update('phone')}
                placeholder="300 000 0000"
                autoComplete="tel"
              />
              <Campo
                label="Zona"
                name="zone"
                as="select"
                value={form.zone}
                onChange={update('zone')}
                options={ZONE_OPTIONS}
                required
              />
            </div>

            <div className="campos-dobles">
              <Campo
                label="Contraseña"
                name="password"
                type="password"
                value={form.password}
                onChange={update('password')}
                help="Mínimo 8 caracteres."
                autoComplete="new-password"
                required
              />
              <Campo
                label="Confirmar contraseña"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
                autoComplete="new-password"
                required
              />
            </div>

            {role === 'provider' ? (
              <p className="nota-formulario">
                Crearemos tu perfil de proveedor. En esta versión del MVP podrás recibir y responder
                solicitudes; la publicación de servicios se cargará con datos de ejemplo.
              </p>
            ) : null}

            <Boton type="submit" className="boton--ancho" loading={loading}>
              Crear cuenta
            </Boton>
          </form>

          <p className="acceso__registro">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
