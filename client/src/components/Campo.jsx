import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Campo({
  label,
  name,
  type = 'text',
  as = 'input',
  value,
  onChange,
  error = '',
  help = '',
  required = false,
  options = [],
  placeholder = '',
  autoComplete,
  rows = 3,
  ...rest
}) {
  const id = useId();
  const helpId = `${id}-ayuda`;
  const errorId = `${id}-error`;
  const describedBy = [help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  const common = {
    id,
    name,
    value: value ?? '',
    onChange,
    required,
    placeholder,
    autoComplete,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    className: 'campo__entrada',
    ...rest,
  };

  return (
    <div className={`campo ${error ? 'campo--error' : ''}`}>
      <label className="campo__etiqueta" htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>

      {as === 'select' ? (
        <select {...common}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea {...common} rows={rows} />
      ) : isPassword ? (
        <span className="campo__con-boton">
          <input {...common} type={inputType} />
          <button
            type="button"
            className="campo__boton-ver"
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </button>
        </span>
      ) : (
        <input {...common} type={inputType} />
      )}

      {help ? (
        <span className="campo__ayuda" id={helpId}>
          {help}
        </span>
      ) : null}
      {error ? (
        <span className="campo__error" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  );
}
