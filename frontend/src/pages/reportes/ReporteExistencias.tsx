import { useMemo, useRef, useState } from 'react';

import Alerta from '../../components/Alerta';
import { consultarExistencias, tieneStockBajo, type ProductoExistencia } from '../../api/reportes';
import type { EstadoProducto } from '../../types/inventario';
import { mensajeDeError } from '../../utils/inventario';
import { formatoCantidad, formatoFechaHora, formatoLempiras } from './formatoReportes';

// R1 · Existencias y stock bajo (GET /api/productos).
const ReporteExistencias = () => {
  const [estado, setEstado] = useState<EstadoProducto | ''>('Activo');
  const [soloStockBajo, setSoloStockBajo] = useState(false);
  const [buscar, setBuscar] = useState('');

  const [productos, setProductos] = useState<ProductoExistencia[] | null>(null);
  const [generado, setGenerado] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const enCurso = useRef(false);

  const consultar = async () => {
    if (enCurso.current) return; // evita consultas duplicadas
    enCurso.current = true;
    setCargando(true);
    setError('');
    try {
      const datos = await consultarExistencias({ estado: estado || undefined });
      setProductos(datos);
      setGenerado(formatoFechaHora(new Date().toISOString()));
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo consultar el reporte. Intenta de nuevo.'));
    } finally {
      enCurso.current = false;
      setCargando(false);
    }
  };

  // Filtros de presentación sobre el resultado ya consultado (no recalculan datos).
  const filas = useMemo(() => {
    if (!productos) return [];
    const texto = buscar.trim().toLowerCase();
    return productos.filter((p) => {
      if (soloStockBajo && !tieneStockBajo(p)) return false;
      if (!texto) return true;
      return p.codigoProducto.toLowerCase().includes(texto) || p.nombreProducto.toLowerCase().includes(texto);
    });
  }, [productos, buscar, soloStockBajo]);

  const conStockBajo = filas.filter(tieneStockBajo).length;

  return (
    <>
      <form
        className="reportes-filtros row g-3 align-items-end d-print-none"
        onSubmit={(e) => {
          e.preventDefault();
          void consultar();
        }}
      >
        <div className="col-12 col-sm-6 col-lg-3">
          <label className="form-label" htmlFor="rep-ex-estado">Estado del producto</label>
          <select
            id="rep-ex-estado"
            className="form-select"
            value={estado}
            onChange={(e) => setEstado(e.target.value as EstadoProducto | '')}
          >
            <option value="Activo">Activos</option>
            <option value="Inactivo">Inactivos</option>
            <option value="">Todos</option>
          </select>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <button type="submit" className="btn btn-primary w-100" disabled={cargando}>
            {cargando ? (
              <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Consultando...</>
            ) : (
              <><i className="bi bi-search me-1" aria-hidden="true" />Consultar</>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-3">
          <Alerta variante="danger" mensaje={error} />
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => void consultar()} disabled={cargando}>
            Reintentar
          </button>
        </div>
      )}

      {productos === null && !cargando && !error && (
        <p className="reportes-vacio">Elige el estado y pulsa <strong>Consultar</strong> para generar el reporte.</p>
      )}

      {productos !== null && (
        <div className="mt-4">
          <div className="reportes-resumen">
            <div className="reportes-resumen-item">
              <span className="reportes-resumen-valor">{filas.length}</span>
              <span className="reportes-resumen-etiqueta">Productos en el reporte</span>
            </div>
            <div className="reportes-resumen-item reportes-resumen-alerta">
              <span className="reportes-resumen-valor">{conStockBajo}</span>
              <span className="reportes-resumen-etiqueta">Con stock bajo</span>
            </div>
            <span className="reportes-generado">Generado: {generado}</span>
          </div>

          <div className="row g-3 my-1 d-print-none">
            <div className="col-12 col-md-6">
              <label className="form-label visually-hidden" htmlFor="rep-ex-buscar">Buscar en el resultado</label>
              <input
                id="rep-ex-buscar"
                className="form-control"
                placeholder="Buscar por código o nombre"
                value={buscar}
                onChange={(e) => setBuscar(e.target.value)}
              />
            </div>
            <div className="col-12 col-md-6 d-flex align-items-center">
              <div className="form-check form-switch mb-0">
                <input
                  id="rep-ex-bajo"
                  className="form-check-input"
                  type="checkbox"
                  checked={soloStockBajo}
                  onChange={(e) => setSoloStockBajo(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="rep-ex-bajo">Mostrar solo stock bajo</label>
              </div>
            </div>
          </div>

          <div className="table-responsive reportes-tabla">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th className="text-end">Stock actual</th>
                  <th className="text-end">Stock mínimo</th>
                  <th className="text-end">Precio de venta</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-body-secondary py-4">Sin resultados para los filtros elegidos.</td>
                  </tr>
                ) : (
                  filas.map((p) => {
                    const bajo = tieneStockBajo(p);
                    return (
                      <tr key={p.idProducto} className={bajo ? 'reportes-fila-alerta' : undefined}>
                        <td className="text-nowrap">{p.codigoProducto}</td>
                        <td>
                          {p.nombreProducto}
                          {bajo && <span className="badge text-bg-danger ms-2">Stock bajo</span>}
                        </td>
                        <td className="text-end">{formatoCantidad(p.stockActual)}</td>
                        <td className="text-end">{formatoCantidad(p.stockMinimo)}</td>
                        <td className="text-end text-nowrap">{formatoLempiras(p.precioVenta)}</td>
                        <td>
                          <span className={`badge ${p.estado === 'Activo' ? 'text-bg-success' : 'text-bg-secondary'}`}>{p.estado}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
};

export default ReporteExistencias;
