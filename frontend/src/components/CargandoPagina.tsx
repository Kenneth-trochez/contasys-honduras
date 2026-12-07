/** Indicador que se muestra mientras se descarga el código de una pantalla o se comprueba la sesión. */
const CargandoPagina = ({ texto = 'Cargando...' }: { texto?: string }) => (
  <div className="d-flex justify-content-center align-items-center gap-2 py-5 text-body-secondary" role="status">
    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
    {texto}
  </div>
);

export default CargandoPagina;
