import type { EstadoProducto } from '../../types/productos';

const BadgeEstado = ({ estado }: { estado: EstadoProducto }) => (
  <span className={`badge ${estado === 'Activo' ? 'text-bg-success' : 'text-bg-secondary'}`}>{estado}</span>
);

export default BadgeEstado;
