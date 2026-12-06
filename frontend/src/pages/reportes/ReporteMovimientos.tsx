import { useRef, useState } from 'react';

import Alerta from '../../components/Alerta';
import BadgeTipoMovimiento from '../../components/inventario/BadgeTipoMovimiento';
import { consultarMovimientos, hoyLocal, validarRangoFechas } from '../../api/reportes';
import { useProductos } from '../../hooks/useProductos';
import type { MovimientoInventario, TipoMovimiento } from '../../types/inventario';
import { TIPOS_MOVIMIENTO, mensajeDeError } from '../../utils/inventario';
import { formatoCantidad, formatoFechaCorta, formatoFechaHora } from './formatoReportes';

const primerDiaDelMes = (hoy: string): string => `${hoy.slice(0, 8)}01`;

// R2 · Movimientos de inventario por periodo (GET /api/inventario/movimientos).
const ReporteMovimientos = () => {
  const [hoy] = useState(hoyLocal);
  const [fechaDesde, setFechaDesde] = useState(() => primerDiaDelMes(hoyLocal()));
  const [fechaHasta, setFechaHasta] = useState(hoy);
  const [idProducto, setIdProducto] = useState('');
  const [tipo, setTipo] = useState<TipoMovimiento | ''>('');
  const { productos, cargando: cargandoProductos, error: errorProductos } = useProductos();

  const [movimientos, setMovimientos] = useState<MovimientoInventario[] | null>(null);
  const [periodo, setPeriodo] = useState('');
  const [errorFiltros, setErrorFiltros] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const enCurso = useRef(false);

  const consultar = async () => {
    if (enCurso.current) return; // evita consultas duplicadas
    const invalido = validarRangoFechas(fechaDesde, fechaHasta, hoy);
    setErrorFiltros(invalido ?? '');
    if (invalido) return; // no se consulta con filtros inválidos

    enCurso.current = true;
    setCargando(true);
    setError('');
    try {
      const datos = await consultarMovimientos({
        fechaDesde,
        fechaHasta,
        idProducto: idProducto ? Number(idProducto) : undefined,
        tipo: tipo || undefined,
      });
      setMovimientos(datos);
      setPeriodo(`${formatoFechaCorta(fechaDesde)} al ${formatoFechaCorta(fechaHasta)}`);
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo consultar el reporte. Intenta de nuevo.'));
    } finally {
      enCurso.current = false;
      setCargando(false);
    }
  };

  return (
    <>
      <form
        className="reportes-filtros row g-3 align-items-end d-print-none"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void consultar();
        }}
      >
        <div className="col-12 col-sm-6 col-lg-2">
          <label className="form-label" htmlFor="rep-mov-desde">Fecha inicial <span className="text-danger">*</span></label>
          <input
            id="rep-mov-desde"
            type="date"
            className={`form-control ${errorFiltros ? 'is-invalid' : ''}`}
            value={fechaDesde}
            max={hoy}
            onChange={(e) => setFechaDesde(e.target.value)}
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-2">
          <label className="form-label" htmlFor="rep-mov-hasta">Fecha final <span className="text-danger">*</span></label>
          <input
            id="rep-mov-hasta"
            type="date"
            className={`form-control ${errorFiltros ? 'is-invalid' : ''}`}
            value={fechaHasta}
            max={hoy}
            onChange={(e) => setFechaHasta(e.target.value)}
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <label className="form-label" htmlFor="rep-mov-producto">Producto</label>
          <select
            id="rep-mov-producto"
            className="form-select"
            value={idProducto}
            disabled={cargandoProductos}
            onChange={(e) => setIdProducto(e.target.value)}
          >
            <option value="">Todos los productos</option>
            {productos.map((p) => (
              <option key={p.idProducto} value={p.idProducto}>
                {p.codigoProducto} - {p.nombreProducto}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12 col-sm-6 col-lg-2">
          <label className="form-label" htmlFor="rep-mov-tipo">Tipo</label>
          <select
            id="rep-mov-tipo"
            className="form-select"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoMovimiento | '')}
          >
            <option value="">Todos los tipos</option>
            {TIPOS_MOVIMIENTO.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="col-12 col-lg-3">
          <button type="submit" className="btn btn-primary w-100" disabled={cargando}>
            {cargando ? (
              <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Consultando...</>
            ) : (
              <><i className="bi bi-search me-1" aria-hidden="true" />Consultar</>
            )}
          </button>
        </div>
        {errorFiltros && (
          <div className="col-12">
            <div className="invalid-feedback d-block" role="alert">{errorFiltros}</div>
          </div>
        )}
      </form>

      <div className="mt-3">
        <Alerta variante="warning" mensaje={errorProductos} />
      </div>

      {error && (
        <div>
          <Alerta variante="danger" mensaje={error} />
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => void consultar()} disabled={cargando}>
            Reintentar
          </button>
        </div>
      )}

      {movimientos === null && !cargando && !error && (
        <p className="reportes-vacio">Elige el periodo y pulsa <strong>Consultar</strong> para generar el reporte.</p>
      )}

      {movimientos !== null && (
        <div className="mt-2">
          <div className="reportes-resumen">
            <div className="reportes-resumen-item">
              <span className="reportes-resumen-valor">{movimientos.length}</span>
              <span className="reportes-resumen-etiqueta">Movimientos</span>
            </div>
            <span className="reportes-generado">Periodo: {periodo}</span>
          </div>

          <div className="table-responsive reportes-tabla">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Tipo</th>
                  <th className="text-end">Cantidad</th>
                  <th>Motivo</th>
                  <th>Usuario</th>
                </tr>
              </thead>
              <tbody>
                {movimientos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-body-secondary py-4">No hay movimientos en el periodo elegido.</td>
                  </tr>
                ) : (
                  movimientos.map((m) => (
                    <tr key={m.idMovimiento}>
                      <td className="text-nowrap">{formatoFechaHora(m.fechaMovimiento)}</td>
                      <td>{m.producto ? `${m.producto.codigoProducto} - ${m.producto.nombreProducto}` : `#${m.idProducto}`}</td>
                      <td><BadgeTipoMovimiento tipo={m.tipoMovimiento} /></td>
                      <td className="text-end">{formatoCantidad(m.cantidad)}</td>
                      <td>{m.motivo || <span className="text-body-secondary">Sin motivo</span>}</td>
                      {/* El backend solo devuelve el id del usuario (pendiente incluir su nombre). */}
                      <td className="text-nowrap">Usuario #{m.idUsuario}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
};

export default ReporteMovimientos;
