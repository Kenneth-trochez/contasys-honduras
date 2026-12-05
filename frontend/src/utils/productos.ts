import type { ErroresProducto, Producto, ValoresProducto } from '../types/productos';

export const MAX_CODIGO = 50;
export const MAX_NOMBRE = 150;
export const MAX_DESCRIPCION = 255;
export const MAX_IMAGEN_MB = 5;
export const TIPOS_IMAGEN = ['image/jpeg', 'image/png'];

const MONTO_MAXIMO = 9999999999.99;

export const VALORES_VACIOS: ValoresProducto = {
  codigoProducto: '',
  nombreProducto: '',
  descripcion: '',
  precioCompra: '0',
  precioVenta: '',
  stockMinimo: '0',
};

export const valoresDeProducto = (p: Producto): ValoresProducto => ({
  codigoProducto: p.codigoProducto,
  nombreProducto: p.nombreProducto,
  descripcion: p.descripcion ?? '',
  precioCompra: p.precioCompra,
  precioVenta: p.precioVenta,
  stockMinimo: p.stockMinimo,
});

export const formatearMoneda = (valor: string | number): string =>
  `L ${Number(valor).toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Base del servidor sin "/api": ahí se sirven las imágenes (/uploads/...).
const BASE_SERVIDOR = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/api\/?$/, '');

export const urlImagen = (ruta: string | null): string | null => (ruta ? `${BASE_SERVIDOR}/${ruta}` : null);

// Cadena vacía = 0 en los campos opcionales; devuelve NaN si no es un número.
export const aNumero = (texto: string): number => (texto.trim() === '' ? 0 : Number(texto));

interface ReglaMonto {
  obligatorio: boolean;
  mayorQueCero: boolean;
}

const revisarMonto = (texto: string, nombre: string, { obligatorio, mayorQueCero }: ReglaMonto) => {
  if (texto.trim() === '') return obligatorio ? `${nombre} es obligatorio.` : undefined;
  const numero = Number(texto);
  if (!Number.isFinite(numero)) return `${nombre} debe ser un número.`;
  if (mayorQueCero && numero <= 0) return `${nombre} debe ser mayor que 0.`;
  if (!mayorQueCero && numero < 0) return `${nombre} no puede ser negativo.`;
  if (numero > MONTO_MAXIMO) return `${nombre} es demasiado grande.`;
  return undefined;
};

// Mismas reglas que el backend, para avisar antes de enviar.
export const validarProducto = (valores: ValoresProducto, esCreacion: boolean): ErroresProducto => {
  const errores: ErroresProducto = {};

  if (esCreacion) {
    if (!valores.codigoProducto.trim()) errores.codigoProducto = 'El código es obligatorio.';
    else if (valores.codigoProducto.length > MAX_CODIGO) errores.codigoProducto = `Máximo ${MAX_CODIGO} caracteres.`;
  }
  if (!valores.nombreProducto.trim()) errores.nombreProducto = 'El nombre es obligatorio.';
  else if (valores.nombreProducto.length > MAX_NOMBRE) errores.nombreProducto = `Máximo ${MAX_NOMBRE} caracteres.`;
  if (valores.descripcion.length > MAX_DESCRIPCION) errores.descripcion = `Máximo ${MAX_DESCRIPCION} caracteres.`;

  const compra = revisarMonto(valores.precioCompra, 'El precio de compra', { obligatorio: false, mayorQueCero: false });
  const venta = revisarMonto(valores.precioVenta, 'El precio de venta', { obligatorio: true, mayorQueCero: true });
  const minimo = revisarMonto(valores.stockMinimo, 'El stock mínimo', { obligatorio: false, mayorQueCero: false });
  if (compra) errores.precioCompra = compra;
  if (venta) errores.precioVenta = venta;
  if (minimo) errores.stockMinimo = minimo;

  return errores;
};

export const validarImagen = (archivo: File): string | null => {
  if (!TIPOS_IMAGEN.includes(archivo.type)) return 'Solo se aceptan imágenes JPEG o PNG.';
  if (archivo.size > MAX_IMAGEN_MB * 1024 * 1024) return `La imagen no puede superar los ${MAX_IMAGEN_MB} MB.`;
  return null;
};
