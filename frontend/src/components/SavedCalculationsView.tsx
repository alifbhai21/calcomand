import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface SavedCalc {
  _id: string;
  toolId: string;
  title: string;
  inputs: Record<string, any>;
  outputs: any;
  createdAt: string;
}

export default function SavedCalculationsView({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const [calculations, setCalculations] = useState<SavedCalc[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCalculations = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/calculations');
      if (res.ok) { const data = await res.json(); setCalculations(data.calculations || []); }
    } catch {} finally { setIsLoading(false); }
  };

  useEffect(() => { fetchCalculations(); }, []);

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/calculations/${id}`, { method: 'DELETE' });
      setCalculations(prev => prev.filter(c => c._id !== id));
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="calc-key px-2 py-1.5 text-xs">←</button>
        <h1 className="font-[var(--font-lcd)] text-sm text-[var(--text)] uppercase tracking-wider">SAVED CALCULATIONS</h1>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-shell)] overflow-hidden">
        <div className="lcd-viewport lcd-grid-overlay rounded-none border-0 border-b border-[var(--border)] p-3">
          <div className="relative z-[3] font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">SAVED — {calculations.length} ENTRIES</div>
        </div>
        <div className="max-h-[500px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
          {isLoading ? (
            <div className="p-6 text-center font-[var(--font-lcd)] text-xs text-[var(--text-muted)]">LOADING...</div>
          ) : calculations.length === 0 ? (
            <div className="p-8 text-center font-[var(--font-lcd)] text-xs text-[var(--text-muted)]">NO SAVED CALCULATIONS</div>
          ) : (
            calculations.map((calc) => (
              <div key={calc._id}
                className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--input-bg)] transition-colors group">
                <div className="flex items-center gap-3 cursor-pointer flex-1" onClick={() => navigate(`/dashboard/calculators/${calc.toolId}`)}>
                  <span className="font-[var(--font-lcd)] text-[var(--accent)] text-xs">◆</span>
                  <div>
                    <span className="text-sm text-[var(--text)] group-hover:text-[var(--accent)] transition-colors block">{calc.title || calc.toolId}</span>
                    <span className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)]">{new Date(calc.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(calc._id)}
                  className="text-[var(--danger)] text-xs font-[var(--font-lcd)] hover:opacity-80 px-2">
                  DEL
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
