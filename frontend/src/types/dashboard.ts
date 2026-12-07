import type { Asiento } from '../api/asientos';
import type { Cuenta } from '../api/cuentas';
import type { Tercero } from '../api/terceros';
import type { Factura } from './facturas';
import type { MovimientoInventario } from './inventario';
import type { Producto } from './productos';

/** Resultado de consultar un módulo: sus datos o el motivo por el que no se pudieron cargar. */
export type Fuente<T> = { data: T; error: string | null };

export type UsuarioResumen = { id_usuario: number; estado: 'Activo' | 'Inactivo' };

export type DatosDashboard = {
  productos: Fuente<Producto[]>;
  movimientos: Fuente<MovimientoInventario[]>;
  terceros: Fuente<Tercero[]>;
  cuentas: Fuente<Cuenta[]>;
  asientos: Fuente<Asiento[]>;
  facturas: Fuente<Factura[]>;
  usuarios: Fuente<UsuarioResumen[]>;
};

export type MesFacturacion = { key: string; label: string; total: number; cantidad: number };

export type FacturaReciente = Factura & { cliente: string };

export type ResumenDashboard = {
  productos: number;
  productosActivos: number;
  stockBajo: Producto[];
  facturas: number;
  facturacionTotal: number;
  clientes: number;
  proveedores: number;
  cuentas: number;
  asientos: number;
  asientosPublicados: number;
  usuariosActivos: number;
  meses: MesFacturacion[];
  recientes: FacturaReciente[];
  entradas: number;
  salidas: number;
  ajustes: number;
};
