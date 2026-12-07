import type { MesFacturacion } from '../../types/dashboard';
import { formatoMoneda } from '../../utils/dashboard';
import TarjetaDashboard from './TarjetaDashboard';

/** Barras con lo facturado en los últimos 6 meses (sin facturas anuladas). */
const GraficoFacturacion = ({ meses }: { meses: MesFacturacion[] }) => {
  const maximo = Math.max(1, ...meses.map((m) => m.total));
  return (
    <TarjetaDashboard
      className="h-100"
      titulo="Facturación de los últimos 6 meses"
      subtitulo="Suma de facturas emitidas y pagadas; excluye anuladas"
    >
      <div className="dashboard-chart">
        {meses.map((mes) => (
          <div className="dashboard-bar-column" key={mes.key} title={`${mes.label}: ${formatoMoneda(mes.total)} (${mes.cantidad} facturas)`}>
            <strong>{mes.total > 0 ? formatoMoneda(mes.total) : '—'}</strong>
            <div className="dashboard-bar-track">
              <div className="dashboard-bar" style={{ height: `${Math.max(mes.total > 0 ? 5 : 0, (mes.total / maximo) * 100)}%` }} />
            </div>
            <span>{mes.label}</span>
          </div>
        ))}
      </div>
    </TarjetaDashboard>
  );
};

export default GraficoFacturacion;
