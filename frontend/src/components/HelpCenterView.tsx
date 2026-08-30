export default function HelpCenterView({ onBack }: { onBack: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="calc-key px-2 py-1.5 text-xs">←</button>
        <h1 className="font-[var(--font-lcd)] text-sm text-[var(--text)] uppercase tracking-wider">HELP CENTER</h1>
      </div>
      <div className="lcd-viewport lcd-grid-overlay p-12 text-center">
        <div className="relative z-[3]">
          <div className="font-[var(--font-dseg)] text-4xl text-[var(--text-muted)] mb-3">?</div>
          <div className="font-[var(--font-lcd)] text-sm text-[var(--text)] uppercase mb-1">COMING SOON</div>
          <p className="font-[var(--font-body)] text-xs text-[var(--text-muted)] max-w-sm mx-auto">
            FAQs, tutorials, and support documentation will be available here.
          </p>
        </div>
      </div>
    </div>
  );
}
