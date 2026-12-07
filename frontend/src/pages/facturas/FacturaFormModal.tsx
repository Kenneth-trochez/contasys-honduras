import { useEffect, useMemo, useState } from 'react';

import { listarProductos } from '../../api/productos';
import { listarTerceros, type Tercero } from '../../api/terceros';
import type { Producto } from '../../types/productos';
import { obtenerFactura } from '../../api/facturas';
import type { Factura, FacturaInput } from '../../types/facturas';

interface Props {
  factura: Factura | null;
  onCerrar: () => void;
  onGuardar: (datos: FacturaInput) => Promise<void>;
}

// Línea del formulario: un producto del inventario o un servicio (sin producto).
interface LineaForm {
  clave: number;
  idProducto: string; // '' = servicio sin producto
  descripcion: string;
  cantidad: string;
  precio: string;
}

type Errores = Record<string, string>;

// Largos de las columnas (modelos Factura y DetalleFactura).
const MAX_NUMERO = 30;
const MAX_CAI = 50;
const MAX_DESCRIPCION = 255;

let siguienteClave = 1;
const lineaVacia = (): LineaForm => ({ clave: siguienteClave++, idProducto: '', descripcion: '', cantidad: '1', precio: '' });

// Fecha local de hoy como AAAA-MM-DD (sin pasar por UTC, que en Honduras cambia el día).
const hoyLocal = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const esNumeroPositivo = (valor: string): boolean => valor.trim() !== '' && Number.isFinite(Number(valor)) && Number(valor) > 0;

