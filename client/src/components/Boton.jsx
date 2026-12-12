import { Loader2 } from 'lucide-react';

export default function Boton({
  children,
  variant = 'principal',
  className = '',
  loading = false,
  disabled = false,
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      className={`boton boton--${variant} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 className="giro" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
