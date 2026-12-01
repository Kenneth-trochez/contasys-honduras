export interface ProductoInventario {
  idProducto: number;
  codigoProducto: string;
  nombreProducto: string;
  stockActual: string;
  stockMinimo: string;
  estado: 'Activo' | 'Inactivo';
}

export interface MovimientoInventario {
  idMovimiento: number;
  idProducto: number;
  tipoMovimiento: 'Entrada' | 'Salida' | 'Ajuste';
  cantidad: string;
  motivo: string | null;
  idUsuario: number;
  fechaMovimiento: string;
}

// El idUsuario no se envía: el backend lo toma del token.
export interface AjusteNuevo {
  idProducto: number;
  cantidad: number;
  motivo?: string;
}

export interface AjusteRegistrado {
  movimiento: MovimientoInventario;
  producto: ProductoInventario;
}

// Valores tal como los escribe el usuario en el formulario.
export interface ValoresAjuste {
  idProducto: string;
  cantidad: string;
  motivo: string;
}

export interface ErrorValidacion {
  campo: keyof ValoresAjuste;
  mensaje: string;
}
