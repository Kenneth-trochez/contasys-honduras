import { useCallback, useEffect, useState } from 'react';
import {
  actualizarAsiento,
  cambiarEstadoAsiento,
  crearAsiento,
  listarAsientos,
} from '../../api/asientos';
import type { Asiento, AsientoInput, EstadoAsiento } from '../../api/asientos';
import { listarCuentas } from '../../api/cuentas';
import type { Cuenta } from '../../api/cuentas';
import { useAuth } from '../../context/AuthContext';
import AsientoDetalle from './AsientoDetalle';
import AsientoForm from './AsientoForm';
import {
  claseEstado,
  formatearMonto,
  mensajeDeError,
  puedeGestionar,
  totalDebe,
  totalHaber,
} from './asientosUtil';

const AsientosPage = () => {
  const { usuario } = useAuth();
  const gestiona = puedeGestionar(usuario?.rol?.nombre_rol);

  const [asientos, setAsientos] = useState<Asiento[]>([]);
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState(false);
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null);

  const cargarDatos = useCallback(async () => {
    try {
      const [listaAsientos, listaCuentas] = await Promise.all([listarAsientos(), listarCuentas()]);
      setAsientos(listaAsientos);
      setCuentas(listaCuentas);
      setErrorCarga(null);
    } catch (error) {
      setErrorCarga(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  }, []);

  // Carga inicial. cargarDatos se usa después para recargar tras guardar.
  useEffect(() => {
    let vigente = true;
    Promise.all([listarAsientos(), listarCuentas()])
      .then(([listaAsientos, listaCuentas]) => {
        if (!vigente) return;
        setAsientos(listaAsientos);
        setCuentas(listaCuentas);
      })
      .catch((error: unknown) => {
        if (vigente) setErrorCarga(mensajeDeError(error));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    if (!mensaje) return;
    const timeout = setTimeout(() => setMensaje(null), 2500);
    return () => clearTimeout(timeout);
  }, [mensaje]);

  const seleccionado = asientos.find((a) => a.idAsiento === seleccionadoId) ?? null;
  // Solo cuentas activas que aceptan movimientos
  const cuentasMovimiento = cuentas.filter((c) => c.estado === 'Activo' && Boolean(c.aceptaMovimientos));
  const enListado = !creando && !editando && seleccionado === null;

  const limpiarAvisos = () => {
    setErrorAccion(null);
    setMensaje(null);
  };

  const guardarNuevo = async (datos: AsientoInput) => {
    setEnviando(true);
    limpiarAvisos();
    try {
      await crearAsiento(datos);
      await cargarDatos();
      setCreando(false);
      setMensaje('Asiento registrado correctamente.');
    } catch (error) {
      setErrorAccion(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  const guardarEdicion = async (idAsiento: number, datos: AsientoInput) => {
    setEnviando(true);
    limpiarAvisos();
    try {
      await actualizarAsiento(idAsiento, datos);
      await cargarDatos();
      setEditando(false);
      setMensaje('Asiento actualizado correctamente.');
    } catch (error) {
      setErrorAccion(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  const cambiarEstado = async (idAsiento: number, estado: EstadoAsiento) => {
    setEnviando(true);
    limpiarAvisos();
    try {
      await cambiarEstadoAsiento(idAsiento, estado);
      await cargarDatos();
      setMensaje(`El asiento quedó en estado ${estado}.`);
    } catch (error) {
      setErrorAccion(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      {mensaje !== null && (
        <div className="exito-check-overlay">
          <div className="exito-check-card">
            <svg className="exito-check-circulo" viewBox="0 0 52 52">
              <circle className="exito-check-circulo-trazo" cx="26" cy="26" r="24" fill="none" />
              <path className="exito-check-marca" fill="none" d="M14 27l7 7 16-16" />
            </svg>
            <p className="exito-check-texto mb-0">{mensaje}</p>
          </div>
        </div>
      )}

      <div className="app-content-header">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <h3 className="mb-0">Asientos contables</h3>
          {enListado && gestiona && !cargando && errorCarga === null && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                limpiarAvisos();
                setCreando(true);
              }}
            >
              <i className="bi bi-plus-lg me-1" />
              Nuevo asiento
            </button>
          )}
        </div>
      </div>

      <div className="app-content">
        <div className="container-fluid">
          {errorAccion !== null && <div className="alert alert-danger">{errorAccion}</div>}

          {cargando && (
            <div className="text-center py-5">
              <div className="spinner-border" role="status" />
              <div className="mt-2">Cargando asientos...</div>
            </div>
          )}

          {!cargando && errorCarga !== null && (
            <div className="alert alert-danger">
              <div className="mb-2">No se pudieron cargar los asientos: {errorCarga}</div>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => {
                  setCargando(true);
                  void cargarDatos();
                }}
              >
                Reintentar
              </button>
            </div>
          )}

          {!cargando && errorCarga === null && (
            <>
              {creando && (
                <AsientoForm
                  cuentas={cuentasMovimiento}
                  enviando={enviando}
                  onGuardar={(datos) => void guardarNuevo(datos)}
                  onCancelar={() => {
                    limpiarAvisos();
                    setCreando(false);
                  }}
                />
              )}

              {editando && seleccionado !== null && (
                <AsientoForm
                  asientoInicial={seleccionado}
                  cuentas={cuentasMovimiento}
                  enviando={enviando}
                  onGuardar={(datos) => void guardarEdicion(seleccionado.idAsiento, datos)}
                  onCancelar={() => {
                    limpiarAvisos();
                    setEditando(false);
                  }}
                />
              )}

              {!creando && !editando && seleccionado !== null && (
                <AsientoDetalle
                  asiento={seleccionado}
                  cuentas={cuentas}
                  puedeGestionar={gestiona}
                  ocupado={enviando}
                  onVolver={() => {
                    limpiarAvisos();
                    setSeleccionadoId(null);
                  }}
                  onEditar={() => {
                    limpiarAvisos();
                    setEditando(true);
                  }}
                  onCambiarEstado={(estado) => void cambiarEstado(seleccionado.idAsiento, estado)}
                />
              )}

              {enListado && (
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">Libro diario</h3>
                  </div>

                  <div className="card-body table-responsive p-0">
                    <table className="table table-hover text-nowrap mb-0">
                      <thead>
                        <tr>
                          <th>Número</th>
                          <th>Fecha</th>
                          <th>Concepto</th>
                          <th className="text-end">Total Debe</th>
                          <th className="text-end">Total Haber</th>
                          <th>Estado</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {asientos.length === 0 && (
                          <tr>
                            <td colSpan={7} className="text-center text-body-secondary py-4">
                              No hay asientos registrados.
                            </td>
                          </tr>
                        )}
                        {asientos.map((asiento) => (
                          <tr key={asiento.idAsiento}>
                            <td>{asiento.numeroAsiento}</td>
                            <td>{asiento.fechaAsiento.slice(0, 10)}</td>
                            <td>{asiento.concepto}</td>
                            <td className="text-end">{formatearMonto(totalDebe(asiento))}</td>
                            <td className="text-end">{formatearMonto(totalHaber(asiento))}</td>
                            <td>
                              <span className={`badge ${claseEstado(asiento.estado)}`}>
                                {asiento.estado}
                              </span>
                            </td>
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => {
                                  limpiarAvisos();
                                  setSeleccionadoId(asiento.idAsiento);
                                }}
                              >
                                <i className="bi bi-eye me-1" />
                                Ver
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default AsientosPage;