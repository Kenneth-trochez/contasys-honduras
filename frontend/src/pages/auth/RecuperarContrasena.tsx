import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../../api/client';
import { restablecerContrasena, solicitarRecuperacion } from '../../api/auth';

type Paso = 'correo' | 'pin' | 'exito';

export function RecuperarContrasenaPage() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState<Paso>('correo');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [errorCorreo, setErrorCorreo] = useState('');
  const [loading, setLoading] = useState(false);

  const mensajeError = (err: unknown) =>
    err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'No fue posible completar la solicitud.';

  const solicitarPin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    setMensaje('');
    const correo = email.trim();
    if (!correo) {
      setErrorCorreo('Escribe el correo de tu cuenta.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setErrorCorreo('El correo electrónico no tiene un formato válido.');
      return;
    }
    setErrorCorreo('');
    setLoading(true);
    try {
      const response = await solicitarRecuperacion({ email: email.trim().toLowerCase() });
      setMensaje(response.message || 'Si el correo está registrado, recibirás un PIN de recuperación.');
      setPaso('pin');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setLoading(false);
    }
  };

  const cambiarPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    setMensaje('');

    if (!/^\d{6}$/.test(pin)) {
      setError('El PIN debe contener exactamente seis dígitos.');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const response = await restablecerContrasena({
        email: email.trim().toLowerCase(),
        pin,
        newPassword: password,
      });
      setMensaje(response.message || 'Contraseña actualizada correctamente.');
      setPaso('exito');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-wrap">
      <section className="login-card recovery-card">
        <div className="login-brand">
          <span className="brand text-dark">ContaSys <span>Honduras</span></span>
        </div>

        {paso === 'correo' && (
          <>
            <h1 className="login-title">Recuperar contraseña</h1>
            <p className="login-sub">Ingresa el correo asociado a tu cuenta. Te enviaremos un PIN de recuperación.</p>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <form onSubmit={solicitarPin} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="recovery-email">Correo electrónico</label>
                <input id="recovery-email" className={`form-control ${errorCorreo ? 'is-invalid' : ''}`} type="email" autoComplete="email" value={email} aria-describedby="recovery-email-error" onChange={(event) => { setEmail(event.target.value); setErrorCorreo(''); setError(''); }} />
                <div id="recovery-email-error" className="invalid-feedback">{errorCorreo}</div>
              </div>
              <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                {loading ? 'Enviando...' : 'Enviar PIN de recuperación'}
              </button>
            </form>
          </>
        )}

        {paso === 'pin' && (
          <>
            <h1 className="login-title">Restablecer contraseña</h1>
            <p className="login-sub">Introduce el PIN enviado a {email} y establece tu nueva contraseña.</p>
            {mensaje && <div className="alert alert-info" role="status">{mensaje}</div>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <form onSubmit={cambiarPassword} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="recovery-pin">PIN de seis dígitos</label>
                <input id="recovery-pin" className="form-control" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }} />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="new-password">Nueva contraseña</label>
                <input id="new-password" className="form-control" type="password" autoComplete="new-password" value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }} />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="confirm-password">Confirmar nueva contraseña</label>
                <input id="confirm-password" className="form-control" type="password" autoComplete="new-password" value={confirmarPassword} onChange={(event) => { setConfirmarPassword(event.target.value); setError(''); }} />
              </div>
              <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                {loading ? 'Actualizando...' : 'Cambiar contraseña'}
              </button>
              <button className="btn btn-outline-secondary w-100 mt-2" type="button" disabled={loading} onClick={() => { setPaso('correo'); setPin(''); setPassword(''); setConfirmarPassword(''); setError(''); setMensaje(''); }}>
                Usar otro correo
              </button>
            </form>
          </>
        )}

        {paso === 'exito' && (
          <>
            <div className="alert alert-success" role="status">{mensaje}</div>
            <h1 className="login-title">Contraseña actualizada</h1>
            <p className="login-sub">Ya puedes iniciar sesión con tu nueva contraseña.</p>
            <button className="btn btn-primary w-100" type="button" onClick={() => navigate('/login', { replace: true })}>
              Volver al inicio de sesión
            </button>
          </>
        )}

        {paso !== 'exito' && (
          <div className="recovery-back"><Link to="/login">Volver al inicio de sesión</Link></div>
        )}
      </section>
    </main>
  );
}
