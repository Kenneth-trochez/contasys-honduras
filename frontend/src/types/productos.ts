export type EstadoProducto = 'Activo' | 'Inactivo';

export interface Producto {
  idProducto: number;
  codigoProducto: string;
  nombreProducto: string;
  descripcion: string | null;
  precioCompra: string;
  precioVenta: string;
  stockActual: string;
  stockMinimo: string;
  estado: EstadoProducto;
  imagen: string | null;
  fechaCreacion: string;
}

// stockActual no se envía nunca: solo cambia con movimientos de inventario.
// codigoProducto solo se envía al crear.
export interface DatosProducto {
  codigoProducto?: string;
  nombreProducto: string;
  descripcion: string;
  precioCompra: number;
  precioVenta: number;
  stockMinimo: number;
}

export interface FiltrosProducto {
  q: string;
  estado: EstadoProducto | '';
}

// Valores tal como los escribe el usuario en el formulario.
export interface ValoresProducto {
  codigoProducto: string;
  nombreProducto: string;
  descripcion: string;
  precioCompra: string;
  precioVenta: string;
  stockMinimo: string;
}

export type ErroresProducto = Partial<Record<keyof ValoresProducto | 'imagen', string>>;
