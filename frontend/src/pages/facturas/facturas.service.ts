import client, { ApiError } from '../../api/client';
import type { EstadoFactura, Factura, FacturaInput, FiltrosFactura } from './facturas.types';

export { ApiError as FacturasApiError };

// GET /api/facturas devuelve un arreglo directo (sin { ok, data }).
export const listarFacturas = async (filtros: FiltrosFactura = {}): Promise<Factura[]> => {
  const { data } = await client.get<Factura[]>('/facturas');
  const lista = Array.isArray(data) ? data : [];

  const estado = filtros.estado ?? '';
  return lista.filter((factura) => !estado || factura.estado === estado);
};

export const obtenerFactura = async (id: number): Promise<Factura> => {
  const { data } = await client.get<Factura>(`/facturas/${id}`);
  return data;
};

export const crearFactura = async (datos: FacturaInput): Promise<void> => {
  await client.post('/facturas', datos);
};

// El número de factura no se puede cambiar: el backend solo acepta cai, cliente, fecha y detalles.
export const editarFactura = async (id: number, datos: FacturaInput): Promise<void> => {
  const { numero_factura: _numero, ...cambios } = datos;
  void _numero;
  await client.put(`/facturas/${id}`, cambios);
};

export const cambiarEstadoFactura = async (id: number, estado: EstadoFactura): Promise<void> => {
  await client.patch(`/facturas/${id}/estado`, { estado });
};
