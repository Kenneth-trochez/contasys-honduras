import { useCallback, useEffect, useMemo, useState } from 'react';
import { listarAsientos } from '../api/asientos';
import { listarCuentas } from '../api/cuentas';
import { listarFacturas } from '../api/facturas';
import { listarMovimientos } from '../api/inventario';
import { listarProductos } from '../api/productos';
import { listarTerceros } from '../api/terceros';
import { listarUsuarios } from '../api/usuarios';
import type { DatosDashboard, Fuente } from '../types/dashboard';
import { calcularResumen } from '../utils/dashboard';

const vacio = <T,>(): Fuente<T[]> => ({ data: [], error: null });

const DATOS_INICIALES: DatosDashboard = {
  productos: vacio(),
  movimientos: vacio(),
  terceros: vacio(),
  cuentas: vacio(),
  asientos: vacio(),
  facturas: vacio(),
  usuarios: vacio(),
};

const aFuente = <T,>(resultado: PromiseSettledResult<T[]>, etiqueta: string): Fuente<T[]> => {
  if (resultado.status === 'fulfilled') return { data: resultado.value, error: null };
  const status = (resultado.reason as { status?: number } | undefined)?.status;
  const error = status === 403
    ? `${etiqueta}: tu rol no tiene permiso para consultar estos datos.`
    : `${etiqueta}: no se pudieron cargar los datos.`;
  return { data: [], error };
};

// Cada módulo se consulta por separado: un endpoint sin permiso o caído no tumba todo el Dashboard.
const consultarModulos = async (): Promise<DatosDashboard> => {
  const [productos, movimientos, terceros, cuentas, asientos, facturas, usuarios] = await Promise.allSettled([
    listarProductos({ q: '', estado: '' }),
    listarMovimientos(),
    listarTerceros(),
    listarCuentas(),
    listarAsientos(),
    listarFacturas(),
    listarUsuarios(),
  ]);
  return {
    productos: aFuente(productos, 'Productos'),
    movimientos: aFuente(movimientos, 'Inventario'),
    terceros: aFuente(terceros, 'Terceros'),
    cuentas: aFuente(cuentas, 'Cuentas'),
    asientos: aFuente(asientos, 'Asientos'),
    facturas: aFuente(facturas, 'Facturación'),
    usuarios: aFuente(usuarios, 'Usuarios'),
  };
};

/** Carga los datos del Dashboard, expone el resumen calculado y la acción para actualizar. */
export function useDashboard() {
  const [datos, setDatos] = useState<DatosDashboard>(DATOS_INICIALES);
  const [cargando, setCargando] = useState(true);
  const [actualizado, setActualizado] = useState<Date | null>(null);

  const aplicar = useCallback((nuevos: DatosDashboard) => {
    setDatos(nuevos);
    setActualizado(new Date());
    setCargando(false);
  }, []);

  useEffect(() => {
    let vigente = true;
    void consultarModulos().then((nuevos) => {
      if (vigente) aplicar(nuevos);
    });
    return () => {
      vigente = false;
    };
  }, [aplicar]);

  const actualizar = () => {
    setCargando(true);
    void consultarModulos().then(aplicar);
  };

  const resumen = useMemo(() => calcularResumen(datos), [datos]);
  const errores = Object.values(datos)
    .map((fuente) => fuente.error)
    .filter((error): error is string => Boolean(error));

  return { datos, resumen, errores, cargando, actualizado, actualizar };
}
