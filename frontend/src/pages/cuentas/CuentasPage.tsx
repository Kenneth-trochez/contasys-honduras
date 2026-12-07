import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  actualizarCuenta,
  cambiarEstadoCuenta,
  crearCuenta,
  listarCuentas,
  obtenerCuenta,
  type Cuenta,
  type CuentaDetalle as CuentaDetalleTipo,
  type CuentaInput,
  type EstadoCuenta,
} from '../../api/cuentas';
import { useAuth } from '../../context/AuthContext';
import { mensajeDeError, puedeGestionar } from '../asientos/asientosUtil';
import CuentaDetalle from './CuentaDetalle';
import CuentaForm from './CuentaForm';
import { aplanarArbol, claseEstadoCuenta, construirArbol } from './cuentasUtil';

type Modo = 'lista' | 'crear' | 'editar' | 'detalle';

const TIPOS = ['Activo', 'Pasivo', 'Patrimonio', 'Ingreso', 'Gasto'];

const CuentasPage = () => {
  const { usuario } = useAuth();
  const puede = puedeGestionar(usuario?.rol?.nombre_rol);

  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [modo, setModo] = useState<Modo>('lista');
  const [seleccionada, setSeleccionada] = useState<CuentaDetalleTipo | null>(null);
  const [expandidas, setExpandidas] = useState<Set<number>>(new Set());
  const [buscar, setBuscar] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  const cargarDatos = useCallback(async (reiniciarArbol = false) => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const datos = await listarCuentas();
      setCuentas(datos);
      if (reiniciarArbol) {
        // Al entrar, se abren las cuentas de nivel 1 para ver también el nivel 2
        setExpandidas(new Set(datos.filter((c) => c.nivel === 1).map((c) => c.idCuenta)));
      }
    } catch (error) {
      setErrorCarga(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  }, []);

  // Carga inicial: abre las cuentas de nivel 1 para ver también el nivel 2.
  // cargarDatos se usa después para recargar tras guardar o cambiar el estado.
  useEffect(() => {
    let vigente = true;
    listarCuentas()
      .then((datos) => {
        if (!vigente) return;
        setCuentas(datos);
        setExpandidas(new Set(datos.filter((c) => c.nivel === 1).map((c) => c.idCuenta)));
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

  const hayFiltro = buscar.trim() !== '' || filtroTipo !== '' || filtroEstado !== '';

  const filas = useMemo(() => {
    const texto = buscar.trim().toLowerCase();
    const filtradas = cuentas.filter(
      (c) =>
        (filtroTipo === '' || c.tipoCuenta === filtroTipo) &&
        (filtroEstado === '' || c.estado === filtroEstado) &&
        (texto === '' ||
          c.codigo.toLowerCase().includes(texto) ||
          c.nombre.toLowerCase().includes(texto))
    );
    const arbol = construirArbol(filtradas);
    // Con filtros activos se muestran todas las coincidencias, sin plegar
    const abiertas = hayFiltro ? new Set(filtradas.map((c) => c.idCuenta)) : expandidas;
    return aplanarArbol(arbol, abiertas);
  }, [cuentas, buscar, filtroTipo, filtroEstado, hayFiltro, expandidas]);

  const alternar = (id: number) =>
    setExpandidas((previas) => {
      const nuevas = new Set(previas);
      if (nuevas.has(id)) nuevas.delete(id);
      else nuevas.add(id);
      return nuevas;
    });

  const volverALista = () => {
    setModo('lista');
    setSeleccionada(null);
    setErrorAccion(null);
  };

  const abrirDetalle = async (id: number) => {
    setErrorAccion(null);
    setMensaje(null);
    try {
      setSeleccionada(await obtenerCuenta(id));
      setModo('detalle');
    } catch (error) {
      setErrorAccion(mensajeDeError(error));
    }
  };

  const guardarNueva = async (datos: CuentaInput) => {
    setEnviando(true);
    setErrorAccion(null);
    setMensaje(null);
    try {
      await crearCuenta(datos);
      await cargarDatos();
      setMensaje('Cuenta creada correctamente.');
      setModo('lista');
    } catch (error) {
      setErrorAccion(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  const guardarEdicion = async (datos: CuentaInput) => {
    if (!seleccionada) return;
    setEnviando(true);
    setErrorAccion(null);
    setMensaje(null);
    try {
      await actualizarCuenta(seleccionada.idCuenta, datos);
      await cargarDatos();
      setSeleccionada(await obtenerCuenta(seleccionada.idCuenta));
      setMensaje('Cuenta actualizada correctamente.');
      setModo('detalle');
    } catch (error) {
      setErrorAccion(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  const cambiarEstado = async (estado: EstadoCuenta) => {
    if (!seleccionada) return;
    setEnviando(true);
    setErrorAccion(null);
    setMensaje(null);
    try {
      await cambiarEstadoCuenta(seleccionada.idCuenta, estado);
      await cargarDatos();
      setSeleccionada(await obtenerCuenta(seleccionada.idCuenta));
      setMensaje(
        estado === 'Inactivo' ? 'Cuenta desactivada correctamente.' : 'Cuenta activada correctamente.'
      );
    } catch (error) {
      setErrorAccion(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h4 mb-0">Catálogo de cuentas</h2>
        {modo === 'lista' && puede && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setErrorAccion(null);
              setMensaje(null);
              setModo('crear');
            }}
          >
            Nueva cuenta
          </button>
        )}
      </div>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}
      {errorAccion && (
        <div className="alert alert-danger" role="alert">
          {errorAccion}
        </div>
      )}

      {modo === 'crear' && (
        <CuentaForm cuentas={cuentas} enviando={enviando} onGuardar={guardarNueva} onCancelar={volverALista} />
      )}

      {modo === 'editar' && seleccionada && (
        <CuentaForm
          key={seleccionada.idCuenta}
          cuentaInicial={seleccionada}
          cuentas={cuentas}
          enviando={enviando}
          onGuardar={guardarEdicion}
          onCancelar={() => {
            setErrorAccion(null);
            setModo('detalle');
          }}
        />
      )}

      {modo === 'detalle' && seleccionada && (
        <CuentaDetalle
          cuenta={seleccionada}
          puedeGestionar={puede}
          enviando={enviando}
          onEditar={() => {
            setErrorAccion(null);
            setMensaje(null);
            setModo('editar');
          }}
          onCambiarEstado={cambiarEstado}
          onVolver={volverALista}
        />
      )}

      {modo === 'lista' && (
        <div className="card">
          <div className="card-body border-bottom">
            <div className="row g-2">
              <div className="col-md-5">
                <input
                  className="form-control"
                  placeholder="Buscar por código o nombre"
                  aria-label="Buscar cuenta"
                  value={buscar}
                  onChange={(e) => setBuscar(e.target.value)}
                />
              </div>
              <div className="col-6 col-md-2">
                <select
                  className="form-select"
                  aria-label="Filtrar por tipo"
                  value={filtroTipo}
                  onChange={(e) => setFiltroTipo(e.target.value)}
                >
                  <option value="">Todos los tipos</option>
                  {TIPOS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-6 col-md-2">
                <select
                  className="form-select"
                  aria-label="Filtrar por estado"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="">Todos los estados</option>
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>
              <div className="col-md-3 d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm flex-fill"
                  onClick={() => setExpandidas(new Set(cuentas.map((c) => c.idCuenta)))}
                  disabled={hayFiltro}
                >
                  Expandir todo
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm flex-fill"
                  onClick={() => setExpandidas(new Set())}
                  disabled={hayFiltro}
                >
                  Contraer todo
                </button>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Tipo</th>
                  <th>Naturaleza</th>
                  <th className="text-center">Movimientos</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cargando && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-4">
                      Cargando cuentas...
                    </td>
                  </tr>
                )}

                {!cargando && errorCarga && (
                  <tr>
                    <td colSpan={7} className="text-center py-4">
                      <div className="text-danger mb-2">{errorCarga}</div>
                      <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => void cargarDatos()}>
                        Reintentar
                      </button>
                    </td>
                  </tr>
                )}

                {!cargando && !errorCarga && filas.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-4">
                      {cuentas.length === 0
                        ? 'Aún no hay cuentas registradas.'
                        : 'Ninguna cuenta coincide con los filtros.'}
                    </td>
                  </tr>
                )}

                {!cargando &&
                  !errorCarga &&
                  filas.map(({ cuenta, profundidad, tieneHijos }) => {
                    const abierta = expandidas.has(cuenta.idCuenta);
                    return (
                      <tr key={cuenta.idCuenta} className={cuenta.estado === 'Inactivo' ? 'text-muted' : ''}>
                        <td style={{ paddingLeft: `${0.75 + profundidad * 1.5}rem`, whiteSpace: 'nowrap' }}>
                          {tieneHijos && !hayFiltro ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-link p-0 me-2 text-decoration-none"
                              onClick={() => alternar(cuenta.idCuenta)}
                              aria-label={abierta ? 'Contraer cuenta' : 'Expandir cuenta'}
                              aria-expanded={abierta}
                            >
                              {abierta ? '▾' : '▸'}
                            </button>
                          ) : (
                            <span className="d-inline-block me-2" style={{ width: '0.75rem' }} />
                          )}
                          {cuenta.codigo}
                        </td>
                        <td className={cuenta.aceptaMovimientos ? '' : 'fw-semibold'}>{cuenta.nombre}</td>
                        <td>{cuenta.tipoCuenta}</td>
                        <td>{cuenta.naturaleza}</td>
                        <td className="text-center">{cuenta.aceptaMovimientos ? 'Sí' : 'No'}</td>
                        <td>
                          <span className={`badge ${claseEstadoCuenta(cuenta.estado)}`}>{cuenta.estado}</span>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => void abrirDetalle(cuenta.idCuenta)}
                          >
                            Ver
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CuentasPage;