import type { ReactNode } from 'react';

interface Props {
  id: string;
  etiqueta: string;
  children: ReactNode;
  ayuda?: string;
  error?: string;
}

// Etiqueta, control y mensaje: el error reemplaza al texto de ayuda.
const CampoFormulario = ({ id, etiqueta, children, ayuda, error }: Props) => (
  <div className="mb-3">
    <label htmlFor={id} className="form-label">
      {etiqueta}
    </label>
    {children}
    {error ? (
      <div className="invalid-feedback d-block" role="alert">
        {error}
      </div>
    ) : (
      ayuda && <div className="form-text">{ayuda}</div>
    )}
  </div>
);

export default CampoFormulario;
