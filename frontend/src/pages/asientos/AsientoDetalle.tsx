import { useState } from 'react';
import { claseEstado, formatearMonto, totalDebe, totalHaber } from './asientosUtil';
import type { Asiento, EstadoAsiento } from './asientosUtil';

interface AsientoDetalleProps {
  asiento: Asiento;
  onVolver: () => void;
  onEditar: () => void;
  onCambiarEstado: (estado: EstadoAsiento) => void;
}

const AsientoDetalle = ({ asiento, onVolver, onEditar, onCambiarEstado }: AsientoDetalleProps) => {
  const [pendiente, setPendiente] = useState<EstadoAsiento | null>(null);

  const puedeEditar = asiento.estado === 'Borrador';
  const puedePublicar = asiento.estado === 'Borrador';
  const puedeAnular = asiento.estado !== 'Anulado';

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
            <div>{asiento.fechaAsiento}</div>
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
                  <td>
                    {detalle.codigoCuenta} - {detalle.nombreCuenta}
                  </td>
                  <td className="text-end">{detalle.debe > 0 ? formatearMonto(detalle.debe) : ''}</td>
                  <td className="text-end">{detalle.haber > 0 ? formatearMonto(detalle.haber) : ''}</td>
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
              ¿Confirma que desea {pendiente === 'Publicado' ? 'publicar' : 'anular'} el asiento{' '}
              {asiento.numeroAsiento}?
            </div>
            <button type="button" className="btn btn-warning btn-sm me-2" onClick={confirmar}>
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

        <div className="d-flex gap-2">
          {puedeEditar && (
            <button type="button" className="btn btn-outline-primary" onClick={onEditar}>
              <i className="bi bi-pencil me-1" />
              Editar
            </button>
          )}
          {puedePublicar && (
            <button type="button" className="btn btn-success" onClick={() => setPendiente('Publicado')}>
              <i className="bi bi-check-circle me-1" />
              Publicar
            </button>
          )}
          {puedeAnular && (
            <button type="button" className="btn btn-outline-danger" onClick={() => setPendiente('Anulado')}>
              <i className="bi bi-x-circle me-1" />
              Anular
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AsientoDetalle;