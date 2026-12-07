import ActividadInventario from '../../components/dashboard/ActividadInventario';
import FacturasRecientes from '../../components/dashboard/FacturasRecientes';
import GraficoFacturacion from '../../components/dashboard/GraficoFacturacion';
import ProductosStockBajo from '../../components/dashboard/ProductosStockBajo';
import ResumenContable from '../../components/dashboard/ResumenContable';
import TarjetaIndicador from '../../components/dashboard/TarjetaIndicador';
import { useDashboard } from '../../hooks/useDashboard';
import { formatoMoneda } from '../../utils/dashboard';
import './dashboard.css';

const DashboardPage = () => {
  const { datos, resumen, errores, cargando, actualizado, actualizar } = useDashboard();

  return (
    <div className="dashboard-page">
      <div className="app-content-header">
        <div className="container-fluid d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h3 className="mb-0">Dashboard</h3>
            <p className="text-body-secondary mb-0 mt-1">Resumen general de ContaSys Honduras</p>
          </div>
          <div className="d-flex align-items-center gap-2">
            {actualizado && (
              <small className="text-body-secondary">
                Actualizado: {actualizado.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' })}
              </small>
            )}
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={actualizar} disabled={cargando}>
              <i className={`bi bi-arrow-clockwise me-1 ${cargando ? 'dashboard-spin' : ''}`} aria-hidden="true" />
              Actualizar
            </button>
          </div>
        </div>
      </div>

      <div className="app-content">
        <div className="container-fluid dashboard-content">
          {errores.length > 0 && (
            <div className="alert alert-warning dashboard-alert" role="status">
              <strong>Algunos datos no están disponibles.</strong>
              <ul className="mb-0 mt-1">{errores.map((error) => <li key={error}>{error}</li>)}</ul>
            </div>
          )}

          <div className="row g-3 mb-3">
            <div className="col-12 col-sm-6 col-xl-3">
              <TarjetaIndicador
                titulo="Productos registrados" color="blue" icono="bi-box-seam"
                valor={resumen.productos} detalle={`${resumen.productosActivos} activos`} detalleSinDatos="Sin datos de productos"
                cargando={cargando} sinDatos={Boolean(datos.productos.error)}
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <TarjetaIndicador
                titulo="Facturas vigentes" color="green" icono="bi-receipt"
                valor={resumen.facturas} detalle={`${formatoMoneda(resumen.facturacionTotal)} facturado`} detalleSinDatos="Sin datos de facturación"
                cargando={cargando} sinDatos={Boolean(datos.facturas.error)}
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <TarjetaIndicador
                titulo="Clientes registrados" color="purple" icono="bi-people"
                valor={resumen.clientes} detalle={`${resumen.proveedores} proveedores`} detalleSinDatos="Sin datos de terceros"
                cargando={cargando} sinDatos={Boolean(datos.terceros.error)}
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <TarjetaIndicador
                titulo="Productos con stock bajo" color="orange" icono="bi-exclamation-triangle"
                valor={resumen.stockBajo.length} detalle="Stock actual ≤ stock mínimo"
                cargando={cargando} sinDatos={Boolean(datos.productos.error)}
              />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-xl-8">
              <GraficoFacturacion meses={resumen.meses} />
            </div>
            <div className="col-12 col-xl-4">
              <ActividadInventario
                entradas={resumen.entradas} salidas={resumen.salidas} ajustes={resumen.ajustes}
                cargando={cargando} sinDatos={Boolean(datos.movimientos.error)}
              />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-lg-6">
              <ResumenContable
                cargando={cargando}
                datos={[
                  { etiqueta: 'Cuentas contables', valor: resumen.cuentas, sinDatos: Boolean(datos.cuentas.error) },
                  { etiqueta: 'Asientos registrados', valor: resumen.asientos, sinDatos: Boolean(datos.asientos.error) },
                  { etiqueta: 'Asientos publicados', valor: resumen.asientosPublicados, sinDatos: Boolean(datos.asientos.error) },
                  { etiqueta: 'Usuarios activos', valor: resumen.usuariosActivos, sinDatos: Boolean(datos.usuarios.error) },
                ]}
              />
            </div>
            <div className="col-12 col-lg-6">
              <ProductosStockBajo productos={resumen.stockBajo} cargando={cargando} sinDatos={Boolean(datos.productos.error)} />
            </div>
          </div>

          <FacturasRecientes facturas={resumen.recientes} cargando={cargando} sinDatos={Boolean(datos.facturas.error)} />

          <p className="dashboard-footnote mt-3 mb-0">
            Los indicadores se calculan con los registros devueltos por los módulos actuales. Los datos que el usuario no tenga
            permiso para consultar se identifican como no disponibles.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
