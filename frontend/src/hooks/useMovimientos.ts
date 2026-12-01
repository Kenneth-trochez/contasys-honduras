import { useEffect, useState } from 'react';

import { listarMovimientos } from '../api/inventario';
import type { FiltrosMovimiento, MovimientoInventario } from '../types/inventario';
import { mensajeDeError } from '../utils/inventario';

interface Resultado {
  consulta: string;
  movimientos: MovimientoInventario[];
  error: string;
}

export const useMovimientos = ({ idProducto, tipo }: FiltrosMovimiento) => {
  const consulta = `${idProducto ?? ''}|${tipo ?? ''}`;
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    // Evita que una respuesta atrasada pise la de los filtros actuales.
    let vigente = true;
    listarMovimientos({ idProducto, tipo })
      .then((movimientos) => {
        if (vigente) setResultado({ consulta, movimientos, error: '' });
      })
      .catch((e: unknown) => {
        const error = mensajeDeError(e, 'No se pudo cargar el historial.');
        if (vigente) setResultado({ consulta, movimientos: [], error });
      });
    return () => {
      vigente = false;
    };
  }, [consulta, idProducto, tipo]);

  // Está cargando mientras el resultado guardado no corresponda a los filtros actuales.
  const cargando = resultado?.consulta !== consulta;

  return {
    movimientos: cargando ? [] : resultado.movimientos,
    error: cargando ? '' : resultado.error,
    cargando,
  };
};
