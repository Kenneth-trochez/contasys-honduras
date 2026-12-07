import type { DatosDashboard, MesFacturacion, ResumenDashboard } from '../types/dashboard';

export const NO_DISPONIBLE = 'No disponible';

export const formatoMoneda = (valor: number) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(valor) ? valor : 0);

/** Convierte los DECIMAL que llegan como texto ("12.50") a número; lo inválido cuenta como 0. */
export const aNumero = (valor: string | number | null | undefined) => {
  const numero = Number(valor ?? 0);
  return Number.isFinite(numero) ? numero : 0;
};

// Las fechas llegan como AAAA-MM-DD. Se leen como fecha local: new Date('2026-12-06') la toma
// como medianoche UTC y en Honduras (UTC-6) mostraba el día anterior.
export const fechaLocal = (valor?: string) => {
  const partes = valor?.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!partes) return null;
  return new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]));
};

export const formatoFecha = (valor?: string) => {
  const fecha = fechaLocal(valor);
  return fecha
    ? `${String(fecha.getDate()).padStart(2, '0')}/${String(fecha.getMonth() + 1).padStart(2, '0')}/${fecha.getFullYear()}`
    : '—';
};

const claveMes = (fecha: Date) => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;

/** Los últimos 6 meses (incluido el actual), en cero. */
const crearMeses = (): MesFacturacion[] => {
  const hoy = new Date();
  return Array.from({ length: 6 }, (_, indice) => {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - (5 - indice), 1);
    return {
      key: claveMes(fecha),
      label: new Intl.DateTimeFormat('es-HN', { month: 'short' }).format(fecha),
      total: 0,
      cantidad: 0,
    };
  });
};

/**
 * Calcula los indicadores a partir de los registros que devuelve cada módulo.
 * No inventa datos: si un módulo falló, su lista llega vacía y la vista muestra "No disponible".
 */
export const calcularResumen = (datos: DatosDashboard): ResumenDashboard => {
  const productos = datos.productos.data;
  const facturas = datos.facturas.data;
  const terceros = datos.terceros.data;
  const asientos = datos.asientos.data;
  const movimientos = datos.movimientos.data;

  const productosActivos = productos.filter((p) => p.estado === 'Activo');
  const stockBajo = productosActivos.filter((p) => aNumero(p.stockActual) <= aNumero(p.stockMinimo));
  const facturasVigentes = facturas.filter((f) => f.estado !== 'Anulada');

  const meses = crearMeses();
  const porMes = new Map(meses.map((m) => [m.key, m]));
  facturasVigentes.forEach((factura) => {
    const fecha = fechaLocal(factura.fecha_emision);
    const mes = fecha ? porMes.get(claveMes(fecha)) : undefined;
    if (mes) {
      mes.total += aNumero(factura.total);
      mes.cantidad += 1;
    }
  });

  const nombres = new Map(terceros.map((t) => [t.id_tercero, t.nombre_razon_social]));
  const recientes = [...facturas]
    .sort((a, b) => (fechaLocal(b.fecha_emision)?.getTime() ?? 0) - (fechaLocal(a.fecha_emision)?.getTime() ?? 0))
    .slice(0, 5)
    .map((factura) => ({ ...factura, cliente: nombres.get(factura.id_tercero) ?? `Cliente #${factura.id_tercero}` }));

  return {
    productos: productos.length,
    productosActivos: productosActivos.length,
    stockBajo,
    facturas: facturasVigentes.length,
    facturacionTotal: facturasVigentes.reduce((suma, f) => suma + aNumero(f.total), 0),
    clientes: terceros.filter((t) => t.tipo_tercero === 'Cliente' || t.tipo_tercero === 'Ambos').length,
    proveedores: terceros.filter((t) => t.tipo_tercero === 'Proveedor' || t.tipo_tercero === 'Ambos').length,
    cuentas: datos.cuentas.data.length,
    asientos: asientos.length,
    asientosPublicados: asientos.filter((a) => a.estado === 'Publicado').length,
    usuariosActivos: datos.usuarios.data.filter((u) => u.estado === 'Activo').length,
    meses,
    recientes,
    entradas: movimientos.filter((m) => m.tipoMovimiento === 'Entrada').length,
    salidas: movimientos.filter((m) => m.tipoMovimiento === 'Salida').length,
    ajustes: movimientos.filter((m) => m.tipoMovimiento === 'Ajuste').length,
  };
};
