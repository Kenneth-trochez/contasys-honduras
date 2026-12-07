// Contexto de sesión y hook useAuth. El componente AuthProvider vive en AuthProvider.tsx
// (separado para que Fast Refresh funcione: un archivo con componentes solo debe exportar componentes).
import { createContext, useContext } from 'react';
import type { Usuario } from '../api/auth';

export interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  return context;
}
