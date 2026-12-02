import axios, { AxiosError } from 'axios';

export class ApiError extends Error {
  status: number;
  errors?: string[];

  constructor(message: string, status: number, errors?: string[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('contasys_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  else delete config.headers.Authorization;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; errors?: string[] }>) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const esEndpointPublico = [
      '/auth/login',
      '/auth/forgot-password',
      '/auth/reset-password',
      '/auth/me',
    ].some((endpoint) => url.includes(endpoint));

    // No cerrar ni redirigir por credenciales incorrectas o errores del flujo
    // de recuperación. Un 401 en un módulo protegido sí invalida la sesión.
    if (status === 401 && !esEndpointPublico) {
      window.dispatchEvent(new Event('contasys:unauthorized'));
    }

    const data = error.response?.data;
    return Promise.reject(
      new ApiError(
        data?.message || error.message || 'Error al procesar la solicitud',
        status ?? 500,
        Array.isArray(data?.errors) ? data.errors : undefined,
      ),
    );
  },
);

export default client;
