import type { MovimientoInventario } from '../../types/inventario';
import { formatearFecha } from '../../utils/inventario';
import BadgeTipoMovimiento from './BadgeTipoMovimiento';

const FilaMovimiento = ({ movimiento }: { movimiento: MovimientoInventario }) => {
  const { producto } = movimiento;

  return (
    <tr>
      <td>{formatearFecha(movimiento.fechaMovimiento)}</td>
      <td>
        {producto
          ? `${producto.codigoProducto} - ${producto.nombreProducto}`
          : `Producto #${movimiento.idProducto}`}
      </td>
      <td>
        <BadgeTipoMovimiento tipo={movimiento.tipoMovimiento} />
      </td>
      <td className="text-end">{movimiento.cantidad}</td>
      <td>{movimiento.motivo || '—'}</td>
      <td>#{movimiento.idUsuario}</td>
    </tr>
  );
};

export default FilaMovimiento;
