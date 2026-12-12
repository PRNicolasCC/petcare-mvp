import { AlertCircle, RefreshCw } from 'lucide-react';
import Boton from './Boton.jsx';

export default function ErrorState({ error, onRetry }) {
  return (
    <div className="mensaje-vacio" role="alert">
      <AlertCircle size={32} aria-hidden="true" />
      <h2 className="subtitulo">No pudimos cargar esta información</h2>
      <p>{error?.message || 'Ocurrió un error inesperado.'}</p>
      {onRetry ? (
        <Boton variant="secundario" onClick={onRetry}>
          <RefreshCw size={18} aria-hidden="true" />
          Reintentar
        </Boton>
      ) : null}
    </div>
  );
}
