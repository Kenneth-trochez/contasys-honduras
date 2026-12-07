import { Link } from 'react-router-dom';

import type { Producto } from '../../types/productos';
import { formatearMoneda, urlImagen } from '../../utils/productos';
import BadgeEstado from './BadgeEstado';
import ImagenProducto from './ImagenProducto';

interface Props {
  producto: Producto;
  puedeGestionar: boolean;
  onCambiarEstado: (producto: Producto) => void;
}

const FilaProducto = ({ producto, puedeGestionar, onCambiarEstado }: Props) => {
  const stockBajo = Number(producto.stockActual) <= Number(producto.stockMinimo);
  const activo = producto.estado === 'Activo';

  return (
    <tr>
      <td>
        <ImagenProducto url={urlImagen(producto.imagen)} alt={producto.nombreProducto} tamano={48} />
      </td>
      <td>{producto.codigoProducto}</td>
      <td>{producto.nombreProducto}</td>
      <td className="text-end">{formatearMoneda(producto.precioCompra)}</td>
      <td className="text-end">{formatearMoneda(producto.precioVenta)}</td>
      <td
        className={`text-end ${stockBajo ? 'text-danger-emphasis fw-bold' : ''}`}
        title={stockBajo ? 'Stock en o por debajo del mínimo' : undefined}
      >
        {producto.stockActual}
      </td>
      <td className="text-end">{producto.stockMinimo}</td>
      <td>
        <BadgeEstado estado={producto.estado} />
      </td>
      {puedeGestionar && (
        <td className="text-nowrap">
          <Link to={`/productos/${producto.idProducto}/editar`} className="btn btn-sm btn-outline-primary me-1">
            <i className="bi bi-pencil me-1" />
            Editar
          </Link>
          <button
            type="button"
            className={`btn btn-sm ${activo ? 'btn-outline-danger' : 'btn-outline-success'}`}
            onClick={() => onCambiarEstado(producto)}
          >
            {activo ? 'Desactivar' : 'Activar'}
          </button>
        </td>
      )}
    </tr>
  );
};

export default FilaProducto;
