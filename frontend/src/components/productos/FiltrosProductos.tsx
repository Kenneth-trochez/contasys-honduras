import type { EstadoProducto } from '../../types/productos';

interface Props {
  busqueda: string;
  estado: EstadoProducto | '';
  onCambiarBusqueda: (texto: string) => void;
  onCambiarEstado: (estado: EstadoProducto | '') => void;
}

const FiltrosProductos = ({ busqueda, estado, onCambiarBusqueda, onCambiarEstado }: Props) => (
  <div className="row g-2 mb-3">
    <div className="col-sm-8 col-md-6">
      <input
        type="search"
        className="form-control"
        placeholder="Buscar por código o nombre..."
        value={busqueda}
        onChange={(e) => onCambiarBusqueda(e.target.value)}
        aria-label="Buscar productos"
      />
    </div>
    <div className="col-sm-4 col-md-3">
      <select
        className="form-select"
        value={estado}
        // Las opciones solo contienen estados válidos o vacío.
        onChange={(e) => onCambiarEstado(e.target.value as EstadoProducto | '')}
        aria-label="Filtrar por estado"
      >
        <option value="">Todos los estados</option>
        <option value="Activo">Activo</option>
        <option value="Inactivo">Inactivo</option>
      </select>
    </div>
  </div>
);

export default FiltrosProductos;
