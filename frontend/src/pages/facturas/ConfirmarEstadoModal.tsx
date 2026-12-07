import { useState } from 'react';
import type { Factura } from './facturas.types';

interface Props {
  factura: Factura;
  onCerrar: () => void;
  onConfirmar: () => Promise<void> | void;
  // Aliases opcionales por si otro compañero lo llama con otro nombre - no rompen nada
  onConfirm?: () => Promise<void> | void;
  onAceptar?: () => Promise<void> | void;
}

const ConfirmarEstadoModal = ({ factura, onCerrar, onConfirmar, onConfirm, onAceptar }: Props) => {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const esAnular = factura.estado !== 'Anulada';

  const confirmar = async () => {
    setError('');
    setCargando(true);
    try {
      const accion = onConfirmar ?? onConfirm ?? onAceptar;
      await accion?.();
    } catch (err: any) {
      setError(err?.message || 'No se pudo cambiar el estado.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="modal d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{esAnular ? 'Anular factura' : 'Reactivar factura'}</h5>
            <button type="button" className="btn-close" onClick={onCerrar} />
          </div>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <p className="mb-0">
              ¿Seguro que querés {esAnular ? 'anular' : 'reactivar'} la factura <strong>{factura.numero_factura}</strong>?
            </p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onCerrar}>Cancelar</button>
            <button type="button" className={`btn ${esAnular ? 'btn-danger' : 'btn-success'}`} onClick={confirmar} disabled={cargando}>
              {cargando ? 'Procesando...' : esAnular ? 'Anular' : 'Reactivar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmarEstadoModal;