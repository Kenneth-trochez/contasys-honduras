import type { Producto } from '../../types/productos';
import { aNumero } from '../../utils/dashboard';
import TarjetaDashboard from './TarjetaDashboard';

interface Props {
  productos: Producto[];
  cargando: boolean;
  sinDatos: boolean;
}

/** Hasta 5 productos activos cuyo stock actual es menor o igual al mínimo. */
const ProductosStockBajo = ({ productos, cargando, sinDatos }: Props) => (
  <TarjetaDashboard className="h-100" titulo="Productos que requieren atención" sinRelleno>
    {productos.length === 0 ? (
      <p className="text-body-secondary text-center py-4 mb-0">
        {cargando ? 'Consultando inventario...' : sinDatos ? 'Productos no disponibles en este momento.' : 'No hay productos con stock bajo.'}
      </p>
    ) : (
      <div className="table-responsive">
        <table className="table table-sm align-middle mb-0 dashboard-table">
          <thead>
            <tr><th>Producto</th><th className="text-end">Stock</th><th className="text-end">Mínimo</th></tr>
          </thead>
          <tbody>
            {productos.slice(0, 5).map((producto) => (
              <tr key={producto.idProducto}>
                <td>
                  <strong>{producto.nombreProducto}</strong>
                  <small className="d-block text-body-secondary">{producto.codigoProducto}</small>
                </td>
                <td className="text-end">{aNumero(producto.stockActual).toLocaleString('es-HN')}</td>
                <td className="text-end">{aNumero(producto.stockMinimo).toLocaleString('es-HN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </TarjetaDashboard>
);

export default ProductosStockBajo;
