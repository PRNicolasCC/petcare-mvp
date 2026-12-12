import { Loader2 } from 'lucide-react';

export default function Loading({ label = 'Cargando información...', full = false }) {
  return (
    <div className={`estado-carga ${full ? 'estado-carga--pantalla' : ''}`} role="status">
      <Loader2 className="giro" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
