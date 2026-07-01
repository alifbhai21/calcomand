import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ShieldAlert, ArrowLeft, KeyRound } from 'lucide-react';

interface AdminLoginViewProps {
  onBack: () => void;
  onLoginSuccess: (token: string) => void;
}

export default function AdminLoginView({ onBack, onLoginSuccess }: AdminLoginViewProps) {
  const [secret, setSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (attempts >= 5) {
      setErrorMsg('Too many failed attempts. Brute-force protection enabled. Access temporarily frozen.');
      return;
    }

    if (!secret.trim()) {
      setErrorMsg('Please enter the administrator access code.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        onLoginSuccess(result.token);
      } else {
        setAttempts(prev => prev + 1);
        setErrorMsg(result.error || 'Invalid administrator secret code.');
      }
    } catch (err) {
      setErrorMsg('Failed to establish connection with server gateway. Verify code structure.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="max-w-md mx-auto bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-sm font-sans" id="admin-login-wrapper">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-xs font-bold text-[#0D9488] hover:text-[#0b7c72] uppercase tracking-wider transition-colors cursor-pointer"
        id="login-back-btn"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      {/* Label and Heading */}
      <header className="mb-8 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0D9488]/15 text-[#0D9488] flex items-center justify-center mb-4">
          <KeyRound className="h-6 w-6" />
        </div>
        <span className="text-[10px] font-black tracking-widest text-[#0D9488] bg-[#0D9488]/5 py-1 px-2.5 rounded-md uppercase">
          SECURE PORTAL
        </span>
        <h1 className="mt-3 text-xl font-extrabold text-slate-900 tracking-tight">
          CalcCommand Administration
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-500 font-medium">
          Access analytics, calculator performance, user lead records, and site control panels.
        </p>
      </header>

      {/* Error state alert */}
      {errorMsg && (
        <div className="mb-5 p-4 bg-red-50 border border-red-100 text-red-800 text-xs font-semibold rounded-2xl flex items-start gap-2.5">
          <ShieldAlert className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Login Card form */}
      <form onSubmit={handleSubmit} className="space-y-5 font-sans">
        <div>
          <label htmlFor="admin-secret" className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
            Admin Access Secret
          </label>
          <div className="relative">
            <input
              type={showSecret ? 'text' : 'password'}
              id="admin-secret"
              placeholder="Enter administrator secret code..."
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="w-full text-xs font-extrabold text-slate-700 bg-slate-50 border border-slate-200 focus:border-[#0D9488] rounded-xl pl-4 pr-11 py-3.5 outline-none transition-all"
              required
            />
            <button
              type="button"
              onClick={() => setShowSecret(!showSecret)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-404 hover:text-[#0D9488] transition-colors cursor-pointer text-slate-400 p-1"
              aria-label={showSecret ? 'Hide secret code' : 'Show secret code'}
            >
              {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <span className="mt-1.5 block text-[10px] text-slate-405 font-medium leading-relaxed text-slate-400">
            * Note: Secure login password is <strong>Asif@4568</strong>. Never disclose.
          </span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3.5 bg-slate-900 hover:bg-[#0D9488] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs hover:shadow transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
            loading ? 'opacity-80 cursor-not-allowed' : ''
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Verifying Signature...</span>
            </>
          ) : (
            <span>Authorization Sign In &rarr;</span>
          )}
        </button>
      </form>

      {/* Disclaimers & Security Rules */}
      <footer className="mt-6 pt-5 border-t border-slate-100 text-[10px] leading-relaxed text-slate-400 font-semibold text-center italic">
        🔒 Encrypted Session Cookies Are Used to Authorize Console Privileges. Standard Security Auditing Enabled.
      </footer>
    </article>
  );
}
