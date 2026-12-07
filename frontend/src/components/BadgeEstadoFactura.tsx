import type { EstadoFactura } from '../types/facturas';

const CLASE: Record<EstadoFactura, string> = {
  Emitida: 'text-bg-warning',
  Pagada: 'text-bg-success',
  Anulada: 'text-bg-danger',
};

/** Etiqueta de color con el estado de una factura (Facturas y Dashboard). */
const BadgeEstadoFactura = ({ estado }: { estado: EstadoFactura }) => (
  <span className={`badge ${CLASE[estado]}`}>{estado}</span>
);

export default BadgeEstadoFactura;
