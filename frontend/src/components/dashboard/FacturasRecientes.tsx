import type { FacturaReciente } from '../../types/dashboard';
import { aNumero, formatoFecha, formatoMoneda } from '../../utils/dashboard';
import BadgeEstadoFactura from '../BadgeEstadoFactura';
import TarjetaDashboard from './TarjetaDashboard';

interface Props {
  facturas: FacturaReciente[];
  cargando: boolean;
  sinDatos: boolean;
}

/** Las 5 facturas más recientes con el nombre del cliente. */
const FacturasRecientes = ({ facturas, cargando, sinDatos }: Props) => (
  <TarjetaDashboard titulo="Facturas recientes" sinRelleno>
    {facturas.length === 0 ? (
      <p className="text-body-secondary text-center py-4 mb-0">
        {cargando ? 'Consultando facturas...' : sinDatos ? 'Facturación no disponible en este momento.' : 'Todavía no hay facturas registradas.'}
      </p>
    ) : (
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 dashboard-table">
          <thead>
            <tr><th>Número</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th className="text-end">Total</th></tr>
          </thead>
          <tbody>
            {facturas.map((factura) => (
              <tr key={factura.id_factura}>
                <td>{factura.numero_factura}</td>
                <td>{factura.cliente}</td>
                <td className="text-nowrap">{formatoFecha(factura.fecha_emision)}</td>
                <td><BadgeEstadoFactura estado={factura.estado} /></td>
                <td className="text-end fw-semibold">{formatoMoneda(aNumero(factura.total))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </TarjetaDashboard>
);

export default FacturasRecientes;
