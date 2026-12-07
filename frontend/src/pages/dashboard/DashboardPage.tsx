import { useCallback, useEffect, useMemo, useState } from 'react';
import { listarProductos } from '../../api/productos';
import { listarMovimientos } from '../../api/inventario';
import { listarTerceros } from '../../api/terceros';
import { listarCuentas } from '../../api/cuentas';
import { listarAsientos } from '../../api/asientos';
import { listarUsuarios } from '../usuarios/usuarios.service';
import { listarFacturas } from '../facturas/facturas.service';
import type { Producto } from '../../types/productos';
import type { MovimientoInventario } from '../../types/inventario';
import type { Tercero } from '../../api/terceros';
import type { Cuenta } from '../../api/cuentas';
import type { Asiento } from '../../api/asientos';
import type { Factura } from '../facturas/facturas.types';
import './dashboard.css';

type UsuarioResumen = { id_usuario: number; estado: 'Activo' | 'Inactivo' };
type Fuente<T> = { data: T; error: string | null };

type DashboardData = {
  productos: Fuente<Producto[]>;
  movimientos: Fuente<MovimientoInventario[]>;
  terceros: Fuente<Tercero[]>;
  cuentas: Fuente<Cuenta[]>;
  asientos: Fuente<Asiento[]>;
  facturas: Fuente<Factura[]>;
  usuarios: Fuente<UsuarioResumen[]>;
};

const vacio = <T,>(): Fuente<T> => ({ data: [] as unknown as T, error: null });

const money = (value: number) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const number = (value: string | number | null | undefined) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

// Las fechas llegan como AAAA-MM-DD. Se leen como fecha local: new Date('2026-12-06') la toma
// como medianoche UTC y en Honduras (UTC-6) mostraba el día anterior.
const fechaValida = (value?: string) => {
  const partes = value?.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!partes) return null;
  return new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]));
};

const formatoFecha = (value?: string) => {
  const date = fechaValida(value);
  return date
    ? `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`
    : '—';
};

const NO_DISPONIBLE = 'No disponible';

const crearMeses = () => {
  const hoy = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(hoy.getFullYear(), hoy.getMonth() - (5 - index), 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: new Intl.DateTimeFormat('es-HN', { month: 'short' }).format(date),
      total: 0,
      cantidad: 0,
    };
  });
};

