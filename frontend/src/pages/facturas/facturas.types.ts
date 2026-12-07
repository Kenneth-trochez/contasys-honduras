export type EstadoFactura = 'Emitida' | 'Anulada' | 'Pagada';

// Línea tal como la devuelve el backend (GET /api/facturas/:id).
export interface DetalleFactura {
  id_detalle_factura?: number;
  id_factura?: number;
  id_producto: number | null;
  descripcion_item: string;
  cantidad: number | string;
  precio_unitario: number | string;
  subtotal_linea?: number | string;
}

export interface Factura {
  id_factura: number;
  numero_factura: string;
  cai: string;
  fecha_emision: string; // AAAA-MM-DD
  id_tercero: number;
  id_usuario_emisor: number;
  // El backend devuelve los DECIMAL como texto ("115.00").
  subtotal: number | string;
  impuesto_isv: number | string;
  total: number | string;
  estado: EstadoFactura;
  detalles?: DetalleFactura[];
}

// Línea que se envía al crear o editar. Subtotal, ISV y total los calcula el backend.
export interface DetalleFacturaInput {
  id_producto?: number;
  descripcion_item: string;
  cantidad: number;
  precio_unitario: number;
}

export interface FacturaInput {
  id_tercero: number;
  numero_factura?: string; // solo al crear; el backend no permite cambiarlo
  cai: string;
  fecha_emision: string; // AAAA-MM-DD
  detalles: DetalleFacturaInput[];
}

export interface FiltrosFactura {
  buscar?: string;
  estado?: EstadoFactura | '';
}
