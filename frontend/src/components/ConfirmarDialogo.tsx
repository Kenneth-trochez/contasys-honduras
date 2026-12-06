import { useEffect, type ReactNode } from 'react';

interface Props {
  abierto: boolean;
  titulo: string;
  children: ReactNode;
  textoConfirmar: string;
  variante?: 'primary' | 'danger';
  procesando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

// Diálogo de confirmación con las clases de modal de Bootstrap.
const ConfirmarDialogo = ({
  abierto,
  titulo,
  children,
  textoConfirmar,
  variante = 'primary',
  procesando = false,
  onConfirmar,
  onCancelar,
}: Props) => {
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !procesando) onCancelar();
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [abierto, procesando, onCancelar]);

  if (!abierto) return null;

  return (
    <>
      <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="confirmar-titulo">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="confirmar-titulo">
                {titulo}
              </h5>
            </div>
            <div className="modal-body">{children}</div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancelar} disabled={procesando}>
                Cancelar
              </button>
              <button type="button" className={`btn btn-${variante}`} onClick={onConfirmar} disabled={procesando}>
                {procesando && <span className="spinner-border spinner-border-sm me-2" />}
                {textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
};

export default ConfirmarDialogo;
