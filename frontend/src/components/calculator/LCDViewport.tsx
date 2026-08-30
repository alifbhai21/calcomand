import React from 'react';

interface LCDViewportProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  variant?: 'full' | 'compact' | 'deep';
}

export default function LCDViewport({ title, children, className = '', variant = 'full' }: LCDViewportProps) {
  const baseClasses = variant === 'deep' ? 'lcd-viewport-deep' : 'lcd-viewport';
  const sizeClasses = variant === 'compact' ? 'p-3' : 'p-4 md:p-6';

  return (
    <div className={`${baseClasses} ${sizeClasses} lcd-grid-overlay ${className}`}>
      {title && (
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--border)]">
          <span className="font-[var(--font-lcd)] text-[var(--text-muted)] text-xs uppercase tracking-wider">
            {title}
          </span>
        </div>
      )}
      <div className="relative z-[3]">
        {children}
      </div>
    </div>
  );
}
