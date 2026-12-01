import type { Usuario } from '../api/auth';

const ROLES_AJUSTAR = ['administrador', 'contador'];

export const puedeAjustarInventario = (usuario: Usuario | null): boolean => {
  const rol = usuario?.rol?.nombre_rol ?? '';
  return ROLES_AJUSTAR.includes(rol.toLowerCase().trim());
};
