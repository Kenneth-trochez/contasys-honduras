import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const nombre = usuario?.nombre_completo || 'Usuario';
  const rol = usuario?.rol?.nombre_rol || 'Sin rol';

  const cerrarSesion = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="app-header navbar navbar-expand bg-body">
      <div className="container-fluid">
        <ul className="navbar-nav">
          <li className="nav-item">
            <button className="nav-link" data-lte-toggle="sidebar" type="button" aria-label="Contraer o expandir menú lateral">
              <i className="bi bi-list" aria-hidden="true" />
            </button>
          </li>
          <li className="nav-item d-none d-md-block">
            <span className="nav-link fw-semibold">Sistema Contable</span>
          </li>
        </ul>
        <ul className="navbar-nav ms-auto">
          <li className="nav-item dropdown">
            <button className="nav-link dropdown-toggle d-flex align-items-center" data-bs-toggle="dropdown" type="button" aria-expanded="false">
              <i className="bi bi-person-circle me-2" aria-hidden="true" />
              <span>{nombre}</span>
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li><h6 className="dropdown-header text-body-secondary">{rol}</h6></li>
              <li><Link className="dropdown-item" to="/perfil"><i className="bi bi-person me-2" />Mi perfil</Link></li>
              <li><hr className="dropdown-divider" /></li>
              <li><button className="dropdown-item text-danger-emphasis" type="button" onClick={cerrarSesion}><i className="bi bi-box-arrow-right me-2" />Cerrar sesión</button></li>
            </ul>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
