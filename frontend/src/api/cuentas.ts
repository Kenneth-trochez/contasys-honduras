import type { AxiosRequestConfig } from 'axios';
import client, { ApiError } from './client';

export type TipoCuenta = 'Activo' | 'Pasivo' | 'Patrimonio' | 'Ingreso' | 'Gasto';
export type NaturalezaCuenta = 'Deudora' | 'Acreedora';
export type EstadoCuenta = 'Activo' | 'Inactivo';

export interface Cuenta {
  idCuenta: number;
  codigo: string;
  nombre: string;
  tipoCuenta: TipoCuenta;
  naturaleza: NaturalezaCuenta;
  idCuentaPadre: number | null;
  nivel: number;
  aceptaMovimientos: boolean;
  estado: EstadoCuenta;
}

// El detalle (GET /cuentas/:id) incluye los datos básicos de la cuenta padre
export interface CuentaDetalle extends Cuenta {
  padre?: { idCuenta: number; codigo: string; nombre: string } | null;
}

export interface FiltrosCuenta {
  tipoCuenta?: string;
  estado?: string;
  nivel?: number;
  idCuentaPadre?: number;
  buscar?: string;
}

export interface CuentaInput {
  codigo: string;
  nombre: string;
  tipoCuenta: TipoCuenta;
  naturaleza: NaturalezaCuenta;
  idCuentaPadre: number | null;
  nivel: number;
  aceptaMovimientos: boolean;
}

interface RespuestaApi<T> {
  ok: boolean;
  data: T;
  mensaje?: string;
  errores?: unknown;
}

// El backend de cuentas responde los errores como { ok: false, mensaje, errores },
// pero client.ts solo lee "message". Por eso aquí se piden las respuestas sin que axios
// lance el error y se arma el ApiError con el "mensaje" real del backend.
const pedir = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const respuesta = await client.request<RespuestaApi<T>>({
    ...config,
    validateStatus: () => true,
  });

  if (respuesta.status >= 200 && respuesta.status < 300) return respuesta.data.data;

  // Igual que client.ts: un 401 en un módulo protegido invalida la sesión
  if (respuesta.status === 401) window.dispatchEvent(new Event('contasys:unauthorized'));

  const datos = respuesta.data;
  const detalles = Array.isArray(datos?.errores)
    ? datos.errores.filter((e): e is string => typeof e === 'string')
    : [];
  const mensaje = datos?.mensaje || 'Error al procesar la solicitud';
  throw new ApiError(
    detalles.length > 0 ? `${mensaje}: ${detalles.join(' ')}` : mensaje,
    respuesta.status,
    detalles
  );
};

export const listarCuentas = (filtros: FiltrosCuenta = {}) =>
  pedir<Cuenta[]>({ method: 'get', url: '/cuentas', params: filtros });

export const obtenerCuenta = (id: number) =>
  pedir<CuentaDetalle>({ method: 'get', url: `/cuentas/${id}` });

export const crearCuenta = (datos: CuentaInput) =>
  pedir<Cuenta>({ method: 'post', url: '/cuentas', data: datos });

export const actualizarCuenta = (id: number, datos: Partial<CuentaInput>) =>
  pedir<Cuenta>({ method: 'put', url: `/cuentas/${id}`, data: datos });

export const cambiarEstadoCuenta = (id: number, estado: EstadoCuenta) =>
  pedir<Cuenta>({ method: 'patch', url: `/cuentas/${id}/estado`, data: { estado } });