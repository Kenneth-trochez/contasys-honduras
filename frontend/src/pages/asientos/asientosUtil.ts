import type { Asiento, EstadoAsiento } from '../../api/asientos';
import type { Cuenta } from '../../api/cuentas';

// El backend devuelve los decimales como texto ("1500.00")
export const aNumero = (valor: string | number): number => Number(valor) || 0;

export const claseEstado = (estado: EstadoAsiento) => {
  if (estado === 'Publicado') return 'text-bg-success';
  if (estado === 'Borrador') return 'text-bg-warning';
  return 'text-bg-secondary';
};

export const formatearMonto = (valor: number) =>
  `L ${valor.toLocaleString('es-HN', { minimumFractionDigits: 2 })}`;

export const totalDebe = (asiento: Asiento) =>
  asiento.detalles.reduce((suma, d) => suma + aNumero(d.debe), 0);

export const totalHaber = (asiento: Asiento) =>
  asiento.detalles.reduce((suma, d) => suma + aNumero(d.haber), 0);

export const etiquetaCuenta = (cuentas: Cuenta[], idCuenta: number) => {
  const cuenta = cuentas.find((c) => c.idCuenta === idCuenta);
  return cuenta ? `${cuenta.codigo} - ${cuenta.nombre}` : `Cuenta #${idCuenta}`;
};

// Solo administrador y contador pueden crear, editar y cambiar estado (igual que el backend)
export const puedeGestionar = (nombreRol?: string | null) =>
  ['administrador', 'contador'].includes((nombreRol ?? '').toLowerCase());

export const mensajeDeError = (error: unknown) =>
  error instanceof Error ? error.message : 'Ocurrió un error inesperado';