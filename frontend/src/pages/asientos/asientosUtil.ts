export type EstadoAsiento = 'Borrador' | 'Publicado' | 'Anulado';

export interface DetalleAsiento {
  idDetalleAsiento: number;
  idCuenta: number;
  codigoCuenta: string;
  nombreCuenta: string;
  debe: number;
  haber: number;
}

export interface Asiento {
  idAsiento: number;
  numeroAsiento: string;
  fechaAsiento: string;
  concepto: string;
  estado: EstadoAsiento;
  detalles: DetalleAsiento[];
}

// Datos que entrega el formulario al guardar (crear o editar)
export interface DatosAsiento {
  fechaAsiento: string;
  concepto: string;
  detalles: Omit<DetalleAsiento, 'idDetalleAsiento'>[];
}

export const claseEstado = (estado: EstadoAsiento) => {
  if (estado === 'Publicado') return 'text-bg-success';
  if (estado === 'Borrador') return 'text-bg-warning';
  return 'text-bg-secondary';
};

export const formatearMonto = (valor: number) =>
  `L ${valor.toLocaleString('es-HN', { minimumFractionDigits: 2 })}`;

export const totalDebe = (asiento: Asiento) =>
  asiento.detalles.reduce((suma, d) => suma + d.debe, 0);

export const totalHaber = (asiento: Asiento) =>
  asiento.detalles.reduce((suma, d) => suma + d.haber, 0);