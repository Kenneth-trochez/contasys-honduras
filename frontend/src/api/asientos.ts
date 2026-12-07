import client from './client';

export type EstadoAsiento = 'Borrador' | 'Publicado' | 'Anulado';

export interface DetalleAsiento {
  idDetalleAsiento: number;
  idAsiento: number;
  idCuenta: number;
  // El backend devuelve los decimales como texto, por ejemplo "1500.00"
  debe: string;
  haber: string;
}

export interface Asiento {
  idAsiento: number;
  numeroAsiento: number;
  fechaAsiento: string;
  concepto: string;
  idUsuarioRegistro: number;
  estado: EstadoAsiento;
  fechaRegistro: string;
  detalles: DetalleAsiento[];
}

export interface LineaAsientoInput {
  idCuenta: number;
  debe: number;
  haber: number;
}

export interface AsientoInput {
  fechaAsiento: string;
  concepto: string;
  detalles: LineaAsientoInput[];
}

type Respuesta = { ok: boolean; data: Asiento };

export const listarAsientos = (): Promise<Asiento[]> =>
  client.get<{ ok: boolean; data: Asiento[] }>('/asientos').then((r) => r.data.data);

export const obtenerAsiento = (id: number): Promise<Asiento> =>
  client.get<Respuesta>(`/asientos/${id}`).then((r) => r.data.data);

export const crearAsiento = (datos: AsientoInput): Promise<Asiento> =>
  client.post<Respuesta>('/asientos', datos).then((r) => r.data.data);

export const actualizarAsiento = (id: number, datos: AsientoInput): Promise<Asiento> =>
  client.put<Respuesta>(`/asientos/${id}`, datos).then((r) => r.data.data);

export const cambiarEstadoAsiento = (id: number, estado: EstadoAsiento): Promise<Asiento> =>
  client.patch<Respuesta>(`/asientos/${id}/estado`, { estado }).then((r) => r.data.data);