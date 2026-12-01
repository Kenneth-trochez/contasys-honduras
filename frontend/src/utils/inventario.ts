import type {
  ErrorValidacion,
  ProductoInventario,
  TipoMovimiento,
  ValoresMovimiento,
} from '../types/inventario';

export const TIPOS_MOVIMIENTO: TipoMovimiento[] = ['Entrada', 'Salida', 'Ajuste'];

export const MAX_MOTIVO = 255;

export const formatearFecha = (fecha: string): string =>
  new Date(fecha).toLocaleString('es-HN', { dateStyle: 'short', timeStyle: 'short' });

export const mensajeDeError = (error: unknown, porDefecto: string): string =>
  error instanceof Error ? error.message : porDefecto;

// Mismas reglas que aplica el backend, para avisar antes de enviar.
export const validarMovimiento = (
  tipo: TipoMovimiento,
  valores: ValoresMovimiento,
  producto: ProductoInventario | undefined,
): ErrorValidacion | null => {
  if (!producto) return { campo: 'idProducto', mensaje: 'Selecciona un producto.' };

  const cantidad = Number(valores.cantidad);
  const errorCantidad = (mensaje: string): ErrorValidacion => ({ campo: 'cantidad', mensaje });

  if (valores.cantidad.trim() === '' || !Number.isFinite(cantidad)) {
    return errorCantidad('Ingresa una cantidad válida.');
  }

  const stock = Number(producto.stockActual);
  if (tipo === 'Ajuste') {
    if (cantidad === 0) return errorCantidad('La cantidad del ajuste no puede ser 0.');
    if (stock + cantidad < 0) {
      return errorCantidad(`El ajuste dejaría el stock en negativo (stock actual: ${stock}).`);
    }
  } else {
    if (cantidad <= 0) return errorCantidad('La cantidad debe ser mayor que 0.');
    if (tipo === 'Salida' && cantidad > stock) {
      return errorCantidad(`Stock insuficiente (stock actual: ${stock}).`);
    }
  }

  if (valores.motivo.length > MAX_MOTIVO) {
    return { campo: 'motivo', mensaje: `El motivo no puede superar los ${MAX_MOTIVO} caracteres.` };
  }
  return null;
};
