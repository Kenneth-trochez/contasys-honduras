import { NO_DISPONIBLE } from '../../utils/dashboard';

interface Props {
  titulo: string;
  valor: number | string;
  detalle: string;
  /** Texto que reemplaza al detalle cuando el módulo no respondió. */
  detalleSinDatos?: string;
  icono: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
  cargando: boolean;
  /** true si el módulo de origen falló: se muestra "No disponible" en vez de un 0 engañoso. */
  sinDatos: boolean;
}

/** Tarjeta de indicador (KPI) de la fila superior del Dashboard. */
const TarjetaIndicador = ({ titulo, valor, detalle, detalleSinDatos, icono, color, cargando, sinDatos }: Props) => {
  const noDisponible = !cargando && sinDatos;
  return (
    <div className={`dashboard-kpi kpi-${color}`}>
      <div>
        <span>{titulo}</span>
        <strong className={noDisponible ? 'kpi-nd' : undefined}>{cargando ? '—' : sinDatos ? NO_DISPONIBLE : valor}</strong>
        <small>{sinDatos && detalleSinDatos ? detalleSinDatos : detalle}</small>
      </div>
      <i className={`bi ${icono}`} aria-hidden="true" />
    </div>
  );
};

export default TarjetaIndicador;
