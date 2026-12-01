import type { ProductoInventario } from '../../types/inventario';

interface Props {
  productos: ProductoInventario[];
  valor: string;
  onChange: (valor: string) => void;
  textoVacio: string;
  etiqueta: string;
  id?: string;
  cargando?: boolean;
  invalido?: boolean;
}

const SelectProducto = ({
  productos,
  valor,
  onChange,
  textoVacio,
  etiqueta,
  id,
  cargando = false,
  invalido = false,
}: Props) => (
  <select
    id={id}
    className={`form-select ${invalido ? 'is-invalid' : ''}`}
    value={valor}
    onChange={(e) => onChange(e.target.value)}
    disabled={cargando}
    aria-label={etiqueta}
    aria-invalid={invalido}
  >
    <option value="">{cargando ? 'Cargando productos...' : textoVacio}</option>
    {productos.map((producto) => (
      <option key={producto.idProducto} value={producto.idProducto}>
        {producto.codigoProducto} - {producto.nombreProducto}
      </option>
    ))}
  </select>
);

export default SelectProducto;
