import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import DashboardPage from '../pages/dashboard/DashboardPage';
import AjusteInventarioPage from '../pages/inventario/AjusteInventarioPage';
import PerfilPage from '../pages/perfil/PerfilPage';
import UsuariosPage from '../pages/usuarios/UsuariosPage';
import { LoginPage } from '../pages/Login';
import { RecuperarContrasenaPage } from '../pages/RecuperarContrasena';
import { ListadoTerceros, } from '../pages/TerceroListado';
import { FormularioTercero } from '../pages/TerceroForm';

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
          <Route path="terceros" element={<ListadoTerceros />} />
          <Route path="terceros/nuevo" element={<FormularioTercero />} />
          <Route path="terceros/:id/editar" element={<FormularioTercero />} />

          <Route path="inventario" element={<Navigate to="/inventario/ajuste" replace />} />
          <Route path="inventario/ajuste" element={<AjusteInventarioPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
