// Servicio del módulo Reportes.
// No existe /api/reportes en el backend: los dos reportes acordados salen de
// endpoints de Inventario ya publicados (contrato en Swagger, sección Inventario).
//   R1 Existencias  -> GET /api/productos              (respuesta { ok, data })
//   R2 Movimientos  -> GET /api/inventario/movimientos (respuesta { ok, data })
// Se reutilizan las funciones de api/inventario.ts para no duplicar llamadas.
import { listarMovimientos, listarProductos } from './inventario';
import type { EstadoProducto, MovimientoInventario, ProductoInventario, TipoMovimiento } from '../types/inventario';

export type CodigoReporte = 'existencias' | 'movimientos';

export interface ReporteDisponible {
  codigo: CodigoReporte;
  titulo: string;
  descripcion: string;
  fuente: string;
}

export const REPORTES_DISPONIBLES: ReporteDisponible[] = [
  {
    codigo: 'existencias',
    titulo: 'Existencias y stock bajo',
    descripcion: 'Stock actual y stock mínimo de cada producto.',
    fuente: 'GET /api/productos',
  },
  {
    codigo: 'movimientos',
    titulo: 'Movimientos de inventario por periodo',
    descripcion: 'Entradas, salidas y ajustes registrados en un rango de fechas.',
    fuente: 'GET /api/inventario/movimientos',
  },
];

// GET /api/productos también devuelve precioVenta, que ProductoInventario no declara.
export interface ProductoExistencia extends ProductoInventario {
  precioVenta: string;
}

export interface FiltrosExistencias {
  estado?: EstadoProducto;
}

export interface FiltrosMovimientosReporte {
  fechaDesde: string; // AAAA-MM-DD
  fechaHasta: string; // AAAA-MM-DD
  idProducto?: number;
  tipo?: TipoMovimiento;
}

export const consultarExistencias = (filtros: FiltrosExistencias): Promise<ProductoExistencia[]> =>
  listarProductos(filtros.estado) as Promise<ProductoExistencia[]>;

// El endpoint de movimientos no recibe fechas: el rango se aplica sobre la
// fecha de cada movimiento devuelto (sin recalcular cantidades ni stock).
export const consultarMovimientos = async (
  filtros: FiltrosMovimientosReporte,
): Promise<MovimientoInventario[]> => {
  const movimientos = await listarMovimientos({ idProducto: filtros.idProducto, tipo: filtros.tipo });
  return movimientos.filter((m) => {
    const dia = fechaLocal(m.fechaMovimiento);
    return dia >= filtros.fechaDesde && dia <= filtros.fechaHasta;
  });
};

// Fecha del movimiento en hora local de Honduras, como AAAA-MM-DD.
const fechaLocal = (iso: string): string => {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

export const hoyLocal = (): string => fechaLocal(new Date().toISOString());

// Regla de negocio del inventario (backend HU-13): stock bajo = actual <= mínimo.
export const tieneStockBajo = (p: ProductoInventario): boolean =>
  Number(p.stockActual) <= Number(p.stockMinimo);

export const MAX_DIAS_RANGO = 366;

// Valida el rango antes de consultar. Devuelve null si es válido.
export const validarRangoFechas = (desde: string, hasta: string, hoy: string): string | null => {
  const formato = /^\d{4}-\d{2}-\d{2}$/;
  if (!desde || !hasta) return 'Elige la fecha inicial y la fecha final.';
  if (!formato.test(desde) || !formato.test(hasta)) return 'Las fechas deben tener el formato día/mes/año.';
  if (desde > hasta) return 'La fecha inicial no puede ser posterior a la fecha final.';
  if (hasta > hoy) return 'La fecha final no puede ser posterior a hoy.';
  const dias = (Date.parse(hasta) - Date.parse(desde)) / 86_400_000;
  if (dias > MAX_DIAS_RANGO) return `El rango no puede superar ${MAX_DIAS_RANGO} días.`;
  return null;
};
