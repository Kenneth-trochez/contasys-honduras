import client from './client';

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

export interface FiltrosCuenta {
  tipoCuenta?: string;
  estado?: string;
  nivel?: number;
  idCuentaPadre?: number;
  buscar?: string;
}

export const listarCuentas = (filtros: FiltrosCuenta = {}): Promise<Cuenta[]> =>
  client.get<{ ok: boolean; data: Cuenta[] }>('/cuentas', { params: filtros }).then((r) => r.data.data);