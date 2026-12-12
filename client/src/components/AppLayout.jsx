import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PawPrint,
  Search,
  X,
} from 'lucide-react';
import Logo from './Logo.jsx';
import { homeFor, useAuth } from '../context/AuthContext.jsx';

const OWNER_LINKS = [
  { to: '/panel', label: 'Panel', icon: LayoutDashboard, end: true },
  { to: '/buscar', label: 'Buscar servicios', icon: Search },
  { to: '/reservas', label: 'Mis reservas', icon: CalendarDays },
  { to: '/mascotas', label: 'Mis mascotas', icon: PawPrint },
];

const PROVIDER_LINKS = [
  { to: '/proveedor/solicitudes', label: 'Solicitudes', icon: ClipboardList },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const links = user?.role === 'provider' ? PROVIDER_LINKS : OWNER_LINKS;

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <>
      <a className="saltar-contenido" href="#contenido">
        Saltar al contenido
      </a>
      <header className={`barra ${open ? 'abierta' : ''}`}>
        <div className="contenedor barra__interior">
          <Logo to={homeFor(user)} />

          <button
            type="button"
            className="barra__boton-menu"
            aria-expanded={open}
            aria-controls="menu-principal"
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            <span>Menú</span>
          </button>

          <nav aria-label="Menú principal" className="barra__navegacion">
            <ul className="barra__menu" id="menu-principal">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.to}>
                    <NavLink to={link.to} end={link.end} onClick={() => setOpen(false)}>
                      <Icon size={18} aria-hidden="true" />
                      {link.label}
                    </NavLink>
                  </li>
                );
              })}
              <li className="barra__menu-salir">
                <button type="button" onClick={handleLogout}>
                  <LogOut size={18} aria-hidden="true" />
                  Cerrar sesión
                </button>
              </li>
            </ul>
          </nav>

          <div className="barra__usuario">
            <span className="barra__nombre">{user?.name}</span>
            <span className="barra__rol">
              {user?.role === 'provider' ? 'Proveedor' : 'Propietario'}
            </span>
            <button type="button" className="barra__salir" onClick={handleLogout}>
              <LogOut size={16} aria-hidden="true" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main id="contenido">{children}</main>

      <footer className="pie">
        <div className="contenedor pie__interior">
          <span>PetCare · Proyecto integrador de Análisis y Diseño de Sistemas</span>
          <span>Hecho para cuidar mejor a quienes nos acompañan.</span>
        </div>
      </footer>
    </>
  );
}
