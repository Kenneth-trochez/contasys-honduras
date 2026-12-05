import type { Usuario } from '../api/auth';

const ROLES_REGISTRAR = ['administrador', 'contador'];

// Registrar movimientos: administrador y contador. Ver el historial: también auxiliar contable.
export const puedeRegistrarMovimientos = (usuario: Usuario | null): boolean => {
  const rol = usuario?.rol?.nombre_rol ?? '';
  return ROLES_REGISTRAR.includes(rol.toLowerCase().trim());
};

// Gestión de usuarios y roles: solo administrador (el backend protege estas rutas con authorize(1)).
export const esAdministrador = (usuario: Usuario | null): boolean => {
  const rol = usuario?.rol?.nombre_rol ?? '';
  return rol.toLowerCase().trim() === 'administrador';
};
