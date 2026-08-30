import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import React from 'react';
import { useAuth } from '../auth/AuthContext';
import AuthLayout, {
  FormBanner, PasswordField, SubmitButton, TextField,
  type FormAlert,
} from './auth/AuthLayout';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function SignupView() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string; email?: string; password?: string; confirmPassword?: string;
  }>({});
  const [alert, setAlert] = useState<FormAlert | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const next: typeof fieldErrors = {};
    if (!fullName.trim()) next.fullName = 'Enter your name.';
    else if (fullName.trim().length < 2) next.fullName = 'Name looks too short.';
    if (!email.trim()) next.email = 'Enter an email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Choose a password.';
    else if (password.length < 8) next.password = 'Use at least 8 characters.';
    if (!confirmPassword) next.confirmPassword = 'Confirm your password.';
    else if (confirmPassword !== password) next.confirmPassword = 'Passwords do not match.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    if (!validate()) return;

    setLoading(true);
    try {
      // Register (creates the account; does not start a session)
      const registerRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: fullName.trim(), email: email.trim(), password }),
      });
      const registerData = await registerRes.json().catch(() => null);

      if (!registerRes.ok || !registerData?.success) {
        const message =
          (typeof registerData?.error === 'object' ? registerData.error?.message : registerData?.error) ||
          registerData?.message ||
          'Could not create the account. Please try again.';
        setAlert({ kind: 'error', message });
        return;
      }

      // Auto-login to establish the cookie session
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const loginData = await loginRes.json().catch(() => null);

      if (loginRes.ok && loginData?.success && loginData.user) {
        signIn(loginData.user);
        setAlert({ kind: 'success', message: 'Account created. Welcome aboard…' });
        setTimeout(() => {
          // Returning to a pending calculator beats onboarding; otherwise run setup.
          const pending = sessionStorage.getItem('authRedirect');
          if (pending) {
            sessionStorage.removeItem('authRedirect');
            navigate('/?calc=' + encodeURIComponent(pending));
          } else {
            navigate('/onboarding');
          }
        }, 600);
        return;
      }

      // Registered but session failed — send to login with context
      setAlert({
        kind: 'success',
        message: 'Account created! Please sign in once to start your session.',
      });
      setTimeout(() => navigate('/login'), 900);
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
      eyebrow="Free forever"
      title="Create your free account."
      subtitle="Save calculations, build a history and sync favorites across devices. Takes less than a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--accent)] underline-offset-2 hover:underline">
            Log in
          </Link>
          <span className="mx-2 opacity-40">·</span>
          <Link to="/" className="font-medium underline-offset-2 hover:text-[var(--text)] hover:underline">
            Continue as guest
          </Link>
        </>
      }
    >
      <h2 className="mb-1 text-lg font-bold tracking-tight text-[var(--text)]">Sign up</h2>
      <p className="mb-5 text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
        No credit card. No obligation.
      </p>

      {alert && <div className="mb-4"><FormBanner alert={alert} /></div>}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          id="fullName" label="Full name" icon="user"
          value={fullName} onChange={(v) => { setFullName(v); if (fieldErrors.fullName) setFieldErrors((f) => ({ ...f, fullName: undefined })); }}
          placeholder="Alex Morgan" autoComplete="name" required error={fieldErrors.fullName}
        />
        <TextField
          id="email" label="Email address" type="email" icon="mail"
          value={email} onChange={(v) => { setEmail(v); if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined })); }}
          placeholder="name@example.com" autoComplete="email" required error={fieldErrors.email}
        />
        <PasswordField
          id="password" label="Password"
          value={password} onChange={(v) => { setPassword(v); if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined })); }}
          placeholder="At least 8 characters" autoComplete="new-password" required error={fieldErrors.password}
        />
        <PasswordField
          id="confirmPassword" label="Confirm password"
          value={confirmPassword} onChange={(v) => { setConfirmPassword(v); if (fieldErrors.confirmPassword) setFieldErrors((f) => ({ ...f, confirmPassword: undefined })); }}
          placeholder="Repeat password" autoComplete="new-password" required error={fieldErrors.confirmPassword}
        />
        <div className="pt-1">
          <SubmitButton loading={loading}>Create free account</SubmitButton>
        </div>
      </form>
    </AuthLayout>
  );
}
