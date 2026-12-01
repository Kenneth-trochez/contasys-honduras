import { useCallback, useEffect, useState } from 'react';

import { listarProductos } from '../api/inventario';
import type { EstadoProducto, ProductoInventario } from '../types/inventario';
import { mensajeDeError } from '../utils/inventario';

export const useProductos = (estado?: EstadoProducto) => {
  const [productos, setProductos] = useState<ProductoInventario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;
    listarProductos(estado)
      .then((datos) => {
        if (vigente) setProductos(datos);
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensajeDeError(e, 'No se pudo cargar los productos.'));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [estado]);

  // Refleja el stock nuevo sin volver a pedir toda la lista.
  const actualizarProducto = useCallback((actualizado: ProductoInventario) => {
    setProductos((previos) =>
      previos.map((p) => (p.idProducto === actualizado.idProducto ? { ...p, ...actualizado } : p)),
    );
  }, []);

  return { productos, cargando, error, actualizarProducto };
};
