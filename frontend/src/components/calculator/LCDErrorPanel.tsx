import React from 'react';
import LCDViewport from './LCDViewport';

interface LCDErrorPanelProps {
  message?: string;
  onBack?: () => void;
  className?: string;
}

export default function LCDErrorPanel({
  message = 'INVALID INPUT',
  onBack,
  className = '',
}: LCDErrorPanelProps) {
  return (
    <LCDViewport className={`text-center py-8 ${className}`}>
      <div className="font-[var(--font-dseg)] text-[var(--lcd-result-lg)] text-[var(--danger)] mb-2">
        ERROR
      </div>
      <div className="font-[var(--font-lcd)] text-[var(--lcd-label)] text-[var(--text-muted)] mb-4">
        {message}
      </div>
      {onBack && (
        <button
          onClick={onBack}
          className="calc-key px-6 py-2 font-[var(--font-lcd)] text-xs uppercase"
        >
          BACK
        </button>
      )}
    </LCDViewport>
  );
}
