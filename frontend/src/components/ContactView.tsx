import React, { useState } from 'react';

interface ContactViewProps {
  onBack: () => void;
}

export default function ContactView({ onBack }: ContactViewProps) {
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'General Question', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const faqItems = [
    { q: 'Are the calculators truly free?', a: 'Yes. All 30 calculators are completely free with no hidden charges or premium upsells.' },
    { q: 'How accurate are the results?', a: 'We use industry-standard financial formulas verified to four decimal places for maximum precision.' },
    { q: 'Do I need to create an account?', a: 'No account is required for basic calculations. Sign up to save calculations and access history.' },
    { q: 'Can I export my results?', a: 'Yes. You can copy results, share links, export CSV schedules, and print PDF reports.' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) { setErrorMsg('All fields are required.'); return; }
    setLoading(true); setErrorMsg('');
    try {
      const res = await fetch('/api/contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
      if (res.ok) { setSuccess(true); setFormData({ name: '', email: '', subject: 'General Question', message: '' }); }
      else setErrorMsg('Submission failed. Please try again.');
    } catch { setErrorMsg('Network error.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="calc-key px-3 py-1.5 text-xs font-[var(--font-lcd)]">← BACK</button>

      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-[var(--radius-shell)] shadow-[var(--shadow-shell)] overflow-hidden">
        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-4 py-2">
          <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">CONTACT</span>
        </div>

        <div className="p-6 md:p-8">
          <div className="mb-6">
            <div className="font-[var(--font-lcd)] text-[var(--accent)] text-[10px] uppercase tracking-wider mb-2">GET IN TOUCH</div>
            <h1 className="text-2xl font-bold text-[var(--text)]">Contact Us</h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              {[
                { label: 'NAME', key: 'name', type: 'text' },
                { label: 'EMAIL', key: 'email', type: 'email' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">{field.label}</label>
                  <input type={field.type} value={(formData as any)[field.key]} required
                    onChange={(e) => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
                    className="w-full bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] px-3 py-2 outline-none focus:border-[var(--accent)] mt-1" />
                </div>
              ))}
              <div>
                <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">SUBJECT</label>
                <select value={formData.subject} onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] px-3 py-2 outline-none mt-1 cursor-pointer">
                  {['General Question', 'Bug Report', 'Feature Request', 'Business Inquiry'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">MESSAGE</label>
                <textarea value={formData.message} required rows={4}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] px-3 py-2 outline-none focus:border-[var(--accent)] mt-1 resize-none" />
              </div>

              {errorMsg && <div className="text-[var(--danger)] text-xs font-[var(--font-lcd)]">{errorMsg}</div>}
              {success && <div className="text-[var(--accent)] text-xs font-[var(--font-lcd)]">MESSAGE SENT SUCCESSFULLY</div>}

              <button type="submit" disabled={loading}
                className="calc-key calc-key-accent px-6 py-2 text-xs font-[var(--font-lcd)] disabled:opacity-40">
                {loading ? 'SENDING...' : 'SEND MESSAGE'}
              </button>
            </form>

            {/* FAQ */}
            <div className="space-y-2">
              <div className="font-[var(--font-lcd)] text-[10px] text-[var(--accent)] uppercase tracking-wider mb-3">FAQ</div>
              {faqItems.map((faq, idx) => (
                <div key={idx} className="border border-[var(--border)] bg-[var(--input-bg)]">
                  <button onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                    className="flex w-full items-center justify-between p-3 text-left text-xs font-[var(--font-lcd)] text-[var(--text)]">
                    <span>{faq.q}</span>
                    <span className="text-[var(--text-muted)]">{openFaqIdx === idx ? '−' : '+'}</span>
                  </button>
                  {openFaqIdx === idx && (
                    <div className="px-3 pb-3 text-[11px] text-[var(--text-muted)] border-t border-[var(--border)] pt-2" style={{ fontFamily: 'var(--font-body)' }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
