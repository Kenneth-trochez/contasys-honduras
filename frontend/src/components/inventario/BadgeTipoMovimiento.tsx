import type { TipoMovimiento } from '../../types/inventario';

const CLASE_TIPO: Record<TipoMovimiento, string> = {
  Entrada: 'text-bg-success',
  Salida: 'text-bg-danger',
  Ajuste: 'text-bg-warning',
};

const BadgeTipoMovimiento = ({ tipo }: { tipo: TipoMovimiento }) => (
  <span className={`badge ${CLASE_TIPO[tipo]}`}>{tipo}</span>
);

export default BadgeTipoMovimiento;
