import type { ErrorValidacion, ProductoInventario, ValoresAjuste } from '../types/inventario';

export const MAX_MOTIVO = 255;

export const mensajeDeError = (error: unknown, porDefecto: string): string =>
  error instanceof Error ? error.message : porDefecto;

// Mismas reglas que aplica el backend, para avisar antes de enviar.
export const validarAjuste = (
  valores: ValoresAjuste,
  producto: ProductoInventario | undefined,
): ErrorValidacion | null => {
  if (!producto) return { campo: 'idProducto', mensaje: 'Selecciona un producto.' };

  const cantidad = Number(valores.cantidad);
  const errorCantidad = (mensaje: string): ErrorValidacion => ({ campo: 'cantidad', mensaje });

  if (valores.cantidad.trim() === '' || !Number.isFinite(cantidad)) {
    return errorCantidad('Ingresa una cantidad válida.');
  }
  if (cantidad === 0) return errorCantidad('La cantidad del ajuste no puede ser 0.');

  const stock = Number(producto.stockActual);
  if (stock + cantidad < 0) {
    return errorCantidad(`El ajuste dejaría el stock en negativo (stock actual: ${stock}).`);
  }

  if (valores.motivo.length > MAX_MOTIVO) {
    return { campo: 'motivo', mensaje: `El motivo no puede superar los ${MAX_MOTIVO} caracteres.` };
  }
  return null;
};
