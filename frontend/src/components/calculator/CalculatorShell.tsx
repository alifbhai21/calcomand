import React from 'react';

interface CalculatorShellProps {
  children: React.ReactNode;
  className?: string;
}

export default function CalculatorShell({ children, className = '' }: CalculatorShellProps) {
  return (
    <div
      className={`bg-[var(--surface)] border-2 border-[var(--border)] rounded-[var(--radius-shell)] shadow-[var(--shadow-shell)] overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}
