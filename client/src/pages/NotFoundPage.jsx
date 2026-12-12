import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';
import Logo from '../components/Logo.jsx';

export default function NotFoundPage() {
  return (
    <div className="pagina-acceso">
      <div className="contenedor pagina no-encontrada">
        <Logo to="/" />
        <PawPrint size={52} aria-hidden="true" />
        <h1 className="titulo">Esta página se fue a pasear</h1>
        <p className="texto-secundario">
          No encontramos la dirección que buscas. Vuelve al inicio o revisa tus reservas.
        </p>
        <div className="acciones-formulario">
          <Link className="boton boton--principal" to="/panel">
            Ir al panel
          </Link>
          <Link className="boton boton--secundario" to="/buscar">
            Buscar servicios
          </Link>
        </div>
      </div>
    </div>
  );
}
