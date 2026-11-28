import client from './client';

export interface RolUsuario {
  id_rol: number;
  nombre_rol: string;
}

export interface Usuario {
  id_usuario: number;
  nombre_completo: string;
  email: string;
  id_rol?: number;
  estado?: string;
  rol: RolUsuario | null;
}

export interface LoginResponse {
  ok: boolean;
  token: string;
  usuario: Usuario;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export const login = (data: LoginCredentials): Promise<LoginResponse> =>
  client.post<LoginResponse>('/auth/login', data).then((response) => response.data);

export const obtenerSesion = (): Promise<Usuario> =>
  client.get<{ ok: boolean; usuario: Usuario }>('/auth/me').then((response) => response.data.usuario);


export interface SolicitarRecuperacion {
  email: string;
}

export interface RestablecerContrasena {
  email: string;
  pin: string;
  newPassword: string;
}

export interface AuthMessageResponse {
  ok: boolean;
  message: string;
  intentosRestantes?: number;
}

export const solicitarRecuperacion = (data: SolicitarRecuperacion): Promise<AuthMessageResponse> =>
  client.post<AuthMessageResponse>('/auth/forgot-password', data).then((response) => response.data);

export const restablecerContrasena = (data: RestablecerContrasena): Promise<AuthMessageResponse> =>
  client.post<AuthMessageResponse>('/auth/reset-password', data).then((response) => response.data);
