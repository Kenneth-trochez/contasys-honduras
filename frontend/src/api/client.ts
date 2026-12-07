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
  (error: AxiosError<{ message?: string; mensaje?: string; errors?: string[] }>) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const esEndpointPublico = [
      '/auth/login',
      '/auth/forgot-password',
      '/auth/reset-password',
      '/auth/me',
    ].some((endpoint) => url.includes(endpoint));

    if (status === 401 && !esEndpointPublico) {
      window.dispatchEvent(new Event('contasys:unauthorized'));
    }

    // Sin respuesta: el backend está apagado o no hay red. Axios solo diría "Network Error" (en inglés).
    if (!error.response) {
      return Promise.reject(
        new ApiError('No se pudo conectar con el servidor. Verifica que el backend esté encendido.', 0),
      );
    }

    const data = error.response.data;
    return Promise.reject(
      new ApiError(
        data?.message || data?.mensaje || 'Error al procesar la solicitud.',
        status ?? 500,
        Array.isArray(data?.errors) ? data.errors : undefined,
      ),
    );
  },
);

export default client;