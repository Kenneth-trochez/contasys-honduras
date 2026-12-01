import type { ProductoInventario, TipoMovimiento } from '../../types/inventario';
import { TIPOS_MOVIMIENTO } from '../../utils/inventario';
import SelectProducto from './SelectProducto';

interface Props {
  productos: ProductoInventario[];
  cargandoProductos: boolean;
  idProducto: string;
  tipo: TipoMovimiento | '';
  onCambiarProducto: (idProducto: string) => void;
  onCambiarTipo: (tipo: TipoMovimiento | '') => void;
}

const FiltrosMovimientos = ({
  productos,
  cargandoProductos,
  idProducto,
  tipo,
  onCambiarProducto,
  onCambiarTipo,
}: Props) => (
  <div className="row g-2 mb-3">
    <div className="col-sm-7 col-md-5">
      <SelectProducto
        productos={productos}
        cargando={cargandoProductos}
        valor={idProducto}
        onChange={onCambiarProducto}
        textoVacio="Todos los productos"
        etiqueta="Filtrar por producto"
      />
    </div>
    <div className="col-sm-5 col-md-3">
      <select
        className="form-select"
        value={tipo}
        // Las opciones solo contienen tipos válidos o vacío.
        onChange={(e) => onCambiarTipo(e.target.value as TipoMovimiento | '')}
        aria-label="Filtrar por tipo"
      >
        <option value="">Todos los tipos</option>
        {TIPOS_MOVIMIENTO.map((opcion) => (
          <option key={opcion} value={opcion}>
            {opcion}
          </option>
        ))}
      </select>
    </div>
  </div>
);

export default FiltrosMovimientos;
