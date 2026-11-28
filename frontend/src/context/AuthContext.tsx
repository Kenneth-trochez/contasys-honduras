import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { login as apiLogin, obtenerSesion, type Usuario } from '../api/auth';

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const TOKEN_KEY = 'contasys_token';
const USER_KEY = 'contasys_usuario';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUsuario(null);
  }, []);

  // Cualquier 401 recibido desde un endpoint protegido invalida la sesión global.
  useEffect(() => {
    const manejarSesionExpirada = () => logout();
    window.addEventListener('contasys:unauthorized', manejarSesionExpirada);
    return () => window.removeEventListener('contasys:unauthorized', manejarSesionExpirada);
  }, [logout]);

  // Al iniciar o recargar la aplicación, nunca confiamos solo en el token local:
  // lo validamos contra GET /auth/me antes de mostrar las rutas privadas.
  useEffect(() => {
    let activo = true;

    const restaurarSesion = async () => {
      const tokenGuardado = localStorage.getItem(TOKEN_KEY);

      if (!tokenGuardado) {
        if (activo) {
          setToken(null);
          setUsuario(null);
          setLoading(false);
        }
        return;
      }

      setToken(tokenGuardado);

      try {
        const usuarioActual = await obtenerSesion();
        if (!activo) return;

        setUsuario(usuarioActual);
        localStorage.setItem(USER_KEY, JSON.stringify(usuarioActual));
      } catch {
        if (activo) logout();
      } finally {
        if (activo) setLoading(false);
      }
    };

    void restaurarSesion();
    return () => {
      activo = false;
    };
  }, [logout]);

  const iniciarSesion = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const respuesta = await apiLogin({ email, password });
      if (!respuesta.ok || !respuesta.token || !respuesta.usuario) {
        throw new Error('El servidor no devolvió una sesión válida.');
      }

      localStorage.setItem(TOKEN_KEY, respuesta.token);
      localStorage.setItem(USER_KEY, JSON.stringify(respuesta.usuario));
      setToken(respuesta.token);
      setUsuario(respuesta.usuario);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo(() => ({
    usuario,
    token,
    loading,
    login: iniciarSesion,
    logout,
    isAuthenticated: Boolean(token && usuario),
  }), [usuario, token, loading, iniciarSesion, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  return context;
}
