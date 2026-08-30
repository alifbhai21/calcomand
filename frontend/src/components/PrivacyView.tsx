import { useState } from 'react';

interface PrivacyViewProps {
  onBack: () => void;
}

export default function PrivacyView({ onBack }: PrivacyViewProps) {
  const [openSection, setOpenSection] = useState<string | null>(null);

  const sections = [
    { id: '1', title: '1. Introduction & Overview', body: 'Welcome to CalcCommand. We value your digital security and privacy above everything. This privacy document outlines what data we capture, cookie policies, and your legal resource paths.' },
    { id: '2', title: '2. Information We Collect', body: 'Financial Calculator Inputs are processed strictly locally in your browser. Voluntary newsletter submissions collect your email. Standard server telemetry records IP addresses and browser strings for security.' },
    { id: '3', title: '3. Web Cookies & Ad Tracking', body: 'We utilize standard browser cookies to save your settings preferences. You can audit or decline cookies via your browser options. Disabling cookies will not hinder access to any calculator.' },
    { id: '4', title: '4. Google AdSense & Third-Party Vendors', body: 'Google AdSense displays tailored web banners using cookies. Users can opt-out of personalized advertising by reviewing Google Ad Policies.' },
    { id: '5', title: '5. Google Analytics Services', body: 'We utilize Google Analytics to gather anonymous aggregate audience traffic stats, measuring page duration, routing, referrers, and calculator utilization rates.' },
    { id: '6', title: '6. Data Security Protocols', body: 'All data is wrapped under 256-bit SSL encryption. Our host undergoes periodic penetration tests to protect databases from breach hazards.' },
    { id: '7', title: '7. GDPR & CCPA Rights', body: 'Right to be forgotten: Request deletion of your data. Right to export: Download records associated with you. Opt-Out rights: Opt-out of third-party tracking immediately.' },
    { id: '8', title: '8. Legal Contacts', body: 'For privacy audits: compliance@calccommand.com. CalcCommand Compliance LLC, 84 Financial District Suite 400, Boston, MA 02110.' },
  ];

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="calc-key px-3 py-1.5 text-xs font-[var(--font-lcd)]">← BACK</button>

      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-[var(--radius-shell)] shadow-[var(--shadow-shell)] overflow-hidden">
        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-4 py-2">
          <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">PRIVACY POLICY</span>
        </div>

        <div className="p-6 md:p-8">
          <div className="mb-6">
            <div className="font-[var(--font-lcd)] text-[var(--accent)] text-[10px] uppercase tracking-wider mb-2">COMPLIANCE STANDARD</div>
            <h1 className="text-2xl font-bold text-[var(--text)]">Privacy Policy</h1>
            <p className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase mt-1">
              LAST UPDATED: JUNE 13, 2026 · GDPR & CCPA AUDIT-READY
            </p>
          </div>

          {/* Overview chips */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {[
              { icon: '⊘', title: 'ZERO SERVER LOGGING', desc: 'All math processed client-side.' },
              { icon: '◎', title: '100% TRANSPARENCY', desc: 'No hidden cookies or sales bias.' },
              { icon: '⊕', title: 'ADSENSE COMPLIANT', desc: 'Full consent toggling support.' },
            ].map((item) => (
              <div key={item.title} className="lcd-viewport lcd-grid-overlay p-3">
                <div className="relative z-[3]">
                  <span className="font-[var(--font-dseg)] text-sm text-[var(--accent)]">{item.icon}</span>
                  <div className="font-[var(--font-lcd)] text-[9px] text-[var(--text)] uppercase mt-1">{item.title}</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5" style={{ fontFamily: 'var(--font-body)' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Sections as accordion */}
          <div className="space-y-1">
            {sections.map((section) => (
              <div key={section.id} className="border border-[var(--border)]">
                <button onClick={() => setOpenSection(openSection === section.id ? null : section.id)}
                  className="flex w-full items-center justify-between p-3 text-left text-xs font-[var(--font-lcd)] text-[var(--text)] hover:bg-[var(--input-bg)] transition-colors">
                  <span>{section.title}</span>
                  <span className="text-[var(--text-muted)]">{openSection === section.id ? '−' : '+'}</span>
                </button>
                {openSection === section.id && (
                  <div className="px-3 pb-3 text-sm text-[var(--text-muted)] border-t border-[var(--border)] pt-2 leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>
                    {section.body}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between">
            <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)]">© 2026 CalcCommand. Fully Certified.</span>
            <button onClick={onBack} className="calc-key px-4 py-1.5 text-[10px] font-[var(--font-lcd)]">← HOME</button>
          </div>
        </div>
      </div>
    </div>
  );
}
