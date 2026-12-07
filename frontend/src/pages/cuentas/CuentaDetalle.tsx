import { useState } from 'react';
import type { CuentaDetalle as CuentaDetalleTipo, EstadoCuenta } from '../../api/cuentas';
import { claseEstadoCuenta } from './cuentasUtil';

interface Props {
  cuenta: CuentaDetalleTipo;
  puedeGestionar: boolean; // solo administrador y contador
  enviando: boolean;
  onEditar: () => void;
  onCambiarEstado: (estado: EstadoCuenta) => void;
  onVolver: () => void;
}

const CuentaDetalle = ({ cuenta, puedeGestionar, enviando, onEditar, onCambiarEstado, onVolver }: Props) => {
  const [confirmando, setConfirmando] = useState(false);

  const nuevoEstado: EstadoCuenta = cuenta.estado === 'Activo' ? 'Inactivo' : 'Activo';
  const accion = nuevoEstado === 'Inactivo' ? 'Desactivar' : 'Activar';

  const confirmar = () => {
    setConfirmando(false);
    onCambiarEstado(nuevoEstado);
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h3 className="card-title mb-0">
          {cuenta.codigo} - {cuenta.nombre}
        </h3>
        <span className={`badge ${claseEstadoCuenta(cuenta.estado)}`}>{cuenta.estado}</span>
      </div>

      <div className="card-body">
        <dl className="row mb-0">
          <dt className="col-sm-4">Código</dt>
          <dd className="col-sm-8">{cuenta.codigo}</dd>

          <dt className="col-sm-4">Nombre</dt>
          <dd className="col-sm-8">{cuenta.nombre}</dd>

          <dt className="col-sm-4">Tipo de cuenta</dt>
          <dd className="col-sm-8">{cuenta.tipoCuenta}</dd>

          <dt className="col-sm-4">Naturaleza</dt>
          <dd className="col-sm-8">{cuenta.naturaleza}</dd>

          <dt className="col-sm-4">Nivel</dt>
          <dd className="col-sm-8">{cuenta.nivel}</dd>

          <dt className="col-sm-4">Cuenta padre</dt>
          <dd className="col-sm-8">
            {cuenta.padre ? `${cuenta.padre.codigo} - ${cuenta.padre.nombre}` : 'Ninguna (cuenta de nivel 1)'}
          </dd>

          <dt className="col-sm-4">Acepta movimientos</dt>
          <dd className="col-sm-8">{cuenta.aceptaMovimientos ? 'Sí' : 'No'}</dd>
        </dl>

        {confirmando && (
          <div className="alert alert-warning mt-3 mb-0" role="alert">
            <p className="mb-2">
              {nuevoEstado === 'Inactivo'
                ? `¿Desactivar la cuenta ${cuenta.codigo}? Una cuenta inactiva no se podrá usar en nuevos asientos.`
                : `¿Activar la cuenta ${cuenta.codigo}?`}
            </p>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-sm btn-warning" onClick={confirmar} disabled={enviando}>
                Sí, {accion.toLowerCase()}
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmando(false)}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card-footer d-flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline-secondary" onClick={onVolver}>
          Volver al catálogo
        </button>
        {puedeGestionar && (
          <>
            <button type="button" className="btn btn-primary" onClick={onEditar} disabled={enviando}>
              Editar
            </button>
            <button
              type="button"
              className={nuevoEstado === 'Inactivo' ? 'btn btn-outline-danger' : 'btn btn-outline-success'}
              onClick={() => setConfirmando(true)}
              disabled={enviando || confirmando}
            >
              {accion}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CuentaDetalle;