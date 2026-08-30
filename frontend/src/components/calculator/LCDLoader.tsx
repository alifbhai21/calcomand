import React from 'react';

interface LCDLoaderProps {
  caption?: string;
  className?: string;
}

export default function LCDLoader({ caption = 'CALCULATING...', className = '' }: LCDLoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-8 ${className}`}>
      <div className="flex gap-2">
        <span className="lcd-loader-block" />
        <span className="lcd-loader-block" />
        <span className="lcd-loader-block" />
      </div>
      <span className="font-[var(--font-lcd)] text-[var(--lcd-label)] text-[var(--text-muted)] mt-3 uppercase">
        {caption}
      </span>
    </div>
  );
}
