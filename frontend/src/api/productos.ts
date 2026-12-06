import type { DatosProducto, EstadoProducto, FiltrosProducto, Producto } from '../types/productos';
import client from './client';

interface RespuestaApi<T> {
  ok: boolean;
  data: T;
}

export const listarProductos = ({ q, estado }: FiltrosProducto): Promise<Producto[]> =>
  client
    .get<RespuestaApi<Producto[]>>('/productos', { params: { q: q || undefined, estado: estado || undefined } })
    .then((r) => r.data.data);

export const obtenerProducto = (id: number | string): Promise<Producto> =>
  client.get<RespuestaApi<Producto>>(`/productos/${id}`).then((r) => r.data.data);

export const crearProducto = (datos: DatosProducto): Promise<Producto> =>
  client.post<RespuestaApi<Producto>>('/productos', datos).then((r) => r.data.data);

export const actualizarProducto = (id: number | string, datos: DatosProducto): Promise<Producto> =>
  client.put<RespuestaApi<Producto>>(`/productos/${id}`, datos).then((r) => r.data.data);

export const cambiarEstadoProducto = (id: number, estado: EstadoProducto): Promise<Producto> =>
  client.patch<RespuestaApi<Producto>>(`/productos/${id}/estado`, { estado }).then((r) => r.data.data);

// El servidor espera multipart/form-data con el archivo en el campo "imagen".
export const subirImagenProducto = (id: number, archivo: File): Promise<Producto> => {
  const formulario = new FormData();
  formulario.append('imagen', archivo);
  return client
    .post<RespuestaApi<Producto>>(`/productos/${id}/imagen`, formulario, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data.data);
};
