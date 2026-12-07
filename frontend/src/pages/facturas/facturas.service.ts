import client, { ApiError } from '../../api/client';
import type { EstadoFactura, Factura, FacturaInput, FiltrosFactura } from './facturas.types';

export { ApiError as FacturasApiError };

interface FacturaBackend {
  id_factura: number;
  numero_factura: string;
  cai: string;
  fecha_emision: string;
  id_tercero: number;
  id_usuario_emisor: number;
  subtotal: number;
  impuesto_isv: number;
  total: number;
  estado: EstadoFactura;
  tercero_nombre?: string;
}

export const listarFacturas = async (filtros: FiltrosFactura = {}): Promise<Factura[]> => {
  const { data } = await client.get<FacturaBackend[] | { ok: boolean; facturas: FacturaBackend[] }>('/facturas');

  // El backend devuelve un array directo, no { ok, facturas }
  // Soportamos los dos formatos para que no se rompa
  const lista = Array.isArray(data) ? data : data.facturas ?? [];

  const buscar = filtros.buscar?.trim().toLowerCase() ?? '';
  return lista
    .filter((factura: FacturaBackend) => {
      const coincideBusqueda =
        !buscar ||
        factura.numero_factura?.toLowerCase().includes(buscar) ||
        factura.cai?.toLowerCase().includes(buscar) ||
        (factura.tercero_nombre ?? '').toLowerCase().includes(buscar);
      const coincideEstado = !filtros.estado || factura.estado === filtros.estado;
      return coincideBusqueda && coincideEstado;
    })
    .map((factura: FacturaBackend) => ({ ...factura }));
};

export const crearFactura = async (datos: FacturaInput): Promise<void> => {
  await client.post('/facturas', datos);
};

export const editarFactura = async (id: number, datos: FacturaInput): Promise<void> => {
  await client.put(`/facturas/${id}`, datos);
};

export const cambiarEstadoFactura = async (id: number, estado: EstadoFactura): Promise<void> => {
  await client.patch(`/facturas/${id}/estado`, { estado });
};