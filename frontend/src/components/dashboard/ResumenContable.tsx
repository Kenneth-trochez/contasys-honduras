import TarjetaDashboard from './TarjetaDashboard';

export interface DatoContable {
  etiqueta: string;
  valor: number;
  sinDatos: boolean;
}

/** Cuadrícula con cuentas, asientos y usuarios activos. "N/D" si el módulo no respondió. */
const ResumenContable = ({ datos, cargando }: { datos: DatoContable[]; cargando: boolean }) => (
  <TarjetaDashboard className="h-100" titulo="Resumen contable">
    <div className="dashboard-account-grid">
      {datos.map((dato) => (
        <div key={dato.etiqueta}>
          <span>{dato.etiqueta}</span>
          <strong>{dato.sinDatos ? 'N/D' : cargando ? '—' : dato.valor}</strong>
        </div>
      ))}
    </div>
  </TarjetaDashboard>
);

export default ResumenContable;
