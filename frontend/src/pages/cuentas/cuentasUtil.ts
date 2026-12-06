import type { Cuenta, EstadoCuenta } from '../../api/cuentas';

export interface NodoCuenta {
  cuenta: Cuenta;
  hijos: NodoCuenta[];
}

export interface FilaCuenta {
  cuenta: Cuenta;
  profundidad: number;
  tieneHijos: boolean;
}

// Convierte la lista plana del backend en un árbol usando idCuentaPadre.
// Si el padre no está en la lista (por ejemplo al filtrar), la cuenta se muestra como raíz.
export const construirArbol = (cuentas: Cuenta[]): NodoCuenta[] => {
  const nodos = new Map<number, NodoCuenta>();
  cuentas.forEach((c) => nodos.set(c.idCuenta, { cuenta: c, hijos: [] }));

  const raices: NodoCuenta[] = [];
  nodos.forEach((nodo) => {
    const idPadre = nodo.cuenta.idCuentaPadre;
    const padre = idPadre !== null ? nodos.get(idPadre) : undefined;
    if (padre) padre.hijos.push(nodo);
    else raices.push(nodo);
  });
  return raices;
};

// Convierte el árbol en filas para la tabla, mostrando solo los hijos de los nodos expandidos
export const aplanarArbol = (
  nodos: NodoCuenta[],
  expandidas: Set<number>,
  profundidad = 0
): FilaCuenta[] =>
  nodos.flatMap((nodo) => [
    { cuenta: nodo.cuenta, profundidad, tieneHijos: nodo.hijos.length > 0 },
    ...(expandidas.has(nodo.cuenta.idCuenta)
      ? aplanarArbol(nodo.hijos, expandidas, profundidad + 1)
      : []),
  ]);

export const claseEstadoCuenta = (estado: EstadoCuenta) =>
  estado === 'Activo' ? 'text-bg-success' : 'text-bg-secondary';