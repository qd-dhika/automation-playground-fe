import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../components/AuthShell';
import { register } from '../api/auth';

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();

  function validate() {
    const e: Record<string, string> = {};
    if (!name) e.name = 'Name is required';
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email format';
    if (!password) e.password = 'Password is required';
    else if (password.length < 8) e.password = 'Password must be at least 8 characters';
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/login');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      setServerError(e.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div data-testid="register-page">
      <AuthShell title="Create Account" subtitle="Join in less than a minute.">
        <form onSubmit={handleSubmit} data-testid="register-form" className="space-y-4" noValidate>
        {serverError && (
          <p data-testid="register-error-message" className="alert-error">
            {serverError}
          </p>
        )}
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input
            id="name"
            type="text"
            data-testid="register-name-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            placeholder="Your Name"
          />
          {errors.name && <p data-testid="register-name-error" className="text-[#8f2f2f] text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            data-testid="register-email-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            placeholder="you@example.com"
          />
          {errors.email && <p data-testid="register-email-error" className="text-[#8f2f2f] text-xs mt-1">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            type="password"
            data-testid="register-password-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            placeholder="Min. 8 characters"
          />
          {errors.password && <p data-testid="register-password-error" className="text-[#8f2f2f] text-xs mt-1">{errors.password}</p>}
        </div>
        <button
          type="submit"
          data-testid="register-submit-btn"
          disabled={loading}
          className="btn-primary w-full py-3!"
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
        <p className="text-center text-xs text-slate-500">
          By creating an account you agree to the{' '}
          <a href="/terms" target="_blank" rel="noreferrer" data-testid="terms-link" className="font-semibold text-primary hover:underline">Terms</a>.
        </p>
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" data-testid="register-login-link" className="font-semibold text-primary hover:underline">Login</Link>
        </p>
      </form>
      </AuthShell>
    </div>
  );
}
