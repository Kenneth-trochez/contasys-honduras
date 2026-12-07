import { Link } from 'react-router-dom';

/** Ruta inexistente dentro del sistema: se explica y se ofrece volver, en vez de redirigir sin aviso. */
const NoEncontradaPage = () => (
  <div className="app-content pt-5">
    <div className="container-fluid text-center">
      <i className="bi bi-signpost-split display-4 text-body-secondary" aria-hidden="true" />
      <h3 className="mt-3">Página no encontrada</h3>
      <p className="text-body-secondary">La dirección que escribiste no existe en ContaSys Honduras.</p>
      <Link to="/dashboard" className="btn btn-primary">
        <i className="bi bi-house me-1" aria-hidden="true" />
        Ir al Dashboard
      </Link>
    </div>
  </div>
);

export default NoEncontradaPage;
