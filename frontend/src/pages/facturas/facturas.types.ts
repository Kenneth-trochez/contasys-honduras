export type EstadoFactura = 'Emitida' | 'Anulada' | 'Pagada';

export interface DetalleFactura {
  id_detalle?: number;
  id_factura?: number;
  descripcion_item: string;
  cantidad: number;
  precio_unitario: number;
  subtotal?: number;
  impuesto_isv?: number;
  total?: number;
}

export interface Factura {
  id_factura: number;
  numero_factura: string;
  cai: string;
  fecha_emision: string;
  id_tercero: number;
  id_usuario_emisor: number;
  subtotal: number;
  impuesto_isv: number;
  total: number;
  estado: EstadoFactura;
  // Para mostrar el nombre del cliente en el listado, sin tener que buscarlo aparte
  tercero_nombre?: string;
  detalles?: DetalleFactura[];
}

export interface FacturaInput {
  id_tercero: number;
  id_usuario_emisor?: number;
  numero_factura?: string;
  cai?: string;
  fecha_emision?: string;
  subtotal: number;
  impuesto_isv?: number;
  total: number;
  detalles?: DetalleFactura[];
}

export interface FiltrosFactura {
  buscar?: string;
  estado?: EstadoFactura | '';
}