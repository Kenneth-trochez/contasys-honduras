import type { MovimientoInventario } from '../../types/inventario';
import FilaMovimiento from './FilaMovimiento';

const COLUMNAS = 6;

interface Props {
  movimientos: MovimientoInventario[];
  cargando: boolean;
}

const TablaMovimientos = ({ movimientos, cargando }: Props) => (
  <div className="table-responsive">
    <table className="table table-bordered table-hover align-middle mb-0">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Producto</th>
          <th>Tipo</th>
          <th className="text-end">Cantidad</th>
          <th>Motivo</th>
          <th>Usuario</th>
        </tr>
      </thead>
      <tbody>
        {cargando ? (
          <tr>
            <td colSpan={COLUMNAS} className="text-center py-4">
              <span className="spinner-border spinner-border-sm me-2" />
              Cargando movimientos...
            </td>
          </tr>
        ) : movimientos.length === 0 ? (
          <tr>
            <td colSpan={COLUMNAS} className="text-center text-body-secondary py-4">
              No hay movimientos con los filtros aplicados.
            </td>
          </tr>
        ) : (
          movimientos.map((movimiento) => (
            <FilaMovimiento key={movimiento.idMovimiento} movimiento={movimiento} />
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default TablaMovimientos;
