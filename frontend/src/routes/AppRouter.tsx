import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import DashboardPage from '../pages/dashboard/DashboardPage';
import HistorialMovimientosPage from '../pages/inventario/HistorialMovimientosPage';
import InventarioLayout from '../pages/inventario/InventarioLayout';
import MovimientoFormPage from '../pages/inventario/MovimientoFormPage';
import ProductoFormPage from '../pages/productos/ProductoFormPage';
import ProductosPage from '../pages/productos/ProductosPage';
import PerfilPage from '../pages/perfil/PerfilPage';
import UsuariosPage from '../pages/usuarios/UsuariosPage';
import AsientosPage from '../pages/asientos/AsientosPage'; // NUEVO (Asientos)
import CuentasPage from '../pages/cuentas/CuentasPage'; // NUEVO (Cuentas)
import FacturasPage from '../pages/facturas/FacturasPage';
import { LoginPage } from '../pages/auth/Login';
import { RecuperarContrasenaPage } from '../pages/auth/RecuperarContrasena';
import { ListadoTerceros, } from '../pages/terceros/TerceroListado';
import { FormularioTercero } from '../pages/terceros/TerceroForm';
import ReportesPage from '../pages/reportes/ReportesPage';

function RutaProtegida() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="loading">Comprobando sesión...</div>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/recuperar-contrasena" element={<RecuperarContrasenaPage />} />
      <Route element={<RutaProtegida />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="perfil" element={<PerfilPage />} />
          <Route path="usuarios" element={<UsuariosPage />} />
          <Route path="asientos" element={<AsientosPage />} /> {/* NUEVO (Asientos) */}
          <Route path="cuentas" element={<CuentasPage />} /> {/* NUEVO (Cuentas) */}
          <Route path="facturas" element={<FacturasPage />} />
          <Route path="terceros" element={<ListadoTerceros />} />
          <Route path="terceros/nuevo" element={<FormularioTercero />} />
          <Route path="terceros/:id/editar" element={<FormularioTercero />} />
          <Route path="reportes" element={<ReportesPage />} />

          <Route path="productos" element={<ProductosPage />} />
          <Route path="productos/nuevo" element={<ProductoFormPage />} />
          <Route path="productos/:id/editar" element={<ProductoFormPage />} />

          <Route path="inventario" element={<InventarioLayout />}>
            <Route index element={<HistorialMovimientosPage />} />
            {/* La key hace que cada tipo empiece con el formulario limpio al cambiar de pestaña. */}
            <Route path="entrada" element={<MovimientoFormPage key="Entrada" tipo="Entrada" />} />
            <Route path="salida" element={<MovimientoFormPage key="Salida" tipo="Salida" />} />
            <Route path="ajuste" element={<MovimientoFormPage key="Ajuste" tipo="Ajuste" />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;