const DashboardPage = () => {
  const [datos, setDatos] = useState<DashboardData>({
    productos: vacio<Producto[]>(),
    movimientos: vacio<MovimientoInventario[]>(),
    terceros: vacio<Tercero[]>(),
    cuentas: vacio<Cuenta[]>(),
    asientos: vacio<Asiento[]>(),
    facturas: vacio<Factura[]>(),
    usuarios: vacio<UsuarioResumen[]>(),
  });
  const [cargando, setCargando] = useState(true);
  const [actualizado, setActualizado] = useState<Date | null>(null);

  // Consulta todos los módulos y devuelve el resumen (no toca el estado del componente).
  const obtenerDatos = useCallback(async (): Promise<DashboardData> => {
    // Cada módulo se consulta de forma independiente: un endpoint sin permiso
    // o temporalmente fuera de servicio no debe tumbar todo el Dashboard.
    const [productos, movimientos, terceros, cuentas, asientos, facturas, usuarios] =
      await Promise.allSettled([
        listarProductos({ q: '', estado: '' }),
        listarMovimientos(),
        listarTerceros(),
        listarCuentas(),
        listarAsientos(),
        listarFacturas(),
        listarUsuarios(),
      ]);

    const convertir = <T,>(resultado: PromiseSettledResult<T>, etiqueta: string): Fuente<T> => {
      if (resultado.status === 'fulfilled') return { data: resultado.value, error: null };
      const status = (resultado.reason as { status?: number })?.status;
      const mensaje = status === 403
        ? `${etiqueta}: tu rol no tiene permiso para consultar estos datos.`
        : `${etiqueta}: no se pudieron cargar los datos.`;
      return { data: [] as unknown as T, error: mensaje };
    };

    return {
      productos: convertir(productos, 'Productos'),
      movimientos: convertir(movimientos, 'Inventario'),
      terceros: convertir(terceros, 'Terceros'),
      cuentas: convertir(cuentas, 'Cuentas'),
      asientos: convertir(asientos, 'Asientos'),
      facturas: convertir(facturas, 'Facturación'),
      usuarios: convertir(usuarios, 'Usuarios'),
    };
  }, []);

  const aplicar = (nuevos: DashboardData) => {
    setDatos(nuevos);
    setActualizado(new Date());
    setCargando(false);
  };

  useEffect(() => {
    let vigente = true;
    void obtenerDatos().then((nuevos) => {
      if (vigente) aplicar(nuevos);
    });
    return () => {
      vigente = false;
    };
  }, [obtenerDatos]);

  const actualizar = () => {
    setCargando(true);
    void obtenerDatos().then(aplicar);
  };

  const resumen = useMemo(() => {
    const productos = datos.productos.data;
    const facturas = datos.facturas.data;
    const terceros = datos.terceros.data;
    const cuentas = datos.cuentas.data;
    const asientos = datos.asientos.data;
    const usuarios = datos.usuarios.data;

    const productosActivos = productos.filter((p) => p.estado === 'Activo');
    const stockBajo = productosActivos.filter(
      (p) => number(p.stockActual) <= number(p.stockMinimo),
    );
    const facturasVigentes = facturas.filter((f) => f.estado !== 'Anulada');
    const facturacionTotal = facturasVigentes.reduce((sum, f) => sum + number(f.total), 0);
    const clientes = terceros.filter((t) => t.tipo_tercero === 'Cliente' || t.tipo_tercero === 'Ambos');
    const proveedores = terceros.filter((t) => t.tipo_tercero === 'Proveedor' || t.tipo_tercero === 'Ambos');
    const asientosPublicados = asientos.filter((a) => a.estado === 'Publicado');

    const meses = crearMeses();
    const porMes = new Map(meses.map((m) => [m.key, m]));
    facturasVigentes.forEach((factura) => {
      const date = fechaValida(factura.fecha_emision);
      if (!date) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const mes = porMes.get(key);
      if (mes) {
        mes.total += number(factura.total);
        mes.cantidad += 1;
      }
    });

    const nombres = new Map(terceros.map((t) => [t.id_tercero, t.nombre_razon_social]));
    const recientes = [...facturas]
      .sort((a, b) => (fechaValida(b.fecha_emision)?.getTime() ?? 0) - (fechaValida(a.fecha_emision)?.getTime() ?? 0))
      .slice(0, 5)
      .map((factura) => ({ ...factura, cliente: nombres.get(factura.id_tercero) ?? `Cliente #${factura.id_tercero}` }));

    const movimientos = datos.movimientos.data;
    const entradas = movimientos.filter((m) => m.tipoMovimiento === 'Entrada').length;
    const salidas = movimientos.filter((m) => m.tipoMovimiento === 'Salida').length;
    const ajustes = movimientos.filter((m) => m.tipoMovimiento === 'Ajuste').length;

    return {
      productos: productos.length,
      productosActivos: productosActivos.length,
      stockBajo,
      facturas: facturasVigentes.length,
      facturacionTotal,
      clientes: clientes.length,
      proveedores: proveedores.length,
      cuentas: cuentas.length,
      asientos: asientos.length,
      asientosPublicados: asientosPublicados.length,
      usuariosActivos: usuarios.filter((u) => u.estado === 'Activo').length,
      meses,
      recientes,
      entradas,
      salidas,
      ajustes,
    };
  }, [datos]);

  const maxVentas = Math.max(1, ...resumen.meses.map((m) => m.total));
  const totalMovimientos = resumen.entradas + resumen.salidas + resumen.ajustes;
  const errores = Object.values(datos).map((fuente) => fuente.error).filter(Boolean) as string[];

  return (
    <div className="dashboard-page">
      <div className="app-content-header">
        <div className="container-fluid d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h3 className="mb-0">Dashboard</h3>
            <p className="text-body-secondary mb-0 mt-1">Resumen general de ContaSys Honduras</p>
          </div>
          <div className="d-flex align-items-center gap-2">
            {actualizado && <small className="text-body-secondary">Actualizado: {actualizado.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' })}</small>}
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
              <div className="dashboard-kpi kpi-blue">
                <div><span>Productos registrados</span><strong className={!cargando && datos.productos.error ? 'kpi-nd' : undefined}>{cargando ? '—' : datos.productos.error ? NO_DISPONIBLE : resumen.productos}</strong><small>{datos.productos.error ? 'Sin datos de productos' : `${resumen.productosActivos} activos`}</small></div>
                <i className="bi bi-box-seam" aria-hidden="true" />
              </div>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="dashboard-kpi kpi-green">
                <div><span>Facturas vigentes</span><strong className={!cargando && datos.facturas.error ? 'kpi-nd' : undefined}>{cargando ? '—' : datos.facturas.error ? NO_DISPONIBLE : resumen.facturas}</strong><small>{datos.facturas.error ? 'Sin datos de facturación' : `${money(resumen.facturacionTotal)} facturado`}</small></div>
                <i className="bi bi-receipt" aria-hidden="true" />
              </div>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="dashboard-kpi kpi-purple">
                <div><span>Clientes registrados</span><strong className={!cargando && datos.terceros.error ? 'kpi-nd' : undefined}>{cargando ? '—' : datos.terceros.error ? NO_DISPONIBLE : resumen.clientes}</strong><small>{datos.terceros.error ? 'Sin datos de terceros' : `${resumen.proveedores} proveedores`}</small></div>
                <i className="bi bi-people" aria-hidden="true" />
              </div>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="dashboard-kpi kpi-orange">
                <div><span>Productos con stock bajo</span><strong className={!cargando && datos.productos.error ? 'kpi-nd' : undefined}>{cargando ? '—' : datos.productos.error ? NO_DISPONIBLE : resumen.stockBajo.length}</strong><small>Stock actual ≤ stock mínimo</small></div>
                <i className="bi bi-exclamation-triangle" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-xl-8">
              <section className="card dashboard-card h-100">
                <div className="card-header"><div><h5 className="mb-0">Facturación de los últimos 6 meses</h5><small className="text-body-secondary">Suma de facturas emitidas y pagadas; excluye anuladas</small></div></div>
                <div className="card-body">
                  <div className="dashboard-chart">
                    {resumen.meses.map((mes) => (
                      <div className="dashboard-bar-column" key={mes.key} title={`${mes.label}: ${money(mes.total)} (${mes.cantidad} facturas)`}>
                        <strong>{mes.total > 0 ? money(mes.total) : '—'}</strong>
                        <div className="dashboard-bar-track"><div className="dashboard-bar" style={{ height: `${Math.max(mes.total > 0 ? 5 : 0, (mes.total / maxVentas) * 100)}%` }} /></div>
                        <span>{mes.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
            <div className="col-12 col-xl-4">
              <section className="card dashboard-card h-100">
                <div className="card-header"><div><h5 className="mb-0">Actividad del inventario</h5><small className="text-body-secondary">Movimientos registrados</small></div></div>
                <div className="card-body">
                  <div className={`dashboard-movement-total ${!cargando && datos.movimientos.error ? 'kpi-nd' : ''}`}>{cargando ? '—' : datos.movimientos.error ? NO_DISPONIBLE : totalMovimientos}<span> movimientos</span></div>
                  <div className="dashboard-progress"><span className="movement-entry" style={{ width: `${totalMovimientos ? (resumen.entradas / totalMovimientos) * 100 : 0}%` }} /><span className="movement-exit" style={{ width: `${totalMovimientos ? (resumen.salidas / totalMovimientos) * 100 : 0}%` }} /><span className="movement-adjust" style={{ width: `${totalMovimientos ? (resumen.ajustes / totalMovimientos) * 100 : 0}%` }} /></div>
                  <div className="dashboard-legend"><span><i className="legend-entry" />Entradas <b>{resumen.entradas}</b></span><span><i className="legend-exit" />Salidas <b>{resumen.salidas}</b></span><span><i className="legend-adjust" />Ajustes <b>{resumen.ajustes}</b></span></div>
                </div>
              </section>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-lg-6">
              <section className="card dashboard-card h-100">
                <div className="card-header"><h5 className="mb-0">Resumen contable</h5></div>
                <div className="card-body">
                  <div className="dashboard-account-grid">
                    <div><span>Cuentas contables</span><strong>{cargando ? '—' : datos.cuentas.error ? 'N/D' : resumen.cuentas}</strong></div>
                    <div><span>Asientos registrados</span><strong>{cargando ? '—' : datos.asientos.error ? 'N/D' : resumen.asientos}</strong></div>
                    <div><span>Asientos publicados</span><strong>{cargando ? '—' : datos.asientos.error ? 'N/D' : resumen.asientosPublicados}</strong></div>
                    <div><span>Usuarios activos</span><strong>{datos.usuarios.error ? 'N/D' : cargando ? '—' : resumen.usuariosActivos}</strong></div>
                  </div>
                </div>
              </section>
            </div>
            <div className="col-12 col-lg-6">
              <section className="card dashboard-card h-100">
                <div className="card-header"><h5 className="mb-0">Productos que requieren atención</h5></div>
                <div className="card-body p-0">
                  {resumen.stockBajo.length === 0 ? (
                    <p className="text-body-secondary text-center py-4 mb-0">{cargando ? 'Consultando inventario...' : datos.productos.error ? 'Productos no disponibles en este momento.' : 'No hay productos con stock bajo.'}</p>
                  ) : (
                    <div className="table-responsive"><table className="table table-sm align-middle mb-0 dashboard-table"><thead><tr><th>Producto</th><th className="text-end">Stock</th><th className="text-end">Mínimo</th></tr></thead><tbody>
                      {resumen.stockBajo.slice(0, 5).map((producto) => <tr key={producto.idProducto}><td><strong>{producto.nombreProducto}</strong><small className="d-block text-body-secondary">{producto.codigoProducto}</small></td><td className="text-end">{number(producto.stockActual).toLocaleString('es-HN')}</td><td className="text-end">{number(producto.stockMinimo).toLocaleString('es-HN')}</td></tr>)}
                    </tbody></table></div>
                  )}
                </div>
              </section>
            </div>
          </div>

          <section className="card dashboard-card">
            <div className="card-header"><h5 className="mb-0">Facturas recientes</h5></div>
            <div className="card-body p-0">
              {resumen.recientes.length === 0 ? (
                <p className="text-body-secondary text-center py-4 mb-0">{cargando ? 'Consultando facturas...' : datos.facturas.error ? 'Facturación no disponible en este momento.' : 'Todavía no hay facturas registradas.'}</p>
              ) : (
                <div className="table-responsive"><table className="table table-hover align-middle mb-0 dashboard-table"><thead><tr><th>Número</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th className="text-end">Total</th></tr></thead><tbody>
                  {resumen.recientes.map((factura) => <tr key={factura.id_factura}><td>{factura.numero_factura}</td><td>{factura.cliente}</td><td className="text-nowrap">{formatoFecha(factura.fecha_emision)}</td><td><span className={`badge ${factura.estado === 'Anulada' ? 'text-bg-danger' : factura.estado === 'Pagada' ? 'text-bg-success' : 'text-bg-warning'}`}>{factura.estado}</span></td><td className="text-end fw-semibold">{money(number(factura.total))}</td></tr>)}
                </tbody></table></div>
              )}
            </div>
          </section>
          <p className="dashboard-footnote mt-3 mb-0">Los indicadores se calculan con los registros devueltos por los módulos actuales. Los datos que el usuario no tenga permiso para consultar se identifican como no disponibles.</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
