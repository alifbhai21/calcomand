import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export default function ProfileView({ onBack }: { onBack: () => void }) {
  const [user, setUser] = useState<{ fullName: string; email: string; profilePhoto?: string } | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const uStr = sessionStorage.getItem('authorizedUser');
    if (uStr) {
      try {
        const u = JSON.parse(uStr);
        setUser(u);
        setFirstName(u.firstName || '');
        setLastName(u.lastName || '');
        setEmail(u.email || '');
      } catch {}
    }
  }, []);

  const handleSave = async () => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email })
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Profile updated.' });
        const updated = { ...user, firstName, lastName, fullName: `${firstName} ${lastName}`.trim(), email };
        sessionStorage.setItem('authorizedUser', JSON.stringify(updated));
        window.dispatchEvent(new Event('user-avatar-updated'));
      } else {
        setMessage({ type: 'error', text: 'Update failed.' });
      }
    } catch { setMessage({ type: 'error', text: 'Network error.' }); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="calc-key px-2 py-1.5 text-xs">←</button>
        <h1 className="font-[var(--font-lcd)] text-sm text-[var(--text)] uppercase tracking-wider">PROFILE</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Left: Summary */}
        <div className="md:col-span-2 lcd-viewport lcd-grid-overlay p-4">
          <div className="relative z-[3]">
            <div className="w-16 h-16 mx-auto mb-3 bg-[var(--accent)]/20 border border-[var(--accent)] flex items-center justify-center rounded-lg">
              {user?.profilePhoto ? (
                <img src={user.profilePhoto} alt="" className="w-full h-full object-cover rounded-lg" />
              ) : (
                <span className="font-[var(--font-lcd)] text-xl text-[var(--accent)]">
                  {user?.fullName ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '??'}
                </span>
              )}
            </div>
            <div className="font-[var(--font-lcd)] text-xs text-[var(--text)] text-center uppercase">{user?.fullName || 'User'}</div>
            <div className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] text-center mt-1">{user?.email}</div>
          </div>
        </div>

        {/* Right: Edit form */}
        <div className="md:col-span-3 lcd-viewport lcd-grid-overlay p-4">
          <div className="relative z-[3]">
            <div className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-4 pb-2 border-b border-[var(--border)]">
              EDIT PROFILE
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">FIRST NAME</label>
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-[var(--surface-2)] border border-[var(--border)] px-3 py-1.5 text-sm font-[var(--font-lcd)] text-[var(--text)] outline-none mt-1" />
              </div>
              <div>
                <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">LAST NAME</label>
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-[var(--surface-2)] border border-[var(--border)] px-3 py-1.5 text-sm font-[var(--font-lcd)] text-[var(--text)] outline-none mt-1" />
              </div>
              <div>
                <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">EMAIL</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[var(--surface-2)] border border-[var(--border)] px-3 py-1.5 text-sm font-[var(--font-lcd)] text-[var(--text)] outline-none mt-1" />
              </div>
            </div>

            {message && (
              <div className={`mt-3 p-2 text-xs font-[var(--font-lcd)] ${
                message.type === 'success' ? 'text-[var(--accent)]' : 'text-[var(--danger)]'
              }`}>
                {message.text}
              </div>
            )}

            <button onClick={handleSave} disabled={saving}
              className="calc-key calc-key-accent px-6 py-2 text-xs font-[var(--font-lcd)] mt-4 disabled:opacity-40">
              {saving ? 'SAVING...' : 'SAVE'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
