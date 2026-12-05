import type { Usuario } from '../api/auth';

const ROLES_ESCRITURA = ['administrador', 'contador'];

const tieneRolDeEscritura = (usuario: Usuario | null): boolean => {
  const rol = usuario?.rol?.nombre_rol ?? '';
  return ROLES_ESCRITURA.includes(rol.toLowerCase().trim());
};

// Registrar movimientos: administrador y contador. Ver el historial: también auxiliar contable.
export const puedeRegistrarMovimientos = tieneRolDeEscritura;

// Crear, editar, subir imagen y cambiar estado de productos: administrador y contador.
export const puedeGestionarProductos = tieneRolDeEscritura;
