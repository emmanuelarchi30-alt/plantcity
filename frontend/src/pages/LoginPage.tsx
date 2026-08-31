import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from '../utils/toast';
import './AuthPages.css';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = (location.state as { from?: Location })?.from?.pathname || '/';

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!email.trim()) newErrors.email = 'El email es obligatorio';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Email inválido';
    if (!password) newErrors.password = 'La contraseña es obligatoria';
    else if (password.length < 6) newErrors.password = 'Mínimo 6 caracteres';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login(email, password);

      if (email.trim().toLowerCase() === 'emmanuel@gmail.com') {
        toast.success('¡Bienvenido, líder Emmanuel!');
      } else if (email.trim().toLowerCase() === 'admin@example.com') {
        toast.success('¡Bienvenido, usuario de prueba!');
      } else {
        toast.success('¡Bienvenido de nuevo!');
      }

      navigate(from, { replace: true });
    } catch (err: unknown) {
      const error = err as { response?: { status: number; data?: { message: string } } };
      if (error.response?.status === 401) {
        setErrors({ form: 'Credenciales inválidas' });
      } else if (error.response?.status === 400) {
        setErrors({ form: error.response.data?.message || 'Datos inválidos' });
      } else {
        setErrors({ form: 'Error al iniciar sesión. Intenta de nuevo.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Iniciar sesión</h1>
            <p>Accede a tu cuenta para gestionar favoritos</p>
          </div>

          <div
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '0.7rem 0.9rem',
              marginBottom: '1rem',
              color: '#f3f4f6',
              fontSize: '0.9rem',
              lineHeight: 1.5,
            }}
          >
            <strong style={{ display: 'block', marginBottom: '0.2rem' }}>Usuario de prueba</strong>
            <span>admin@example.com / admin123!</span>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {errors.form && (
              <div className="form-error" role="alert">
                {errors.form}
              </div>
            )}

            <div className="input-group">
              <label htmlFor="email" className="input-label">Email</label>
              <input
                type="email"
                id="email"
                className={`input-field ${errors.email ? 'input-error' : ''}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                autoComplete="email"
                disabled={isSubmitting}
                aria-invalid={errors.email ? 'true' : 'false'}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <span id="email-error" className="error-message" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="input-group">
              <label htmlFor="password" className="input-label">Contraseña</label>
              <input
                type="password"
                id="password"
                className={`input-field ${errors.password ? 'input-error' : ''}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={isSubmitting}
                aria-invalid={errors.password ? 'true' : 'false'}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              {errors.password && (
                <span id="password-error" className="error-message" role="alert">
                  {errors.password}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="loading-spinner-sm"></span>
                  Iniciando sesión...
                </>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </form>

          <p className="auth-footer">
            ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
          </p>
        </div>
      </div>
    </div>
  );
}