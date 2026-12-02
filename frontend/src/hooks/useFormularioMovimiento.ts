import { useState, type FormEvent } from 'react';

import { registrarMovimiento } from '../api/inventario';
import type { ErrorValidacion, TipoMovimiento, ValoresMovimiento } from '../types/inventario';
import { mensajeDeError, validarMovimiento } from '../utils/inventario';
import { useProductos } from './useProductos';

const VALORES_INICIALES: ValoresMovimiento = { idProducto: '', cantidad: '', motivo: '' };

export const useFormularioMovimiento = (tipo: TipoMovimiento) => {
  const { productos, cargando, error: errorCarga, actualizarProducto } = useProductos('Activo');
  const [valores, setValores] = useState<ValoresMovimiento>(VALORES_INICIALES);
  const [errorCampo, setErrorCampo] = useState<ErrorValidacion | null>(null);
  const [errorEnvio, setErrorEnvio] = useState('');
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  const productoSeleccionado = productos.find((p) => String(p.idProducto) === valores.idProducto);

  const cambiar = (campo: keyof ValoresMovimiento, valor: string) => {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    if (errorCampo?.campo === campo) setErrorCampo(null);
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setExito('');
    setErrorEnvio('');

    const problema = validarMovimiento(tipo, valores, productoSeleccionado);
    setErrorCampo(problema);
    if (problema) return;

    setEnviando(true);
    try {
      const { producto } = await registrarMovimiento(tipo, {
        idProducto: Number(valores.idProducto),
        cantidad: Number(valores.cantidad),
        motivo: valores.motivo.trim() || undefined,
      });
      actualizarProducto(producto);
      setExito(`${tipo} registrada. Stock actual de ${producto.nombreProducto}: ${producto.stockActual}.`);
      setValores((previos) => ({ ...previos, cantidad: '', motivo: '' }));
    } catch (e) {
      setErrorEnvio(mensajeDeError(e, 'No se pudo registrar el movimiento.'));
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
