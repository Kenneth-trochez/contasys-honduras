import { useEffect, useState } from 'react';
import client from '../../api/client';
import type { Factura, FacturaInput } from './facturas.types';

interface Props {
  factura: Factura | null;
  onCerrar: () => void;
  onGuardar: (datos: FacturaInput) => Promise<void>;
}

interface ProductoOpcion {
  id_producto: number;
  nombre?: string;
  descripcion?: string;
  precio?: number;
  precio_venta?: number;
}

const FacturaFormModal = ({ factura, onCerrar, onGuardar }: Props) => {
  const [idTercero, setIdTercero] = useState('');
  const [numeroFactura, setNumeroFactura] = useState('');
  const [cai, setCai] = useState('');
  const [fechaEmision, setFechaEmision] = useState('');
  const [subtotal, setSubtotal] = useState('');
  const [impuestoIsv, setImpuestoIsv] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const [productos, setProductos] = useState<ProductoOpcion[]>([]);
  const [idProducto, setIdProducto] = useState('');
  const [cantidad, setCantidad] = useState('1');

  useEffect(() => {
    if (factura) {
      setIdTercero(String(factura.id_tercero));
      setNumeroFactura(factura.numero_factura);
      setCai(factura.cai);
      setFechaEmision(factura.fecha_emision.slice(0, 10));
      setSubtotal(String(factura.subtotal));
      setImpuestoIsv(String(factura.impuesto_isv));
    } else {
      setIdTercero('');
      setNumeroFactura('');
      setCai('');
      setFechaEmision(new Date().toISOString().slice(0, 10));
      setSubtotal('');
      setImpuestoIsv('');
    }
    setError('');
    setIdProducto('');
    setCantidad('1');
  }, [factura]);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const { data } = await client.get<any>('/productos');
        const lista = Array.isArray(data) ? data : data.productos ?? data.data ?? [];
        setProductos(lista);
      } catch {
        setProductos([]);
      }
    };
    cargarProductos();
  }, []);

  const cambiarSubtotal = (valor: string) => {
    setSubtotal(valor);
    const sub = Number(valor) || 0;
    setImpuestoIsv((sub * 0.15).toFixed(2));
  };

  const totalCalculado = (Number(subtotal) || 0) + (Number(impuestoIsv) || 0);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!idTercero || !subtotal) {
      setError('El cliente y el subtotal son obligatorios.');
      return;
    }

    const sub = Number(subtotal);
    const cant = Number(cantidad) || 1;

    const productoElegido = productos.find((p) => String(p.id_producto) === String(idProducto));
    const detalles = productoElegido
      ? [
          {
            id_producto: productoElegido.id_producto,
            descripcion_item: productoElegido.nombre || productoElegido.descripcion || 'Producto',
            cantidad: cant,
            precio_unitario: cant > 0 ? Number((sub / cant).toFixed(2)) : sub,
          },
        ]
      : [
          {
            descripcion_item: 'Servicios Profesionales',
            cantidad: 1,
            precio_unitario: sub,
          },
        ];

    setGuardando(true);
    try {
      await onGuardar({
        id_tercero: Number(idTercero),
        id_usuario_emisor: 1,
        numero_factura: numeroFactura || `000-001-01-${Date.now().toString().slice(-8)}`,
        cai: cai || '3A8F2C-981D2E-734B90-112233',
        fecha_emision: fechaEmision || undefined,
        // CORREGIDO - ya NO mandamos subtotal, impuesto_isv ni total, el backend los calcula solo
        detalles,
      } as FacturaInput);
    } catch (err: any) {
      setError(err?.message || 'No se pudo guardar la factura.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="modal d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <form onSubmit={guardar}>
            <div className="modal-header">
              <h5 className="modal-title">{factura ? 'Editar factura' : 'Nueva factura'}</h5>
              <button type="button" className="btn-close" onClick={onCerrar} />
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-danger">{error}</div>}

              <div className="mb-3">
                <label className="form-label">ID Cliente (Tercero) *</label>
                <input type="number" className="form-control" value={idTercero} onChange={(e) => setIdTercero(e.target.value)} placeholder="Ej: 1" />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">N° Factura</label>
                  <input type="text" className="form-control" value={numeroFactura} onChange={(e) => setNumeroFactura(e.target.value)} placeholder="Se genera automático si lo dejás vacío" />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Fecha emisión</label>
                  <input type="date" className="form-control" value={fechaEmision} onChange={(e) => setFechaEmision(e.target.value)} />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">CAI</label>
                <input type="text" className="form-control" value={cai} onChange={(e) => setCai(e.target.value)} placeholder="CAI de la factura" />
              </div>

              <div className="row">
                <div className="col-md-8 mb-3">
                  <label className="form-label">Producto (opcional)</label>
                  <select className="form-select" value={idProducto} onChange={(e) => setIdProducto(e.target.value)}>
                    <option value="">Servicios Profesionales (sin producto)</option>
                    {productos.map((p) => (
                      <option key={p.id_producto} value={p.id_producto}>
                        {p.nombre || p.descripcion || `Producto ${p.id_producto}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Cantidad</label>
                  <input type="number" min="1" step="1" className="form-control" value={cantidad} onChange={(e) => setCantidad(e.target.value)} disabled={!idProducto} />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Subtotal *</label>
                  <input type="number" step="0.01" className="form-control" value={subtotal} onChange={(e) => cambiarSubtotal(e.target.value)} />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">ISV (15%)</label>
                  <input type="number" step="0.01" className="form-control" value={impuestoIsv} onChange={(e) => setImpuestoIsv(e.target.value)} />
                </div>
              </div>

              <div className="alert alert-info mb-0">
                Total: <strong>L {totalCalculado.toLocaleString('es-HN', { minimumFractionDigits: 2 })}</strong>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onCerrar}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FacturaFormModal;