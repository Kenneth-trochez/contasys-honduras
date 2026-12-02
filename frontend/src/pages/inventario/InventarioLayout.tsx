import { NavLink, Outlet } from 'react-router-dom';

import EncabezadoPagina from '../../components/EncabezadoPagina';
import { useAuth } from '../../context/AuthContext';
import { puedeRegistrarMovimientos } from '../../utils/sesion';

const claseTab = ({ isActive }: { isActive: boolean }) => `nav-link ${isActive ? 'active' : ''}`;

const InventarioLayout = () => {
  const { usuario } = useAuth();
  const puedeRegistrar = puedeRegistrarMovimientos(usuario);

  return (
    <>
      <EncabezadoPagina titulo="Inventario" descripcion="Movimientos de stock: entradas, salidas y ajustes." />

      <div className="app-content pt-3">
        <div className="container-fluid">
          <ul className="nav nav-tabs mb-3">
            <li className="nav-item">
              <NavLink to="/inventario" end className={claseTab}>
                <i className="bi bi-clock-history me-1" />
                Historial
              </NavLink>
            </li>
            {puedeRegistrar && (
              <>
                <li className="nav-item">
                  <NavLink to="/inventario/entrada" className={claseTab}>
                    <i className="bi bi-box-arrow-in-down me-1" />
                    Entrada
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/inventario/salida" className={claseTab}>
                    <i className="bi bi-box-arrow-up me-1" />
                    Salida
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/inventario/ajuste" className={claseTab}>
                    <i className="bi bi-sliders me-1" />
                    Ajuste
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          <Outlet />
        </div>
      </div>
    </>
  );
};

export default InventarioLayout;
