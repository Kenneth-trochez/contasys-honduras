import { useEffect, useState } from 'react';

// Devuelve el valor solo después de que deja de cambiar durante `ms` milisegundos.
export const useDebounce = <T,>(valor: T, ms = 350): T => {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setRetrasado(valor), ms);
    return () => clearTimeout(temporizador);
  }, [valor, ms]);

  return retrasado;
};
