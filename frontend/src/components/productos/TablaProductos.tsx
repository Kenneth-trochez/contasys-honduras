import type { Producto } from '../../types/productos';
import FilaProducto from './FilaProducto';

interface Props {
  productos: Producto[];
  cargando: boolean;
  puedeGestionar: boolean;
  onCambiarEstado: (producto: Producto) => void;
}

const TablaProductos = ({ productos, cargando, puedeGestionar, onCambiarEstado }: Props) => {
  const columnas = puedeGestionar ? 9 : 8;

  return (
    <div className="table-responsive">
      <table className="table table-bordered table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>Imagen</th>
            <th>Código</th>
            <th>Nombre</th>
            <th className="text-end">Precio compra</th>
            <th className="text-end">Precio venta</th>
            <th className="text-end">Stock</th>
            <th className="text-end">Stock mín.</th>
            <th>Estado</th>
            {puedeGestionar && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {cargando ? (
            <tr>
              <td colSpan={columnas} className="text-center py-4">
                <span className="spinner-border spinner-border-sm me-2" />
                Cargando productos...
              </td>
            </tr>
          ) : productos.length === 0 ? (
            <tr>
              <td colSpan={columnas} className="text-center text-body-secondary py-4">
                No hay productos con los filtros aplicados.
              </td>
            </tr>
          ) : (
            productos.map((producto) => (
              <FilaProducto
                key={producto.idProducto}
                producto={producto}
                puedeGestionar={puedeGestionar}
                onCambiarEstado={onCambiarEstado}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TablaProductos;
