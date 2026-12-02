import { useState } from 'react';
import type { Asiento, EstadoAsiento } from '../../api/asientos';
import type { Cuenta } from '../../api/cuentas';
import {
  aNumero,
  claseEstado,
  etiquetaCuenta,
  formatearMonto,
  totalDebe,
  totalHaber,
} from './asientosUtil';

interface AsientoDetalleProps {
  asiento: Asiento;
  cuentas: Cuenta[];
  puedeGestionar: boolean;
  ocupado: boolean;
  onVolver: () => void;
  onEditar: () => void;
  onCambiarEstado: (estado: EstadoAsiento) => void;
}

const VERBO: Record<EstadoAsiento, string> = {
  Publicado: 'publicar',
  Borrador: 'pasar a borrador',
  Anulado: 'anular',
};

const AsientoDetalle = ({
  asiento,
  cuentas,
  puedeGestionar,
  ocupado,
  onVolver,
  onEditar,
  onCambiarEstado,
}: AsientoDetalleProps) => {
  const [pendiente, setPendiente] = useState<EstadoAsiento | null>(null);

  const esBorrador = asiento.estado === 'Borrador';
  const esPublicado = asiento.estado === 'Publicado';
  const esAnulado = asiento.estado === 'Anulado';

  const confirmar = () => {
    if (pendiente !== null) onCambiarEstado(pendiente);
    setPendiente(null);
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h3 className="card-title mb-0">Asiento {asiento.numeroAsiento}</h3>
        <span className={`badge ${claseEstado(asiento.estado)}`}>{asiento.estado}</span>
      </div>

      <div className="card-body">
        <div className="row mb-4">
          <div className="col-md-3">
            <strong>Fecha</strong>
            <div>{asiento.fechaAsiento.slice(0, 10)}</div>
          </div>
          <div className="col-md-9">
            <strong>Concepto</strong>
            <div>{asiento.concepto}</div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered align-middle mb-0">
            <thead>
              <tr>
                <th>Cuenta</th>
                <th className="text-end">Debe</th>
                <th className="text-end">Haber</th>
              </tr>
            </thead>
            <tbody>
              {asiento.detalles.map((detalle) => (
                <tr key={detalle.idDetalleAsiento}>
                  <td>{etiquetaCuenta(cuentas, detalle.idCuenta)}</td>
                  <td className="text-end">
                    {aNumero(detalle.debe) > 0 ? formatearMonto(aNumero(detalle.debe)) : ''}
                  </td>
                  <td className="text-end">
                    {aNumero(detalle.haber) > 0 ? formatearMonto(aNumero(detalle.haber)) : ''}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>Totales</th>
                <th className="text-end">{formatearMonto(totalDebe(asiento))}</th>
                <th className="text-end">{formatearMonto(totalHaber(asiento))}</th>
              </tr>
            </tfoot>
          </table>
        </div>

        {pendiente !== null && (
          <div className="alert alert-warning mt-3 mb-0">
            <div className="mb-2">
              <i className="bi bi-exclamation-triangle me-2" />
              ¿Confirma que desea {VERBO[pendiente]} el asiento {asiento.numeroAsiento}?
            </div>
            <button type="button" className="btn btn-warning btn-sm me-2" onClick={confirmar} disabled={ocupado}>
              Sí, confirmar
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setPendiente(null)}>
              No, cancelar
            </button>
          </div>
        )}
      </div>

      <div className="card-footer d-flex justify-content-between">
        <button type="button" className="btn btn-outline-secondary" onClick={onVolver}>
          <i className="bi bi-arrow-left me-1" />
          Volver al listado
        </button>

        {puedeGestionar && (
          <div className="d-flex gap-2">
            {esBorrador && (
              <button type="button" className="btn btn-outline-primary" onClick={onEditar} disabled={ocupado}>
                <i className="bi bi-pencil me-1" />
                Editar
              </button>
            )}
            {esBorrador && (
              <button type="button" className="btn btn-success" onClick={() => setPendiente('Publicado')} disabled={ocupado}>
                <i className="bi bi-check-circle me-1" />
                Publicar
              </button>
            )}
            {esPublicado && (
              <button type="button" className="btn btn-outline-secondary" onClick={() => setPendiente('Borrador')} disabled={ocupado}>
                <i className="bi bi-arrow-counterclockwise me-1" />
                Volver a borrador
              </button>
            )}
            {!esAnulado && (
              <button type="button" className="btn btn-outline-danger" onClick={() => setPendiente('Anulado')} disabled={ocupado}>
                <i className="bi bi-x-circle me-1" />
                Anular
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AsientoDetalle;