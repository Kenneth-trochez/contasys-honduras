import { useState } from 'react';
import type { Factura } from '../../types/facturas';

interface Props {
  factura: Factura;
  onCerrar: () => void;
  onConfirmar: () => Promise<void>;
}

const ConfirmarEstadoModal = ({ factura, onCerrar, onConfirmar }: Props) => {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const esAnular = factura.estado !== 'Anulada';

  const confirmar = async () => {
    if (cargando) return;
    setError('');
    setCargando(true);
    try {
      await onConfirmar();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar el estado de la factura.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="modal d-block facturas-modal" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="factura-estado-titulo">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="factura-estado-titulo">{esAnular ? 'Anular factura' : 'Reactivar factura'}</h5>
            <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCerrar} disabled={cargando} />
          </div>
          <div className="modal-body">
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <p className="mb-2">
              ¿Seguro que deseas {esAnular ? 'anular' : 'reactivar'} la factura <strong>{factura.numero_factura}</strong>?
            </p>
            <p className="text-body-secondary small mb-0">
              {esAnular
                ? 'Los productos de la factura vuelven al inventario.'
                : 'Los productos de la factura se vuelven a descontar del inventario.'}
            </p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onCerrar} disabled={cargando}>Cancelar</button>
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
