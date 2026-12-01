import type { Usuario } from '../api/auth';

const ROLES_REGISTRAR = ['administrador', 'contador'];

// Registrar movimientos: administrador y contador. Ver el historial: también auxiliar contable.
export const puedeRegistrarMovimientos = (usuario: Usuario | null): boolean => {
  const rol = usuario?.rol?.nombre_rol ?? '';
  return ROLES_REGISTRAR.includes(rol.toLowerCase().trim());
};
