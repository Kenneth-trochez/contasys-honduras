import type {
  EstadoProducto,
  FiltrosMovimiento,
  MovimientoInventario,
  MovimientoNuevo,
  MovimientoRegistrado,
  ProductoInventario,
  TipoMovimiento,
} from '../types/inventario';
import client from './client';

interface RespuestaApi<T> {
  ok: boolean;
  data: T;
}

const RUTA_REGISTRO: Record<TipoMovimiento, string> = {
  Entrada: '/inventario/entradas',
  Salida: '/inventario/salidas',
  Ajuste: '/inventario/ajustes',
};

export const listarProductos = (estado?: EstadoProducto): Promise<ProductoInventario[]> =>
  client
    .get<RespuestaApi<ProductoInventario[]>>('/productos', { params: { estado } })
    .then((r) => r.data.data);

export const listarMovimientos = (filtros: FiltrosMovimiento = {}): Promise<MovimientoInventario[]> =>
  client
    .get<RespuestaApi<MovimientoInventario[]>>('/inventario/movimientos', { params: filtros })
    .then((r) => r.data.data);

export const registrarMovimiento = (
  tipo: TipoMovimiento,
  datos: MovimientoNuevo,
): Promise<MovimientoRegistrado> =>
  client
    .post<RespuestaApi<MovimientoRegistrado>>(RUTA_REGISTRO[tipo], datos)
    .then((r) => r.data.data);
