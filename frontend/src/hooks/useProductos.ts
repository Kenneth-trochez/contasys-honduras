import { useCallback, useEffect, useState } from 'react';

import { listarProductosActivos } from '../api/inventario';
import type { ProductoInventario } from '../types/inventario';
import { mensajeDeError } from '../utils/inventario';

export const useProductos = () => {
  const [productos, setProductos] = useState<ProductoInventario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;
    listarProductosActivos()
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
  }, []);

  // Refleja el stock nuevo sin volver a pedir toda la lista.
  const actualizarProducto = useCallback((actualizado: ProductoInventario) => {
    setProductos((previos) =>
      previos.map((p) => (p.idProducto === actualizado.idProducto ? { ...p, ...actualizado } : p)),
    );
  }, []);

  return { productos, cargando, error, actualizarProducto };
};
