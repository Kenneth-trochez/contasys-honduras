import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import { listarTerceros } from '../../api/terceros';
import { puedeGestionarFacturas } from '../../utils/sesion';
import FacturaFormModal from './FacturaFormModal';
import ConfirmarEstadoModal from './ConfirmarEstadoModal';
import { cambiarEstadoFactura, crearFactura, editarFactura, listarFacturas } from '../../api/facturas';
import type { EstadoFactura, Factura, FacturaInput } from '../../types/facturas';
import './facturas.css';

// "2026-12-06" -> "06/12/2026" sin pasar por Date (evita que la zona horaria cambie el día).
const formatearFecha = (fecha: string) => {
  if (!fecha) return '—';
  const [anio, mes, dia] = fecha.slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
};

const formatearMonto = (monto: number | string) =>
  `L ${Number(monto).toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const FacturasPage = () => {
  const { usuario } = useAuth();
  const puedeGestionar = puedeGestionarFacturas(usuario);

  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [nombresClientes, setNombresClientes] = useState<Map<number, string>>(new Map());
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [recarga, setRecarga] = useState(0);

  const [buscar, setBuscar] = useState('');
  const [estado, setEstado] = useState<EstadoFactura | ''>('');

  const [facturaEnEdicion, setFacturaEnEdicion] = useState<Factura | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [facturaParaEstado, setFacturaParaEstado] = useState<Factura | null>(null);
  const [mensajeExito, setMensajeExito] = useState('');

  useEffect(() => {
    let vigente = true;
    Promise.all([listarFacturas({ estado }), listarTerceros().catch(() => [])])
      .then(([lista, terceros]) => {
        if (!vigente) return;
        setFacturas(lista);
        setNombresClientes(new Map(terceros.map((t) => [t.id_tercero, t.nombre_razon_social])));
        setError('');
      })
      .catch((err: unknown) => {
        if (vigente) setError(err instanceof Error ? err.message : 'No se pudo cargar el listado de facturas.');
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [estado, recarga]);

  useEffect(() => {
    if (!mensajeExito) return;
    const timeout = setTimeout(() => setMensajeExito(''), 2500);
    return () => clearTimeout(timeout);
  }, [mensajeExito]);

  const recargar = useCallback(() => setRecarga((n) => n + 1), []);

  const nombreCliente = useCallback(
    (factura: Factura) => nombresClientes.get(factura.id_tercero) ?? `Cliente #${factura.id_tercero}`,
    [nombresClientes],
  );

  const visibles = useMemo(() => {
    const texto = buscar.trim().toLowerCase();
    if (!texto) return facturas;
    return facturas.filter(
      (f) =>
        f.numero_factura.toLowerCase().includes(texto) ||
        f.cai.toLowerCase().includes(texto) ||
        nombreCliente(f).toLowerCase().includes(texto),
    );
  }, [facturas, buscar, nombreCliente]);

  const cambiarEstadoFiltro = (valor: EstadoFactura | '') => {
    setCargando(true);
    setEstado(valor);
  };

  const abrirCrear = () => {
    setFacturaEnEdicion(null);
    setMostrarFormulario(true);
  };

  const abrirEditar = (factura: Factura) => {
    setFacturaEnEdicion(factura);
    setMostrarFormulario(true);
  };

  // Los errores se propagan al modal, que los muestra sin cerrarse.
  const guardarFactura = async (datos: FacturaInput) => {
    if (facturaEnEdicion) {
      await editarFactura(facturaEnEdicion.id_factura, datos);
      setMensajeExito('Factura actualizada correctamente.');
    } else {
      await crearFactura(datos);
      setMensajeExito('Factura creada correctamente.');
    }
    setMostrarFormulario(false);
    setFacturaEnEdicion(null);
    recargar();
  };

  const confirmarCambioEstado = async () => {
    if (!facturaParaEstado) return;
    const nuevoEstado: EstadoFactura = facturaParaEstado.estado === 'Anulada' ? 'Emitida' : 'Anulada';
    await cambiarEstadoFactura(facturaParaEstado.id_factura, nuevoEstado);
    setFacturaParaEstado(null);
    setMensajeExito(`Factura ${nuevoEstado === 'Anulada' ? 'anulada' : 'reactivada'} correctamente.`);
    recargar();
  };

  const columnas = puedeGestionar ? 8 : 7;

  return (
    <div className="facturas-module">
      {mensajeExito && (
        <div className="exito-check-overlay" role="status">
          <div className="exito-check-card">
            <svg className="exito-check-circulo" viewBox="0 0 52 52" aria-hidden="true">
              <circle className="exito-check-circulo-trazo" cx="26" cy="26" r="24" fill="none" />
              <path className="exito-check-marca" fill="none" d="M14 27l7 7 16-16" />
            </svg>
            <p className="exito-check-texto mb-0">{mensajeExito}</p>
          </div>
        </div>
      )}

      <div className="app-content-header">
        <div className="container-fluid">
          <h3 className="mb-0">Facturas</h3>
          <p className="text-body-secondary mb-0 mt-1">Gestión de facturas emitidas en el sistema.</p>
        </div>
      </div>

      <div className="app-content pt-3">
        <div className="container-fluid">
          <div className="card card-primary card-outline">
            <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
              <h3 className="card-title">Listado de facturas</h3>
              {puedeGestionar && (
                <button type="button" className="btn btn-primary" onClick={abrirCrear}>
                  <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                  Nueva factura
                </button>
              )}
            </div>

            <div className="card-body">
              <div className="row g-2 mb-3">
                <div className="col-sm-8 col-md-6">
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-search" aria-hidden="true" />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      aria-label="Buscar facturas"
                      placeholder="Buscar por número, CAI o cliente..."
                      value={buscar}
                      onChange={(e) => setBuscar(e.target.value)}
                    />
                    {buscar && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        title="Limpiar búsqueda"
                        aria-label="Limpiar búsqueda"
                        onClick={() => setBuscar('')}
                      >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="col-sm-4 col-md-3">
                  <select
                    className="form-select"
                    aria-label="Filtrar por estado"
                    value={estado}
                    onChange={(e) => cambiarEstadoFiltro(e.target.value as EstadoFactura | '')}
                  >
                    <option value="">Todos los estados</option>
                    <option value="Emitida">Emitida</option>
                    <option value="Pagada">Pagada</option>
                    <option value="Anulada">Anulada</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center gap-2" role="alert">
                  <span>{error}</span>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => { setCargando(true); recargar(); }}>
                    Reintentar
                  </button>
                </div>
              )}

              <div className="table-responsive">
                <table className="table table-bordered align-middle mb-0">
                  <thead>
                    <tr>
                      <th>N.º factura / CAI</th>
                      <th>Cliente</th>
                      <th className="text-nowrap">Fecha emisión</th>
                      <th className="text-end">Subtotal</th>
                      <th className="text-end">ISV</th>
                      <th className="text-end">Total</th>
                      <th>Estado</th>
                      {puedeGestionar && <th className="text-end">Acciones</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {cargando ? (
                      <tr>
                        <td colSpan={columnas} className="text-center py-4">
                          <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                          Cargando facturas...
                        </td>
                      </tr>
                    ) : visibles.length === 0 ? (
                      <tr>
                        <td colSpan={columnas} className="text-center text-body-secondary py-4">
                          {facturas.length === 0 && !buscar && !estado
                            ? 'Todavía no hay facturas registradas.'
                            : 'No se encontraron facturas con los filtros aplicados.'}
                        </td>
                      </tr>
                    ) : (
                      visibles.map((factura) => (
                        <tr key={factura.id_factura}>
                          <td>
                            <span className="text-nowrap">{factura.numero_factura}</span>
                            <small className="d-block text-body-secondary facturas-cai">CAI: {factura.cai}</small>
                          </td>
                          <td>{nombreCliente(factura)}</td>
                          <td className="text-nowrap">{formatearFecha(factura.fecha_emision)}</td>
                          <td className="text-end text-nowrap">{formatearMonto(factura.subtotal)}</td>
                          <td className="text-end text-nowrap">{formatearMonto(factura.impuesto_isv)}</td>
                          <td className="text-end text-nowrap"><strong>{formatearMonto(factura.total)}</strong></td>
                          <td>
                            <span className={`badge ${factura.estado === 'Anulada' ? 'text-bg-danger' : factura.estado === 'Pagada' ? 'text-bg-success' : 'text-bg-warning'}`}>
                              {factura.estado}
                            </span>
                          </td>
                          {puedeGestionar && (
                            <td className="text-end text-nowrap">
                              <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm me-2"
                                title={factura.estado === 'Anulada' ? 'Una factura anulada no se puede editar' : 'Editar'}
                                aria-label={`Editar factura ${factura.numero_factura}`}
                                disabled={factura.estado === 'Anulada'}
                                onClick={() => abrirEditar(factura)}
                              >
                                <i className="bi bi-pencil" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                className={`btn btn-sm ${factura.estado === 'Anulada' ? 'btn-outline-success' : 'btn-outline-danger'}`}
                                title={factura.estado === 'Anulada' ? 'Reactivar' : 'Anular'}
                                aria-label={`${factura.estado === 'Anulada' ? 'Reactivar' : 'Anular'} factura ${factura.numero_factura}`}
                                onClick={() => setFacturaParaEstado(factura)}
                              >
                                <i className={`bi ${factura.estado === 'Anulada' ? 'bi-arrow-counterclockwise' : 'bi-x-circle'}`} aria-hidden="true" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {mostrarFormulario && (
        <FacturaFormModal
          key={facturaEnEdicion?.id_factura ?? 'nueva'}
          factura={facturaEnEdicion}
          onCerrar={() => setMostrarFormulario(false)}
          onGuardar={guardarFactura}
        />
      )}

      {facturaParaEstado && (
        <ConfirmarEstadoModal
          factura={facturaParaEstado}
          onCerrar={() => setFacturaParaEstado(null)}
          onConfirmar={confirmarCambioEstado}
        />
      )}
    </div>
  );
};

export default FacturasPage;
