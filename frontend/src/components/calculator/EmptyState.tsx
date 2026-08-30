import React from 'react';
import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export default function EmptyState({ title, hint, actionLabel, onAction, className = '' }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--input-bg)] text-[var(--text-muted)]">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="font-[var(--font-lcd)] text-sm uppercase tracking-wider text-[var(--text)]">{title}</p>
      {hint && (
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
          {hint}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="calc-key mt-5 cursor-pointer px-5 py-2 text-xs font-medium"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
