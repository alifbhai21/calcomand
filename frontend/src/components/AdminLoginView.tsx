import React, { useState } from 'react';

interface AdminLoginViewProps {
  onBack: () => void;
  onLoginSuccess: (token: string) => void;
}

export default function AdminLoginView({ onBack, onLoginSuccess }: AdminLoginViewProps) {
  const [secret, setSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (attempts >= 5) { setErrorMsg('TOO MANY ATTEMPTS. ACCESS FROZEN.'); return; }
    if (!secret.trim()) { setErrorMsg('ENTER ACCESS CODE.'); return; }
    setLoading(true);
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret }) });
      const result = await response.json();
      if (response.ok && result.success) { onLoginSuccess(result.token); }
      else { setAttempts(prev => prev + 1); setErrorMsg(result.error || 'INVALID CODE.'); }
    } catch { setErrorMsg('CONNECTION FAILED.'); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="calc-key px-3 py-1.5 text-xs font-[var(--font-lcd)]">← BACK</button>

      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-[var(--radius-shell)] shadow-[var(--shadow-shell)] overflow-hidden">
        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-4 py-2 text-center">
          <span className="font-[var(--font-lcd)] text-[10px] text-[var(--warning)] uppercase tracking-wider">SECURE PORTAL</span>
        </div>

        <div className="p-6 md:p-8">
          <div className="text-center mb-6">
            <div className="font-[var(--font-dseg)] text-3xl text-[var(--accent)] mb-2">⊕</div>
            <h1 className="text-lg font-bold text-[var(--text)]">CALCCOMMAND ADMINISTRATION</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1" style={{ fontFamily: 'var(--font-body)' }}>
              Access analytics, user records, and site controls.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-xs font-[var(--font-lcd)]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase block mb-1">ADMIN ACCESS CODE</label>
              <input type="password" placeholder="ENTER SECRET CODE..." value={secret} onChange={(e) => setSecret(e.target.value)}
                className="w-full bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] px-3 py-2.5 outline-none focus:border-[var(--accent)]" required />
            </div>
            <button type="submit" disabled={loading}
              className={`calc-key calc-key-accent w-full py-2.5 text-xs font-[var(--font-lcd)] disabled:opacity-40`}>
              {loading ? 'VERIFYING...' : 'AUTHORIZE SIGN IN →'}
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-[var(--border)] text-center">
            <span className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)] uppercase">
              🔒 ENCRYPTED SESSION · STANDARD AUDITING ENABLED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
