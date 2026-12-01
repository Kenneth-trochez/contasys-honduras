import { useState, type FormEvent } from 'react';

import { registrarAjuste } from '../api/inventario';
import type { ErrorValidacion, ValoresAjuste } from '../types/inventario';
import { mensajeDeError, validarAjuste } from '../utils/inventario';
import { useProductos } from './useProductos';

const VALORES_INICIALES: ValoresAjuste = { idProducto: '', cantidad: '', motivo: '' };

export const useFormularioAjuste = () => {
  const { productos, cargando, error: errorCarga, actualizarProducto } = useProductos();
  const [valores, setValores] = useState<ValoresAjuste>(VALORES_INICIALES);
  const [errorCampo, setErrorCampo] = useState<ErrorValidacion | null>(null);
  const [errorEnvio, setErrorEnvio] = useState('');
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  const productoSeleccionado = productos.find((p) => String(p.idProducto) === valores.idProducto);

  const cambiar = (campo: keyof ValoresAjuste, valor: string) => {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    if (errorCampo?.campo === campo) setErrorCampo(null);
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setExito('');
    setErrorEnvio('');

    const problema = validarAjuste(valores, productoSeleccionado);
    setErrorCampo(problema);
    if (problema) return;

    setEnviando(true);
    try {
      const { producto } = await registrarAjuste({
        idProducto: Number(valores.idProducto),
        cantidad: Number(valores.cantidad),
        motivo: valores.motivo.trim() || undefined,
      });
      actualizarProducto(producto);
      setExito(`Ajuste registrado. Stock actual de ${producto.nombreProducto}: ${producto.stockActual}.`);
      setValores((previos) => ({ ...previos, cantidad: '', motivo: '' }));
    } catch (e) {
      setErrorEnvio(mensajeDeError(e, 'No se pudo registrar el ajuste.'));
    } finally {
      setEnviando(false);
    }
  };

  return {
    productos,
    productoSeleccionado,
    cargandoProductos: cargando,
    valores,
    cambiar,
    enviar,
    enviando,
    errorCampo,
    error: errorEnvio || errorCarga,
    exito,
  };
};
