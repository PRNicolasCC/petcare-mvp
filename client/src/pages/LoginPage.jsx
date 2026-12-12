import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CalendarCheck, Heart, MapPin, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Campo from '../components/Campo.jsx';
import Boton from '../components/Boton.jsx';
import { homeFor, useAuth } from '../context/AuthContext.jsx';
import { ApiError } from '../lib/api.js';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  function useDemo(role) {
    if (role === 'owner') {
      setEmail('maria@petcare.co');
    } else {
      setEmail('andres@petcare.co');
    }
    setPassword('PetCare123');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login({ email, password });
      const from = location.state?.from;
      const destination = from && from !== '/login' ? from : homeFor(loggedUser);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'No pudimos iniciar sesión. Revisa tu conexión.',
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
            <span className="etiqueta-marca">Cuidado animal, en un solo lugar</span>
            <h1 className="titulo">Todo lo que tu mascota necesita, sin dar vueltas.</h1>
            <p>
              Encuentra veterinaria, peluquería, paseos y guardería. Compara horarios, precios y
              solicita tu reserva en minutos.
            </p>
            <div className="acceso__beneficios">
              <span>
                <MapPin size={18} aria-hidden="true" />
                Servicios cerca de tu zona
              </span>
              <span>
                <CalendarCheck size={18} aria-hidden="true" />
                Horarios visibles antes de reservar
              </span>
              <span>
                <ShieldCheck size={18} aria-hidden="true" />
                Solicitudes con estado claro
              </span>
            </div>
          </div>
          <ul className="acceso__huellas" aria-label="Categorías de servicios">
            <li className="huella huella--verde">
              <span className="huella__dibujo">
                <Heart aria-hidden="true" />
              </span>
              <span>Bienestar</span>
            </li>
            <li className="huella huella--violeta">
              <span className="huella__dibujo">
                <Heart aria-hidden="true" />
              </span>
              <span>Cuidado</span>
            </li>
            <li className="huella huella--roja">
              <span className="huella__dibujo">
                <Heart aria-hidden="true" />
              </span>
              <span>Confianza</span>
            </li>
          </ul>
        </aside>

        <section className="acceso__formulario" aria-labelledby="titulo-acceso">
          <div className="acceso__logo-celular">
            <Logo />
          </div>

          <div className="acceso__encabezado">
            <span className="eyebrow">Bienvenido a PetCare</span>
            <h2 className="titulo" id="titulo-acceso">
              Inicia sesión
            </h2>
            <p className="texto-secundario">
              Entra con tu cuenta de propietario o proveedor para continuar.
            </p>
          </div>

          {error ? (
            <div className="alerta alerta--error" role="alert">
              {error}
            </div>
          ) : null}

          <form className="acceso__campos" onSubmit={handleSubmit} noValidate>
            <Campo
              label="Correo electrónico"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tucorreo@ejemplo.com"
              autoComplete="email"
              required
            />
            <Campo
              label="Contraseña"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Tu contraseña"
              autoComplete="current-password"
              required
            />
            <Boton type="submit" className="boton--ancho" loading={loading}>
              Entrar a PetCare
            </Boton>
          </form>

          <div className="acceso__prueba">
            <strong>Cuentas de prueba</strong>
            <p>Usa una cuenta demo para revisar el flujo completo del MVP.</p>
            <div className="demo-cuentas">
              <button type="button" className="boton boton--secundario boton--pequeno" onClick={() => useDemo('owner')}>
                Propietaria · María
              </button>
              <button type="button" className="boton boton--secundario boton--pequeno" onClick={() => useDemo('provider')}>
                Proveedor · Andrés
              </button>
            </div>
            <span className="texto-secundario">Contraseña para ambas: PetCare123</span>
          </div>

          <p className="acceso__registro">
            ¿Aún no tienes cuenta? <Link to="/registro">Crear una cuenta</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
