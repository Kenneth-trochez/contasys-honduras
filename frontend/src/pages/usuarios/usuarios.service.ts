import client, { ApiError } from '../../api/client';
import type { EstadoUsuario, FiltrosUsuario, Rol, Usuario, UsuarioInput } from './usuarios.types';

export { ApiError as UsuariosApiError };

interface UsuarioBackend {
  id_usuario: number;
  nombre_completo: string;
  email: string;
  id_rol: number;
  estado: EstadoUsuario;
  fecha_creacion?: string | null;
}

export const listarRoles = async (): Promise<Rol[]> => {
  const { data } = await client.get<{ ok: boolean; roles: Rol[] }>('/roles');
  return data.roles;
};

export const listarUsuarios = async (filtros: FiltrosUsuario = {}): Promise<Usuario[]> => {
  const { data } = await client.get<{ ok: boolean; usuarios: UsuarioBackend[] }>('/usuarios');
  const buscar = filtros.buscar?.trim().toLowerCase() ?? '';
  return data.usuarios
    .filter((usuario) => {
      const coincideBusqueda =
        !buscar ||
        usuario.nombre_completo.toLowerCase().includes(buscar) ||
        usuario.email.toLowerCase().includes(buscar);
      const coincideEstado = !filtros.estado || usuario.estado === filtros.estado;
      return coincideBusqueda && coincideEstado;
    })
    .map((usuario) => ({ ...usuario, fecha_creacion: usuario.fecha_creacion ?? '' }));
};

export const crearUsuario = async (datos: UsuarioInput): Promise<void> => {
  await client.post('/usuarios', datos);
};

export const editarUsuario = async (id: number, datos: UsuarioInput): Promise<void> => {
  await client.put(`/usuarios/${id}`, {
    nombre_completo: datos.nombre_completo,
    email: datos.email,
    id_rol: datos.id_rol,
  });
};

export const cambiarEstadoUsuario = async (id: number, estado: EstadoUsuario): Promise<void> => {
  await client.patch(`/usuarios/${id}/estado`, { estado });
};
