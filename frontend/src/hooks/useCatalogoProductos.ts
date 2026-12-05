import { useCallback, useEffect, useState } from 'react';

import { listarProductos } from '../api/productos';
import type { FiltrosProducto, Producto } from '../types/productos';
import { mensajeDeError } from '../utils/inventario';

interface Resultado {
  consulta: string;
  productos: Producto[];
  error: string;
}

export const useCatalogoProductos = ({ q, estado }: FiltrosProducto) => {
  const [version, setVersion] = useState(0);
  const consulta = `${q}|${estado}|${version}`;
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    // Evita que una respuesta atrasada pise la de los filtros actuales.
    let vigente = true;
    listarProductos({ q, estado })
      .then((productos) => {
        if (vigente) setResultado({ consulta, productos, error: '' });
      })
      .catch((e: unknown) => {
        const error = mensajeDeError(e, 'No se pudo cargar el catálogo.');
        if (vigente) setResultado({ consulta, productos: [], error });
      });
    return () => {
      vigente = false;
    };
  }, [consulta, q, estado]);

  // Está cargando mientras el resultado guardado no corresponda a los filtros actuales.
  const cargando = resultado?.consulta !== consulta;
  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  return {
    productos: cargando ? [] : resultado.productos,
    error: cargando ? '' : resultado.error,
    cargando,
    recargar,
  };
};
