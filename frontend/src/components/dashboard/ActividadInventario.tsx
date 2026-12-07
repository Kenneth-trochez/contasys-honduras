import { NO_DISPONIBLE } from '../../utils/dashboard';
import TarjetaDashboard from './TarjetaDashboard';

interface Props {
  entradas: number;
  salidas: number;
  ajustes: number;
  cargando: boolean;
  sinDatos: boolean;
}

const porcentaje = (parte: number, total: number) => `${total ? (parte / total) * 100 : 0}%`;

/** Total de movimientos de inventario y su reparto entre entradas, salidas y ajustes. */
const ActividadInventario = ({ entradas, salidas, ajustes, cargando, sinDatos }: Props) => {
  const total = entradas + salidas + ajustes;
  return (
    <TarjetaDashboard className="h-100" titulo="Actividad del inventario" subtitulo="Movimientos registrados">
      <div className={`dashboard-movement-total ${!cargando && sinDatos ? 'kpi-nd' : ''}`}>
        {cargando ? '—' : sinDatos ? NO_DISPONIBLE : total}
        <span> movimientos</span>
      </div>
      <div className="dashboard-progress">
        <span className="movement-entry" style={{ width: porcentaje(entradas, total) }} />
        <span className="movement-exit" style={{ width: porcentaje(salidas, total) }} />
        <span className="movement-adjust" style={{ width: porcentaje(ajustes, total) }} />
      </div>
      <div className="dashboard-legend">
        <span><i className="legend-entry" />Entradas <b>{entradas}</b></span>
        <span><i className="legend-exit" />Salidas <b>{salidas}</b></span>
        <span><i className="legend-adjust" />Ajustes <b>{ajustes}</b></span>
      </div>
    </TarjetaDashboard>
  );
};

export default ActividadInventario;
