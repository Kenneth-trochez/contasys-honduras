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
// Gestión de usuarios y roles: solo administrador (el backend protege estas rutas con authorize(1)).
export const esAdministrador = (usuario: Usuario | null): boolean => {
  const rol = usuario?.rol?.nombre_rol ?? '';
  return rol.toLowerCase().trim() === 'administrador';
};

// Crear, editar, anular y reactivar facturas: administrador y contador (el auxiliar solo consulta).
export const puedeGestionarFacturas = tieneRolDeEscritura;

// Editar y cambiar el estado de terceros: administrador y contador. Crear también el auxiliar contable
// (así está definido en el backend, routes/terceros.ts).
export const puedeEditarTerceros = tieneRolDeEscritura;
