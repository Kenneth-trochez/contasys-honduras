import type { AjusteNuevo, AjusteRegistrado, ProductoInventario } from '../types/inventario';
import client from './client';

interface RespuestaApi<T> {
  ok: boolean;
  data: T;
}



export const listarProductosActivos = (): Promise<ProductoInventario[]> =>
  client
    .get<RespuestaApi<ProductoInventario[]>>('/productos', { params: { estado: 'Activo' } })
    .then((r) => r.data.data);

export const registrarAjuste = (datos: AjusteNuevo): Promise<AjusteRegistrado> =>
  client.post<RespuestaApi<AjusteRegistrado>>('/inventario/ajustes', datos).then((r) => r.data.data);
