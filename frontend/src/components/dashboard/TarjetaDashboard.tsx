import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  subtitulo?: string;
  /** Quita el relleno del cuerpo (para tablas que van de borde a borde). */
  sinRelleno?: boolean;
  className?: string;
  children: ReactNode;
}

/** Tarjeta con encabezado usada por todas las secciones del Dashboard. */
const TarjetaDashboard = ({ titulo, subtitulo, sinRelleno, className = '', children }: Props) => (
  <section className={`card dashboard-card ${className}`}>
    <div className="card-header">
      <div>
        <h5 className="mb-0">{titulo}</h5>
        {subtitulo && <small className="text-body-secondary">{subtitulo}</small>}
      </div>
    </div>
    <div className={`card-body ${sinRelleno ? 'p-0' : ''}`}>{children}</div>
  </section>
);

export default TarjetaDashboard;