const FacturaFormModal = ({ factura, onCerrar, onGuardar }: Props) => {
  const esEdicion = factura !== null;

  const [idTercero, setIdTercero] = useState(factura ? String(factura.id_tercero) : '');
  const [numeroFactura, setNumeroFactura] = useState(factura?.numero_factura ?? '');
  const [cai, setCai] = useState(factura?.cai ?? '');
  const [fechaEmision, setFechaEmision] = useState(factura ? factura.fecha_emision.slice(0, 10) : hoyLocal());
  const [lineas, setLineas] = useState<LineaForm[]>(() => [lineaVacia()]);

  const [clientes, setClientes] = useState<Tercero[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [errorDatos, setErrorDatos] = useState('');

  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Catálogos para los selectores y, al editar, las líneas guardadas de la factura.
  useEffect(() => {
    let vigente = true;
    Promise.all([
      listarTerceros(),
      listarProductos({ q: '', estado: 'Activo' }),
      factura ? obtenerFactura(factura.id_factura) : Promise.resolve(null),
    ])
      .then(([terceros, listaProductos, completa]) => {
        if (!vigente) return;
        setClientes(
          terceros.filter(
            (t) => (t.tipo_tercero === 'Cliente' || t.tipo_tercero === 'Ambos') && (t.estado === 'Activo' || t.id_tercero === factura?.id_tercero),
          ),
        );
        setProductos(listaProductos);
        if (completa?.detalles?.length) {
          setLineas(
            completa.detalles.map((d) => ({
              clave: siguienteClave++,
              idProducto: d.id_producto ? String(d.id_producto) : '',
              descripcion: d.descripcion_item,
              cantidad: String(Number(d.cantidad)),
              precio: String(Number(d.precio_unitario)),
            })),
          );
        }
      })
      .catch((err: unknown) => {
        if (vigente) setErrorDatos(err instanceof Error ? err.message : 'No se pudieron cargar los clientes y productos.');
      })
      .finally(() => {
        if (vigente) setCargandoDatos(false);
      });
    return () => {
      vigente = false;
    };
  }, [factura]);

  const productoPorId = useMemo(() => new Map(productos.map((p) => [String(p.idProducto), p])), [productos]);

  const cambiarLinea = (clave: number, cambios: Partial<LineaForm>) =>
    setLineas((actuales) => actuales.map((l) => (l.clave === clave ? { ...l, ...cambios } : l)));

  // Al elegir un producto se usan su nombre y su precio de venta.
  const elegirProducto = (clave: number, idProducto: string) => {
    const producto = productoPorId.get(idProducto);
    cambiarLinea(clave, producto ? { idProducto, descripcion: producto.nombreProducto, precio: String(Number(producto.precioVenta)) } : { idProducto: '', descripcion: '', precio: '' });
  };

  const validar = (): Errores => {
    const e: Errores = {};
    if (!idTercero) e.cliente = 'Selecciona el cliente.';
    if (!esEdicion) {
      const numero = numeroFactura.trim();
      if (!numero) e.numero = 'Escribe el número de la factura.';
      else if (numero.length > MAX_NUMERO) e.numero = `Máximo ${MAX_NUMERO} caracteres.`;
    }
    const caiLimpio = cai.trim();
    if (!caiLimpio) e.cai = 'Escribe el CAI autorizado por el SAR.';
    else if (caiLimpio.length > MAX_CAI) e.cai = `Máximo ${MAX_CAI} caracteres.`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaEmision)) e.fecha = 'Elige la fecha de emisión.';
    else if (fechaEmision > hoyLocal()) e.fecha = 'La fecha de emisión no puede ser posterior a hoy.';

    lineas.forEach((l, i) => {
      const n = i + 1;
      const producto = productoPorId.get(l.idProducto);
      if (!l.idProducto && !l.descripcion.trim()) e[`desc-${l.clave}`] = `Línea ${n}: elige un producto o describe el servicio.`;
      else if (l.descripcion.trim().length > MAX_DESCRIPCION) e[`desc-${l.clave}`] = `Línea ${n}: máximo ${MAX_DESCRIPCION} caracteres.`;
      if (!esNumeroPositivo(l.cantidad)) e[`cant-${l.clave}`] = `Línea ${n}: la cantidad debe ser mayor que 0.`;
      else if (producto && Number(l.cantidad) > Number(producto.stockActual) && !esEdicion)
        e[`cant-${l.clave}`] = `Línea ${n}: stock insuficiente (disponible: ${Number(producto.stockActual)}).`;
      if (!esNumeroPositivo(l.precio)) e[`precio-${l.clave}`] = `Línea ${n}: el precio debe ser mayor que 0.`;
    });
    return e;
  };

  const guardar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (guardando) return;
    setErrorServidor('');
    const encontrados = validar();
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setGuardando(true);
    try {
      await onGuardar({
        id_tercero: Number(idTercero),
        numero_factura: esEdicion ? undefined : numeroFactura.trim(),
        cai: cai.trim(),
        fecha_emision: fechaEmision,
        detalles: lineas.map((l) => ({
          ...(l.idProducto ? { id_producto: Number(l.idProducto) } : {}),
          descripcion_item: l.descripcion.trim() || productoPorId.get(l.idProducto)?.nombreProducto || '',
          cantidad: Number(l.cantidad),
          precio_unitario: Number(l.precio),
        })),
      });
    } catch (err: unknown) {
      setErrorServidor(err instanceof Error ? err.message : 'No se pudo guardar la factura.');
    } finally {
      setGuardando(false);
    }
  };

  const errorDe = (clave: string) => errores[clave];
  const erroresDeLineas = lineas.flatMap((l) => [errores[`desc-${l.clave}`], errores[`cant-${l.clave}`], errores[`precio-${l.clave}`]]).filter(Boolean);

  return (
    <div className="modal d-block facturas-modal" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="factura-titulo">
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <form className="modal-content" onSubmit={guardar} noValidate>
          <div className="modal-header">
            <h5 className="modal-title" id="factura-titulo">{esEdicion ? `Editar factura ${factura.numero_factura}` : 'Nueva factura'}</h5>
            <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCerrar} disabled={guardando} />
          </div>

          <div className="modal-body">
            {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}
            {errorDatos && <div className="alert alert-warning" role="alert">{errorDatos}</div>}

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="factura-cliente">Cliente <span className="text-danger-emphasis">*</span></label>
                <select
                  id="factura-cliente"
                  className={`form-select ${errorDe('cliente') ? 'is-invalid' : ''}`}
                  value={idTercero}
                  disabled={cargandoDatos}
                  onChange={(e) => setIdTercero(e.target.value)}
                >
                  <option value="">{cargandoDatos ? 'Cargando clientes...' : 'Selecciona un cliente'}</option>
                  {clientes.map((c) => (
                    <option key={c.id_tercero} value={c.id_tercero}>
                      {c.nombre_razon_social}{c.rtn ? ` (RTN ${c.rtn})` : ''}
                    </option>
                  ))}
                </select>
                <div className="invalid-feedback">{errorDe('cliente')}</div>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="factura-fecha">Fecha de emisión <span className="text-danger-emphasis">*</span></label>
                <input
                  id="factura-fecha"
                  type="date"
                  className={`form-control ${errorDe('fecha') ? 'is-invalid' : ''}`}
                  value={fechaEmision}
                  max={hoyLocal()}
                  onChange={(e) => setFechaEmision(e.target.value)}
                />
                <div className="invalid-feedback">{errorDe('fecha')}</div>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="factura-numero">N.º de factura <span className="text-danger-emphasis">*</span></label>
                <input
                  id="factura-numero"
                  className={`form-control ${errorDe('numero') ? 'is-invalid' : ''}`}
                  value={numeroFactura}
                  maxLength={MAX_NUMERO}
                  placeholder="Ej: 000-001-01-00000001"
                  disabled={esEdicion}
                  onChange={(e) => setNumeroFactura(e.target.value)}
                />
                <div className="invalid-feedback">{errorDe('numero')}</div>
                {esEdicion && <div className="form-text">El número de factura no se puede cambiar.</div>}
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="factura-cai">CAI <span className="text-danger-emphasis">*</span></label>
                <input
                  id="factura-cai"
                  className={`form-control ${errorDe('cai') ? 'is-invalid' : ''}`}
                  value={cai}
                  maxLength={MAX_CAI}
                  placeholder="CAI autorizado por el SAR"
                  onChange={(e) => setCai(e.target.value)}
                />
                <div className="invalid-feedback">{errorDe('cai')}</div>
              </div>
            </div>

            <h6 className="mt-4 mb-2">Detalle</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-2 facturas-lineas">
                <thead>
                  <tr>
                    <th>Producto o servicio</th>
                    <th style={{ width: '7rem' }}>Cantidad</th>
                    <th style={{ width: '9rem' }}>Precio unitario (L)</th>
                    <th style={{ width: '3rem' }}><span className="visually-hidden">Quitar</span></th>
                  </tr>
                </thead>
                <tbody>
                  {lineas.map((l, i) => {
                    const producto = productoPorId.get(l.idProducto);
                    return (
                      <tr key={l.clave}>
                        <td>
                          <select
                            className="form-select form-select-sm mb-1"
                            aria-label={`Producto de la línea ${i + 1}`}
                            value={l.idProducto}
                            disabled={cargandoDatos}
                            onChange={(e) => elegirProducto(l.clave, e.target.value)}
                          >
                            <option value="">Servicio (sin producto)</option>
                            {productos.map((p) => (
                              <option key={p.idProducto} value={p.idProducto}>
                                {p.codigoProducto} - {p.nombreProducto} (stock {Number(p.stockActual)})
                              </option>
                            ))}
                          </select>
                          {!l.idProducto && (
                            <input
                              className={`form-control form-control-sm ${errorDe(`desc-${l.clave}`) ? 'is-invalid' : ''}`}
                              aria-label={`Descripción del servicio de la línea ${i + 1}`}
                              placeholder="Descripción del servicio"
                              maxLength={MAX_DESCRIPCION}
                              value={l.descripcion}
                              onChange={(e) => cambiarLinea(l.clave, { descripcion: e.target.value })}
                            />
                          )}
                          {producto && <div className="form-text mt-0">Precio de venta: L {Number(producto.precioVenta).toFixed(2)}</div>}
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            className={`form-control form-control-sm ${errorDe(`cant-${l.clave}`) ? 'is-invalid' : ''}`}
                            aria-label={`Cantidad de la línea ${i + 1}`}
                            value={l.cantidad}
                            onChange={(e) => cambiarLinea(l.clave, { cantidad: e.target.value })}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={`form-control form-control-sm ${errorDe(`precio-${l.clave}`) ? 'is-invalid' : ''}`}
                            aria-label={`Precio unitario de la línea ${i + 1}`}
                            value={l.precio}
                            onChange={(e) => cambiarLinea(l.clave, { precio: e.target.value })}
                          />
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            title="Quitar línea"
                            aria-label={`Quitar la línea ${i + 1}`}
                            disabled={lineas.length === 1}
                            onClick={() => setLineas((actuales) => actuales.filter((x) => x.clave !== l.clave))}
                          >
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {erroresDeLineas.length > 0 && (
              <div className="alert alert-warning py-2" role="alert">
                <ul className="mb-0 ps-3">{erroresDeLineas.map((m) => <li key={m}>{m}</li>)}</ul>
              </div>
            )}
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setLineas((actuales) => [...actuales, lineaVacia()])}>
              <i className="bi bi-plus-lg me-1" aria-hidden="true" />Agregar línea
            </button>
            <p className="form-text mb-0 mt-3">
              El subtotal, el ISV (15 %) y el total los calcula el sistema al guardar. Los productos descuentan su stock del inventario.
            </p>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onCerrar} disabled={guardando}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={guardando || cargandoDatos}>
              {guardando ? (<><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Guardando...</>) : 'Guardar factura'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FacturaFormModal;
