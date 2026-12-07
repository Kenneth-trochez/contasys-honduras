import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alerta from '../../components/Alerta';
import {
  listarTerceros,
  type Tercero,
} from '../../api/terceros';
import { Search, Edit, Plus } from '../../components/Icons';
import { useAuth } from '../../context/AuthContext';
import { puedeEditarTerceros } from '../../utils/sesion';

const TIPO_OPTIONS: ('Cliente' | 'Proveedor')[] = [
  'Cliente',
  'Proveedor',
];
const ESTADO_OPTIONS: ('Activo' | 'Inactivo')[] = ['Activo', 'Inactivo'];

export function ListadoTerceros() {
  const { usuario } = useAuth();
  // Crear lo puede hacer también el auxiliar contable; editar y cambiar el estado, no (routes/terceros.ts).
  const puedeEditar = puedeEditarTerceros(usuario);
  // Mensaje que deja el formulario al guardar (navigate con state), como en Productos.
  const exito = (useLocation().state as { exito?: string } | null)?.exito ?? '';
  const [terceros, setTerceros] = useState<Tercero[]>([]);
  const [filtros, setFiltros] = useState<{
    tipo: string;
    estado: string;
    buscar: string;
  }>({ tipo: '', estado: '', buscar: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;
    listarTerceros({
      tipo: filtros.tipo || undefined,
      estado: filtros.estado || undefined,
      buscar: filtros.buscar || undefined,
    })
      .then((data) => {
        if (!vigente) return;
        setTerceros(data);
        setError('');
      })
      .catch((err: unknown) => {
        if (vigente) setError(err instanceof Error ? err.message : 'No se pudo cargar el listado de terceros.');
      })
      .finally(() => {
        if (vigente) setLoading(false);
      });
    return () => {
      vigente = false;
    };
  }, [filtros.tipo, filtros.estado, filtros.buscar]);

  const cambiarFiltro = (cambio: Partial<typeof filtros>) => {
    setLoading(true);
    setFiltros((actual) => ({ ...actual, ...cambio }));
  };

  const estadoBadge = (estado: string) => (
    <span className={`badge badge-${estado.toLowerCase()}`}>{estado}</span>
  );

  const tipoBadge = (tipo: string) => (
    <span className={`badge badge-${tipo.toLowerCase()}`}>{tipo}</span>
  );

  return (
    <div className="terceros-module page">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Terceros</h1>
            <p className="page-sub">Gestión de clientes y proveedores</p>
          </div>
          <Link to="/terceros/nuevo" className="btn btn-primary">
            <Plus size={16} strokeWidth={1.5} /> Nuevo tercero
          </Link>
        </div>

        <Alerta variante="success" mensaje={exito} />
        {loading && <div className="alert alert-info" role="status">Cargando terceros...</div>}

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <div className="filters">
          <div className="field">
            <span>Tipo</span>
            <select
              className="input select"
              value={filtros.tipo}
              onChange={(e) =>
                cambiarFiltro({ tipo: e.target.value })
              }
            >
              <option value="">Todos</option>
              {TIPO_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <span>Estado</span>
            <select
              className="input select"
              value={filtros.estado}
              onChange={(e) =>
                cambiarFiltro({ estado: e.target.value })
              }
            >
              <option value="">Todos</option>
              {ESTADO_OPTIONS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div className="input-group" style={{ flex: 1, maxWidth: 360 }}>
            <Search size={16} strokeWidth={1.5} />
            <input
              className="input"
              placeholder="Buscar por nombre o razón social..."
              value={filtros.buscar}
              onChange={(e) =>
                cambiarFiltro({ buscar: e.target.value })
              }
            />
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>ID</th>
                    <th>Tipo</th>
                    <th>Nombre / Razón social</th>
                    <th style={{ width: 140 }}>RTN</th>
                    <th style={{ width: 130 }}>Teléfono</th>
                    <th style={{ width: 170 }}>Correo</th>
                    <th style={{ width: 100 }}>Estado</th>
                    {puedeEditar && <th style={{ width: 170 }}>Acciones</th>}
                  </tr>
                </thead>
                <tbody>
                  {terceros.length === 0 ? (
                    <tr>
                      <td colSpan={puedeEditar ? 8 : 7} className="empty">
                        {loading ? 'Cargando terceros...' : 'No se encontraron terceros.'}
                      </td>
                    </tr>
                  ) : (
                    terceros.map((t) => (
                      <tr key={t.id_tercero}>
                        <td>#{t.id_tercero}</td>
                        <td>{tipoBadge(t.tipo_tercero)}</td>
                        <td>{t.nombre_razon_social}</td>
                        <td>{t.rtn ?? '—'}</td>
                        <td>{t.telefono ?? '—'}</td>
                        <td>{t.email ?? '—'}</td>
                        <td>{estadoBadge(t.estado)}</td>
                        {puedeEditar && (
                          <td className="actions">
                            <Link
                              to={`/terceros/${t.id_tercero}/editar`}
                              className="btn btn-outline btn-sm"
                              title="Editar"
                              aria-label={`Editar ${t.nombre_razon_social}`}
                            >
                              <Edit size={16} strokeWidth={1.5} />
                            </Link>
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
  );
}

