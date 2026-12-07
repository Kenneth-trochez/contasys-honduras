import { useEffect, useState } from 'react';

import FacturaFormModal from './FacturaFormModal';
import ConfirmarEstadoModal from './ConfirmarEstadoModal';
import { cambiarEstadoFactura, crearFactura, editarFactura, listarFacturas } from './facturas.service';
import type { EstadoFactura, Factura, FacturaInput } from './facturas.types';

const FacturasPage = () => {
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [buscar, setBuscar] = useState('');
  const [estado, setEstado] = useState<EstadoFactura | ''>('');

  const [facturaEnEdicion, setFacturaEnEdicion] = useState<Factura | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [facturaParaEstado, setFacturaParaEstado] = useState<Factura | null>(null);
  const [mensajeExito, setMensajeExito] = useState('');

  // Mi módulo de Facturación siempre entra en modo oscuro
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', 'dark');
  }, []);

  const cargarFacturas = async (
    filtros: { buscar: string; estado: EstadoFactura | '' },
    opciones: { silencioso?: boolean } = {},
  ) => {
    if (!opciones.silencioso) setCargando(true);
    setError('');
    try {
      const datosFacturas = await listarFacturas(filtros);
      setFacturas(datosFacturas);
    } catch {
      setError('No se pudo cargar el listado de facturas.');
    } finally {
      if (!opciones.silencioso) setCargando(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => cargarFacturas({ buscar, estado }), 250);
    return () => clearTimeout(timeout);
  }, [buscar, estado]);

  useEffect(() => {
    if (!mensajeExito) return;
    const timeout = setTimeout(() => setMensajeExito(''), 2500);
    return () => clearTimeout(timeout);
  }, [mensajeExito]);

  const formatearFecha = (fecha: string) => {
    if (!fecha) return '—';
    const [anio, mes, dia] = fecha.slice(0, 10).split('-');
    return `${dia}/${mes}/${anio}`;
  };

  const formatearMonto = (monto: number) => {
    return `L ${monto.toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const abrirCrear = () => {
    setFacturaEnEdicion(null);
    setMostrarFormulario(true);
  };

  const abrirEditar = (factura: Factura) => {
    setFacturaEnEdicion(factura);
    setMostrarFormulario(true);
  };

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
    await cargarFacturas({ buscar, estado }, { silencioso: true });
  };

  const confirmarCambioEstado = async () => {
    if (!facturaParaEstado) return;
    const nuevoEstado: EstadoFactura = facturaParaEstado.estado === 'Anulada' ? 'Emitida' : 'Anulada';
    await cambiarEstadoFactura(facturaParaEstado.id_factura, nuevoEstado);
    setFacturaParaEstado(null);
    setMensajeExito(`Factura ${nuevoEstado === 'Anulada' ? 'anulada' : 'activada'} correctamente.`);
    await cargarFacturas({ buscar, estado }, { silencioso: true });
  };

  return (
    <div className="facturas-module">
      {mensajeExito && (
        <div className="exito-check-overlay">
          <div className="exito-check-card">
            <svg className="exito-check-circulo" viewBox="0 0 52 52">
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
          <p className="text-secondary mb-0 mt-1">Gestión de facturas emitidas en el sistema.</p>
        </div>
      </div>

      <div className="app-content pt-3">
        <div className="container-fluid">
          <div className="card card-primary card-outline">
            <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
              <h3 className="card-title">Listado de facturas</h3>
              <button type="button" className="btn btn-primary" onClick={abrirCrear}>
                <i className="bi bi-plus-lg me-1" />
                Nueva factura
              </button>
            </div>

            <div className="card-body">
              <div className="row g-2 mb-3">
                <div className="col-sm-8 col-md-6">
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-search" />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Buscar por número, CAI o cliente..."
                      value={buscar}
                      onChange={(e) => setBuscar(e.target.value)}
                    />
                    {buscar && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        title="Limpiar búsqueda"
                        onClick={() => setBuscar('')}
                      >
                        <i className="bi bi-x-lg" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="col-sm-4 col-md-3">
                  <select
                    className="form-select"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoFactura | '')}
                  >
                    <option value="">Todos los estados</option>
                    <option value="Emitida">Emitida</option>
                    <option value="Pagada">Pagada</option>
                    <option value="Anulada">Anulada</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <div className="table-responsive">
                <table className="table table-bordered align-middle mb-0">
                  <thead>
                    <tr>
                      <th>N° Factura</th>
                      <th>CAI</th>
                      <th>Cliente</th>
                      <th>Fecha emisión</th>
                      <th>Subtotal</th>
                      <th>ISV</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cargando ? (
                      <tr>
                        <td colSpan={9} className="text-center py-4">
                          <span className="spinner-border spinner-border-sm me-2" />
                          Cargando facturas...
                        </td>
                      </tr>
                    ) : facturas.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-secondary py-4">
                          No se encontraron facturas con los filtros aplicados.
                        </td>
                      </tr>
                    ) : (
                      facturas.map((factura) => (
                        <tr key={factura.id_factura}>
                          <td>{factura.numero_factura}</td>
                          <td>{factura.cai}</td>
                          <td>{factura.tercero_nombre ?? '—'}</td>
                          <td>{formatearFecha(factura.fecha_emision)}</td>
                          <td>{formatearMonto(factura.subtotal)}</td>
                          <td>{formatearMonto(factura.impuesto_isv)}</td>
                          <td><strong>{formatearMonto(factura.total)}</strong></td>
                          <td>
                            <span className={`badge ${factura.estado === 'Anulada' ? 'text-bg-danger' : factura.estado === 'Pagada' ? 'text-bg-success' : 'text-bg-warning'}`}>
                              {factura.estado}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-outline-secondary btn-sm me-2"
                              title="Editar"
                              onClick={() => abrirEditar(factura)}
                            >
                              <i className="bi bi-pencil" />
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${factura.estado === 'Anulada' ? 'btn-outline-success' : 'btn-outline-danger'}`}
                              title={factura.estado === 'Anulada' ? 'Reactivar' : 'Anular'}
                              onClick={() => setFacturaParaEstado(factura)}
                            >
                              <i className={`bi ${factura.estado === 'Anulada' ? 'bi-arrow-counterclockwise' : 'bi-x-circle'}`} />
                            </button>
                          </td>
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