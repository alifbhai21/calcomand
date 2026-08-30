import React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle, ArrowRight, Calculator as CalculatorIcon, Check,
  CheckCircle2, Eye, EyeOff, LayoutDashboard, Loader2, Lock, Mail, Save, User as UserIcon,
} from 'lucide-react';
import { useAuth, type SessionUser } from '../../auth/AuthContext';

/* ── Shared field primitives ─────────────────────────── */

interface FieldErrorProps { id: string; message?: string }

function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[var(--danger)]">
      <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
  icon?: 'mail' | 'lock' | 'user';
  trailing?: React.ReactNode;
}

const FIELD_ICONS = { mail: Mail, lock: Lock, user: UserIcon };

export function TextField({
  id, label, type = 'text', value, onChange, placeholder, autoComplete, error, required, icon, trailing,
}: TextFieldProps) {
  const Icon = icon ? FIELD_ICONS[icon] : null;
  const describedBy = error ? `${id}-error` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
        {label}
        {required && <span className="ml-1 text-[var(--accent)]" aria-hidden="true">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[var(--text-muted)]" aria-hidden="true">
            <Icon className="h-4 w-4" />
          </span>
        )}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-[var(--radius-key)] border bg-[var(--input-bg)] text-sm font-medium text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)]/60 focus:bg-[var(--input-hover)]
            ${icon ? 'pl-9' : 'pl-3.5'} ${trailing ? 'pr-10' : 'pr-3.5'}
            ${error ? 'border-[var(--danger)]' : 'border-[var(--border)] focus:border-[var(--accent)]'}`}
        />
        {trailing && <span className="absolute inset-y-0 right-0 flex items-center">{trailing}</span>}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function PasswordField(props: Omit<TextFieldProps, 'type' | 'icon'> & { icon?: 'lock' }) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      icon="lock"
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="mr-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      }
    />
  );
}

export interface FormAlert { kind: 'error' | 'success'; message: string }

export function FormBanner({ alert }: { alert: FormAlert | null }) {
  if (!alert) return null;
  const isError = alert.kind === 'error';
  return (
    <div
      role="alert"
      aria-live="polite"
      className={`flex items-start gap-2.5 rounded-[var(--radius-key)] border p-3.5 text-xs font-medium leading-relaxed ${
        isError
          ? 'border-[#FECACA] bg-[var(--danger-bg)] text-[#B91C1C]'
          : 'border-[#BBF7D0] bg-[var(--success-bg)] text-[#15803D]'
      }`}
    >
      {isError
        ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>{alert.message}</span>
    </div>
  );
}

export function SubmitButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-key)] bg-[var(--accent)] text-sm font-bold uppercase tracking-wide text-[var(--text-on-accent)] transition-all hover:bg-[var(--accent-hover)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Please wait…
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

/* ── Page shell ──────────────────────────────────────── */

const BENEFITS = [
  { Icon: Save, title: 'Save calculations', desc: 'Keep results and full schedules for later.' },
  { Icon: LayoutDashboard, title: 'Personal dashboard', desc: 'History, favorites and usage insights.' },
];

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export default function AuthLayout({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-10 md:px-6">
      <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: value panel */}
        <div className="order-2 space-y-8 lg:order-1 lg:col-span-6">
          <p className="font-[var(--font-lcd)] text-[11px] uppercase tracking-[0.25em] text-[var(--accent)]">
            {eyebrow}
          </p>
          <h1 className="max-w-md text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">
            {title}
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
            {subtitle}
          </p>

          <ul className="max-w-md space-y-3">
            {BENEFITS.map(({ Icon, title: t, desc }) => (
              <li key={t} className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--input-bg)] p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-key)] bg-[var(--surface-2)] text-[var(--accent)]">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text)]">{t}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {/* Guest-first reassurance */}
          <div className="flex max-w-md items-start gap-2.5 rounded-[var(--radius-card)] border border-dashed border-[var(--border-strong)] p-4">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
              An account is optional — all{' '}
              <button type="button" onClick={() => navigate('/')} className="font-semibold text-[var(--accent)] underline-offset-2 hover:underline">
                30 calculators
              </button>{' '}
              work fully without signing in.
            </p>
          </div>
        </div>

        {/* Right: form card */}
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.32, ease: [0.2, 0, 0, 1] }}
          className="order-1 w-full max-w-md justify-self-center lg:order-2 lg:col-span-6"
        >
          <div className="rounded-[var(--radius-shell)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-shell)] sm:p-8">
            <Link
              to="/"
              className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)] transition-colors hover:text-[var(--accent)]"
              aria-label="CalcCommand home"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--text-on-accent)]">
                <CalculatorIcon className="h-4 w-4" size={16} aria-hidden="true" />
              </span>
              CalcCommand
            </Link>
            {children}
            <div className="mt-6 border-t border-[var(--border)] pt-5 text-center text-xs text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
              {footer}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ── Post-auth navigation honoring pending calculator deep-links ── */

export function navigateAfterAuth(navigate: (path: string) => void, user: SessionUser | null) {
  const pending = sessionStorage.getItem('authRedirect');
  if (pending) {
    sessionStorage.removeItem('authRedirect');
    navigate('/?calc=' + encodeURIComponent(pending));
    return;
  }
  void user;
  navigate('/dashboard');
}
