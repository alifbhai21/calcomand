import React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import AuthLayout, {
  FormBanner, PasswordField, SubmitButton, TextField,
  navigateAfterAuth, type FormAlert,
} from './auth/AuthLayout';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginView() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [alert, setAlert] = useState<FormAlert | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const next: typeof fieldErrors = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.success && data.user) {
        signIn(data.user);
        setAlert({ kind: 'success', message: 'Signed in successfully. Taking you to your dashboard…' });
        setTimeout(() => navigateAfterAuth(navigate, data.user), 600);
        return;
      }

      const message =
        (typeof data?.error === 'object' ? data.error?.message : data?.error) ||
        data?.message ||
        (res.status === 401
          ? 'Invalid email or password.'
          : 'Could not sign in right now. Your calculators remain available — please try again shortly.');
      setAlert({ kind: 'error', message });
    } catch {
      setAlert({
        kind: 'error',
        message: 'Account service unreachable. You can keep using all calculators as a guest.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to your account."
      subtitle="Access saved calculations, history, favorites and your personal dashboard across devices."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-[var(--accent)] underline-offset-2 hover:underline">
            Create a free account
          </Link>
          <span className="mx-2 opacity-40">·</span>
          <Link to="/" className="font-medium underline-offset-2 hover:text-[var(--text)] hover:underline">
            Continue as guest
          </Link>
        </>
      }
    >
      <h2 className="mb-1 text-lg font-bold tracking-tight text-[var(--text)]">Log in</h2>
      <p className="mb-5 text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
        Optional — only needed for saving your work.
      </p>

      {alert && <div className="mb-4"><FormBanner alert={alert} /></div>}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          id="email" label="Email address" type="email" icon="mail"
          value={email} onChange={(v) => { setEmail(v); if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined })); }}
          placeholder="name@example.com" autoComplete="email" required error={fieldErrors.email}
        />
        <PasswordField
          id="password" label="Password"
          value={password} onChange={(v) => { setPassword(v); if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined })); }}
          placeholder="Your password" autoComplete="current-password" required error={fieldErrors.password}
        />
        <div className="pt-1">
          <SubmitButton loading={loading}>Log in</SubmitButton>
        </div>
      </form>
    </AuthLayout>
  );
}
