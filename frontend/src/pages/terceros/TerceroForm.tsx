import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  obtenerTercero,
  crearTercero,
  actualizarTercero,
  type TerceroInput,
  type EstadoTercero,
} from '../../api/terceros';
import { Save, ArrowLeft, Building2, Mail, Phone, MapPin } from '../../components/Icons';
import { ApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { puedeEditarTerceros } from '../../utils/sesion';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Largos de las columnas de la tabla terceros (modelo Tercero del backend).
const LARGO_MAXIMO = { nombre_razon_social: 150, rtn: 20, telefono: 20, email: 100 } as const;

// Quita espacios y envía null si el campo queda vacío (no se envían cadenas de solo espacios).
const textoOpcional = (valor?: string | null): string | null => valor?.trim() || null;

export function FormularioTercero() {
  const { id } = useParams<{ id: string }>();
  const esEditar = Boolean(id);
  const navigate = useNavigate();
  const [tercero, setTercero] = useState<TerceroInput>({
    tipo_tercero: 'Cliente',
    nombre_razon_social: '',
    rtn: '',
    telefono: '',
    email: '',
    direccion: '',
    estado: 'Activo',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const { usuario } = useAuth();
  const sinPermisoEdicion = esEditar && !puedeEditarTerceros(usuario);

  useEffect(() => {
    if (!esEditar || !id || sinPermisoEdicion) return;
    let vigente = true;
    const cargar = async () => {
      setLoading(true);
      setServerError('');
      try {
        const t = await obtenerTercero(Number(id));
        if (!vigente) return;
        setTercero({
          tipo_tercero: t.tipo_tercero,
          nombre_razon_social: t.nombre_razon_social,
          rtn: t.rtn ?? '',
          telefono: t.telefono ?? '',
          email: t.email ?? '',
          direccion: t.direccion ?? '',
          estado: t.estado,
        });
      } catch (err: unknown) {
        if (vigente) setServerError(err instanceof Error ? err.message : 'No se pudo cargar el tercero.');
      } finally {
        if (vigente) setLoading(false);
      }
    };
    void cargar();
    return () => {
      vigente = false;
    };
  }, [esEditar, id, sinPermisoEdicion]);

  const setField = (k: keyof TerceroInput, v: string) => {
    setTercero((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) {
      setErrors((prev) => {
        const n = { ...prev };
        delete n[k];
        return n;
      });
    }
  };

  const validar = (): boolean => {
    const n: Record<string, string> = {};
    const nombre = tercero.nombre_razon_social?.trim() ?? '';
    const email = tercero.email?.trim() ?? '';
    if (!nombre) {
      n.nombre_razon_social = 'El nombre o razón social es obligatorio';
    } else if (nombre.length > LARGO_MAXIMO.nombre_razon_social) {
      n.nombre_razon_social = `Máximo ${LARGO_MAXIMO.nombre_razon_social} caracteres`;
    }
    if (email && !EMAIL_REGEX.test(email)) {
      n.email = 'El correo electrónico no tiene un formato válido';
    } else if (email.length > LARGO_MAXIMO.email) {
      n.email = `Máximo ${LARGO_MAXIMO.email} caracteres`;
    }
    if ((tercero.rtn?.trim() ?? '').length > LARGO_MAXIMO.rtn) {
      n.rtn = `Máximo ${LARGO_MAXIMO.rtn} caracteres`;
    }
    if ((tercero.telefono?.trim() ?? '').length > LARGO_MAXIMO.telefono) {
      n.telefono = `Máximo ${LARGO_MAXIMO.telefono} caracteres`;
    }
    setErrors(n);
    return Object.keys(n).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setServerError('');
    if (!validar()) return;

    setSaving(true);
    try {
      const payload: TerceroInput = {
        tipo_tercero: tercero.tipo_tercero,
        nombre_razon_social: tercero.nombre_razon_social.trim(),
        rtn: textoOpcional(tercero.rtn),
        telefono: textoOpcional(tercero.telefono),
        email: textoOpcional(tercero.email),
        direccion: textoOpcional(tercero.direccion),
      };
      if (!esEditar) {
        payload.estado = 'Activo';
      } else {
        payload.estado = tercero.estado;
      }

      if (esEditar && id) {
        await actualizarTercero(Number(id), payload);
      } else {
        await crearTercero(payload);
      }

      const nombre = payload.nombre_razon_social;
      navigate('/terceros', {
        state: { exito: esEditar ? `Tercero «${nombre}» actualizado correctamente.` : `Tercero «${nombre}» creado correctamente.` },
      });
    } catch (err: unknown) {
      const errores = err instanceof ApiError && err.errors?.length ? err.errors.join('. ') : '';
      setServerError(errores || (err instanceof Error ? err.message : 'Error al guardar el tercero.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading">Cargando información del tercero...</div>;

  if (sinPermisoEdicion) {
    return (
      <div className="terceros-module page">
        <div className="container">
          <div className="alert alert-warning" role="alert">
            Tu rol no tiene permiso para editar terceros. Solo el administrador y el contador pueden hacerlo.
          </div>
          <Link to="/terceros" className="btn btn-outline">
            <ArrowLeft size={16} strokeWidth={1.5} /> Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="terceros-module page">
      <div className="container">
        <div className="page-header">
          <Link to="/terceros" className="btn btn-outline">
            <ArrowLeft size={16} strokeWidth={1.5} /> Volver
          </Link>
          <h1 className="page-title">
            {esEditar ? 'Editar tercero' : 'Nuevo tercero'}
          </h1>
        </div>

        {serverError && (
          <div className="alert alert-danger" role="alert">{serverError}</div>
        )}

        <div className="card">
          <div className="card-body">
            <form onSubmit={handleSubmit} className="form-grid" noValidate>
              <div className="field-row">
                <div className="field">
                  <span>Tipo de tercero</span>
                  <select
                    className="input select"
                    value={tercero.tipo_tercero}
                    onChange={(e) => setField('tipo_tercero', e.target.value)}
                  >
                    <option value="Cliente">Cliente</option>
                    <option value="Proveedor">Proveedor</option>
                    <option value="Ambos">Ambos</option>
                  </select>
                </div>
              </div>
              <div className="field-row form-full">
                <div className="field">
                  <span>
                    Nombre o razón social{' '}
                    <span className="text-danger-emphasis">*</span>
                  </span>
                  <input
                    className={`input ${errors.nombre_razon_social ? 'error' : ''}`}
                    placeholder="Comercial La Esperanza"
                    value={tercero.nombre_razon_social}
                    onChange={(e) => setField('nombre_razon_social', e.target.value)}
                  />
                  {errors.nombre_razon_social && (
                    <p className="error-text">{errors.nombre_razon_social}</p>
                  )}
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <span>RTN</span>
                  <div className="input-group">
                    <Building2 size={16} strokeWidth={1.5} />
                    <input
                      className="input"
                      placeholder="0801-1999-12345"
                      value={tercero.rtn ?? ''}
                      maxLength={LARGO_MAXIMO.rtn}
                      onChange={(e) => setField('rtn', e.target.value)}
                    />
                  </div>
                  {errors.rtn && <p className="error-text">{errors.rtn}</p>}
                  <p className="form-text text-body-secondary mb-0" style={{ fontSize: '0.75rem' }}>
                    El RTN debe ser único si se proporciona.
                  </p>
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <span>Teléfono</span>
                  <div className="input-group">
                    <Phone size={16} strokeWidth={1.5} />
                    <input
                      className="input"
                      placeholder="9876-5432"
                      value={tercero.telefono ?? ''}
                      maxLength={LARGO_MAXIMO.telefono}
                      onChange={(e) => setField('telefono', e.target.value)}
                    />
                  </div>
                  {errors.telefono && <p className="error-text">{errors.telefono}</p>}
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <span>Correo electrónico</span>
                  <div className="input-group">
                    <Mail size={16} strokeWidth={1.5} />
                    <input
                      className={`input ${errors.email ? 'error' : ''}`}
                      placeholder="contacto@example.com"
                      value={tercero.email ?? ''}
                      onChange={(e) => setField('email', e.target.value)}
                    />
                  </div>
                  {errors.email && <p className="error-text">{errors.email}</p>}
                </div>
              </div>
              <div className="field-row form-full">
                <div className="field">
                  <span>Dirección</span>
                  <div className="input-group">
                    <MapPin size={16} strokeWidth={1.5} />
                    <input
                      className="input"
                      placeholder="Tegucigalpa, Honduras"
                      value={tercero.direccion ?? ''}
                      onChange={(e) => setField('direccion', e.target.value)}
                    />
                  </div>
                </div>
              </div>
              {esEditar && (
                <div className="field-row">
                  <div className="field">
                    <span>Estado</span>
                    <select
                      className="input select"
                      value={tercero.estado}
                      onChange={(e) =>
                        setField('estado', e.target.value as EstadoTercero)
                      }
                    >
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>
              )}
              <div className="form-actions form-full">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  <Save size={16} strokeWidth={1.5} />
                  {saving
                    ? 'Guardando...'
                    : esEditar
                    ? 'Actualizar'
                    : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
