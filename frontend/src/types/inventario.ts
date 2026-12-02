export type TipoMovimiento = 'Entrada' | 'Salida' | 'Ajuste';

export type EstadoProducto = 'Activo' | 'Inactivo';

export interface ProductoInventario {
  idProducto: number;
  codigoProducto: string;
  nombreProducto: string;
  stockActual: string;
  stockMinimo: string;
  estado: EstadoProducto;
}

export interface MovimientoInventario {
  idMovimiento: number;
  idProducto: number;
  tipoMovimiento: TipoMovimiento;
  cantidad: string;
  motivo: string | null;
  idUsuario: number;
  fechaMovimiento: string;
  producto?: ProductoInventario;
}

// El idUsuario no se envía: el backend lo toma del token.
export interface MovimientoNuevo {
  idProducto: number;
  cantidad: number;
  motivo?: string;
}

export interface MovimientoRegistrado {
  movimiento: MovimientoInventario;
  producto: ProductoInventario;
}

export interface FiltrosMovimiento {
  idProducto?: number;
  tipo?: TipoMovimiento;
}

// Valores tal como los escribe el usuario en el formulario.
export interface ValoresMovimiento {
  idProducto: string;
  cantidad: string;
  motivo: string;
}

export interface ErrorValidacion {
  campo: keyof ValoresMovimiento;
  mensaje: string;
}
