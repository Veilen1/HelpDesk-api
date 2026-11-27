import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import AuthShell from '../components/AuthShell';
import { ErrorMessage } from '../components/ui';

interface LocationState {
  from?: string;
}

/** Cuenta pública de demostración (rol AGENT, sin permisos de administración). */
const DEMO_EMAIL = 'demo@helpdesk.com';
const DEMO_PASSWORD = 'Demo2026!';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as LocationState | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir la demo');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <AuthShell
      kicker="Acceso · sesión"
      title="Entrar a la mesa"
      subtitle="Usá la cuenta con la que abriste tus tickets."
      footer={
        <>
          ¿Todavía no tenés cuenta?{' '}
          <Link
            to="/register"
            className="font-medium text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent"
          >
            Crear una
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-5">
          <ErrorMessage message={error} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label" htmlFor="email">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="cliente@ejemplo.com"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="password">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            minLength={6}
            required
          />
        </div>

        <button type="submit" className="btn-primary w-full" disabled={loading || demoLoading}>
          {loading ? 'Verificando…' : 'Entrar'}
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-ink/15" />
        <span className="font-mono text-[10px] uppercase tracking-label text-ink-400">o</span>
        <span className="h-px flex-1 bg-ink/15" />
      </div>

      <button
        type="button"
        onClick={handleDemo}
        disabled={loading || demoLoading}
        aria-describedby="demo-hint"
        className="btn-secondary mt-4 w-full"
      >
        {demoLoading ? 'Abriendo demo…' : 'Entrar como demo'}
      </button>

      <div id="demo-hint" className="mt-4 border border-ink/15 bg-paper-100/60 px-3 py-2.5">
        <p className="font-mono text-[10px] uppercase tracking-label text-ink-400">
          Cuenta de demostración
        </p>
        <p className="mt-1 font-mono text-[11px] tracking-stamp text-ink-700">
          demo@helpdesk.com · Demo2026!
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-500">
          Perfil de agente: bandeja, asignación, comentarios y auditoría.
        </p>
      </div>
    </AuthShell>
  );
}
