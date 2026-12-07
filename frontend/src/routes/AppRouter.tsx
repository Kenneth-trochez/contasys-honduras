import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import CargandoPagina from '../components/CargandoPagina';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';

// Cada pantalla se descarga solo cuando se visita (code splitting con React.lazy):
// la carga inicial es más liviana y Vite genera un archivo por módulo.
const LoginPage = lazy(() => import('../pages/auth/Login').then((m) => ({ default: m.LoginPage })));
const RecuperarContrasenaPage = lazy(() =>
  import('../pages/auth/RecuperarContrasena').then((m) => ({ default: m.RecuperarContrasenaPage })),
);
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'));
const PerfilPage = lazy(() => import('../pages/perfil/PerfilPage'));
const UsuariosPage = lazy(() => import('../pages/usuarios/UsuariosPage'));
const ListadoTerceros = lazy(() => import('../pages/terceros/TerceroListado').then((m) => ({ default: m.ListadoTerceros })));
const FormularioTercero = lazy(() => import('../pages/terceros/TerceroForm').then((m) => ({ default: m.FormularioTercero })));
const ProductosPage = lazy(() => import('../pages/productos/ProductosPage'));
const ProductoFormPage = lazy(() => import('../pages/productos/ProductoFormPage'));
const InventarioLayout = lazy(() => import('../pages/inventario/InventarioLayout'));
const HistorialMovimientosPage = lazy(() => import('../pages/inventario/HistorialMovimientosPage'));
const MovimientoFormPage = lazy(() => import('../pages/inventario/MovimientoFormPage'));
const FacturasPage = lazy(() => import('../pages/facturas/FacturasPage'));
const CuentasPage = lazy(() => import('../pages/cuentas/CuentasPage'));
const AsientosPage = lazy(() => import('../pages/asientos/AsientosPage'));
const ReportesPage = lazy(() => import('../pages/reportes/ReportesPage'));
const NoEncontradaPage = lazy(() => import('../pages/NoEncontradaPage'));

/** Solo deja pasar con sesión iniciada; si no, manda al login y recuerda a dónde se quería ir. */
function RutaProtegida() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <CargandoPagina texto="Comprobando sesión..." />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

const AppRouter = () => (
  <BrowserRouter>
    <Suspense fallback={<CargandoPagina />}>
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
            <Route path="facturas" element={<FacturasPage />} />
            <Route path="cuentas" element={<CuentasPage />} />
            <Route path="asientos" element={<AsientosPage />} />
            <Route path="reportes" element={<ReportesPage />} />
            <Route path="*" element={<NoEncontradaPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRouter;
