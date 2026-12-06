import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { ApiError } from '../api/client';
import { actualizarProducto, crearProducto, obtenerProducto, subirImagenProducto } from '../api/productos';
import type { ErroresProducto, Producto, ValoresProducto } from '../types/productos';
import { mensajeDeError } from '../utils/inventario';
import {
  aNumero,
  VALORES_VACIOS,
  validarImagen,
  validarProducto,
  valoresDeProducto,
} from '../utils/productos';

// idProducto indefinido = alta; con valor = edición.
export const useFormularioProducto = (idProducto?: string) => {
  const navigate = useNavigate();
  const esCreacion = idProducto === undefined;

  const [producto, setProducto] = useState<Producto | null>(null);
  const [valores, setValores] = useState<ValoresProducto>(VALORES_VACIOS);
  const [errores, setErrores] = useState<ErroresProducto>({});
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(!esCreacion);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [detalles, setDetalles] = useState<string[]>([]);

  useEffect(() => {
    if (idProducto === undefined) return;
    let vigente = true;
    obtenerProducto(idProducto)
      .then((datos) => {
        if (!vigente) return;
        setProducto(datos);
        setValores(valoresDeProducto(datos));
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensajeDeError(e, 'No se pudo cargar el producto.'));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [idProducto]);

  const cambiar = (campo: keyof ValoresProducto, valor: string) => {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    setErrores((previos) => ({ ...previos, [campo]: undefined }));
  };

  const seleccionarImagen = (nuevo: File | null) => {
    const problema = nuevo ? validarImagen(nuevo) : null;
    setArchivo(problema ? null : nuevo);
    setErrores((previos) => ({ ...previos, imagen: problema ?? undefined }));
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setError('');
    setDetalles([]);

    const problemas = validarProducto(valores, esCreacion);
    setErrores(problemas);
    if (Object.keys(problemas).length > 0) return;

    setEnviando(true);
    let guardado: Producto;
    try {
      const datos = {
        nombreProducto: valores.nombreProducto.trim(),
        descripcion: valores.descripcion.trim(),
        precioCompra: aNumero(valores.precioCompra),
        precioVenta: Number(valores.precioVenta),
        stockMinimo: aNumero(valores.stockMinimo),
      };
      guardado = esCreacion
        ? await crearProducto({ ...datos, codigoProducto: valores.codigoProducto.trim() })
        : await actualizarProducto(idProducto, datos);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setErrores({ codigoProducto: e.message });
      } else {
        setError(mensajeDeError(e, 'No se pudo guardar el producto.'));
        setDetalles(e instanceof ApiError ? (e.errors ?? []) : []);
      }
      setEnviando(false);
      return;
    }

    const accion = esCreacion ? 'creado' : 'actualizado';
    if (archivo) {
      try {
        await subirImagenProducto(guardado.idProducto, archivo);
      } catch (e) {
        // El producto ya quedó guardado: se sigue en su edición para reintentar la imagen.
        const aviso = `Producto ${accion}, pero la imagen no se pudo subir: ${mensajeDeError(e, 'error desconocido')}`;
        navigate(`/productos/${guardado.idProducto}/editar`, { state: { aviso }, replace: true });
        return;
      }
    }
    navigate('/productos', { state: { exito: `Producto ${accion}: ${guardado.nombreProducto}.` } });
  };

  return {
    esCreacion,
    producto,
    valores,
    errores,
    archivo,
    cargando,
    enviando,
    error,
    detalles,
    cambiar,
    seleccionarImagen,
    enviar,
  };
};
