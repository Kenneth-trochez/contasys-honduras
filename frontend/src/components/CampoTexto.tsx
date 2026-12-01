import type { InputHTMLAttributes } from 'react';

import CampoFormulario from './CampoFormulario';

type PropsInput = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'value' | 'onChange' | 'className'>;

interface Props extends PropsInput {
  id: string;
  etiqueta: string;
  valor: string;
  onChange: (valor: string) => void;
  ayuda?: string;
  error?: string;
}

// Input controlado con etiqueta, ayuda y mensaje de error.
const CampoTexto = ({ id, etiqueta, valor, onChange, ayuda, error, type = 'text', ...resto }: Props) => (
  <CampoFormulario id={id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
    <input
      {...resto}
      id={id}
      type={type}
      className={`form-control ${error ? 'is-invalid' : ''}`}
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={Boolean(error)}
    />
  </CampoFormulario>
);

export default CampoTexto;
