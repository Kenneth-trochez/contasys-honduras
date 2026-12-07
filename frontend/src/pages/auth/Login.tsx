import { useState, type FormEvent } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [errores, setErrores] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={destino} replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setError('');
    const encontrados: { email?: string; password?: string } = {};
    const correo = email.trim();
    if (!correo) encontrados.email = 'Escribe tu correo electrónico.';
    else if (!CORREO_VALIDO.test(correo)) encontrados.email = 'El correo electrónico no tiene un formato válido.';
    if (!password) encontrados.password = 'Escribe tu contraseña.';
    setErrores(encontrados);
    if (encontrados.email || encontrados.password) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-wrap">
      <section className="login-card">
        <div className="login-brand">
          <span className="brand text-dark">ContaSys <span>Honduras</span></span>
        </div>
        <h1 className="login-title">Iniciar sesión</h1>
        <p className="login-sub">Ingresa tus credenciales para continuar.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="login-email">Correo electrónico</label>
            <input id="login-email" className={`form-control ${errores.email ? 'is-invalid' : ''}`} type="email" autoComplete="username" value={email} aria-describedby="login-email-error" onChange={(event) => { setEmail(event.target.value); setError(''); setErrores((e) => ({ ...e, email: undefined })); }} />
            <div id="login-email-error" className="invalid-feedback">{errores.email}</div>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="login-password">Contraseña</label>
            <input id="login-password" className={`form-control ${errores.password ? 'is-invalid' : ''}`} type="password" autoComplete="current-password" value={password} aria-describedby="login-password-error" onChange={(event) => { setPassword(event.target.value); setError(''); setErrores((e) => ({ ...e, password: undefined })); }} />
            <div id="login-password-error" className="invalid-feedback">{errores.password}</div>
          </div>
          <button className="btn btn-primary w-100" type="submit" disabled={submitting || loading}>
            {submitting ? 'Validando...' : 'Iniciar sesión'}
          </button>
        </form>
        <div className="login-forgot-link">
          <Link to="/recuperar-contrasena">¿Olvidaste tu contraseña?</Link>
        </div>
      </section>
    </main>
  );
}
