import React from 'react';
import LCDViewport from './LCDViewport';

interface SecondaryResult {
  label: string;
  value: string;
}

interface FooterAction {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'accent';
}

interface LCDResultCardProps {
  title: string;
  primaryValue: string;
  secondaryResults?: SecondaryResult[];
  footerActions?: FooterAction[];
  className?: string;
}

export default function LCDResultCard({
  title,
  primaryValue,
  secondaryResults = [],
  footerActions = [],
  className = '',
}: LCDResultCardProps) {
  return (
    <LCDViewport title={title} className={className}>
      <div className="text-center">
        <div
          className="font-[var(--font-dseg)] text-[var(--lcd-result-xl)] leading-tight text-[var(--text)]"
          aria-live="polite"
        >
          <span className="sr-only">{primaryValue}</span>
          <span aria-hidden="true">{primaryValue}</span>
        </div>
      </div>

      {secondaryResults.length > 0 && (
        <div className="mt-4 space-y-2">
          {secondaryResults.map((result) => (
            <div key={result.label} className="flex justify-between items-baseline">
              <span className="font-[var(--font-lcd)] text-[var(--lcd-label)] text-[var(--text-muted)] uppercase">
                {result.label}
              </span>
              <span className="font-[var(--font-dseg)] text-[var(--lcd-result-lg)] text-[var(--text)]">
                {result.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {footerActions.length > 0 && (
        <div className="mt-4 pt-3 border-t border-[var(--border)] flex gap-2">
          {footerActions.map((action) => (
            <button
              key={action.label}
              onClick={action.onClick}
              className={`flex-1 h-12 sm:h-11 rounded-[var(--radius-key)] font-[var(--font-lcd)] text-sm sm:text-xs uppercase tracking-wider transition-all ${
                action.variant === 'accent'
                  ? 'bg-[var(--accent)] text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]'
                  : 'bg-[var(--input-bg)] text-[var(--text)] hover:bg-[var(--input-hover)] border border-[var(--border)]'
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </LCDViewport>
  );
}
