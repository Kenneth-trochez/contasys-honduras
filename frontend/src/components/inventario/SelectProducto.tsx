import type { ProductoInventario } from '../../types/inventario';

interface Props {
  id: string;
  productos: ProductoInventario[];
  valor: string;
  onChange: (valor: string) => void;
  cargando?: boolean;
  invalido?: boolean;
}

const SelectProducto = ({ id, productos, valor, onChange, cargando = false, invalido = false }: Props) => (
  <select
    id={id}
    className={`form-select ${invalido ? 'is-invalid' : ''}`}
    value={valor}
    onChange={(e) => onChange(e.target.value)}
    disabled={cargando}
    aria-invalid={invalido}
  >
    <option value="">{cargando ? 'Cargando productos...' : 'Selecciona un producto...'}</option>
    {productos.map((producto) => (
      <option key={producto.idProducto} value={producto.idProducto}>
        {producto.codigoProducto} - {producto.nombreProducto}
      </option>
    ))}
  </select>
);

export default SelectProducto;
