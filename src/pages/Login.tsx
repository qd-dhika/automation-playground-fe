import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../components/AuthShell';
import { login } from '../api/auth';
import { useAuthStore } from '../store/auth';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email) { setError('Email is required'); return; }
    if (!password) { setError('Password is required'); return; }
    setLoading(true);
    try {
      const result = await login(email, password);
      setAuth(result.user, result.accessToken, result.refreshToken);
      navigate(result.user.role === 'admin' ? '/admin' : '/');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div data-testid="login-page">
      <AuthShell title="Login" subtitle="Welcome back. Sign in to continue shopping.">
        <form onSubmit={handleSubmit} data-testid="login-form" className="space-y-4" noValidate>
        {error && (
          <p data-testid="login-error-message" className="alert-error">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            data-testid="login-email-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            type="password"
            data-testid="login-password-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          data-testid="login-submit-btn"
          disabled={loading}
          className="btn-primary w-full py-3!"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <p className="text-center text-sm text-slate-500">
          Don&apos;t have an account?{' '}
          <Link to="/register" data-testid="login-register-link" className="font-semibold text-primary hover:underline">
            Register
          </Link>
        </p>
      </form>
      </AuthShell>
    </div>
  );
}
