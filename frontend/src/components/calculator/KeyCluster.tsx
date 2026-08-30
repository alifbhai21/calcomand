import React from 'react';

interface KeyClusterProps {
  children: React.ReactNode;
  columns?: number;
  className?: string;
}

export default function KeyCluster({ children, columns = 4, className = '' }: KeyClusterProps) {
  return (
    <div
      className={`grid gap-[var(--key-gap)] ${className}`}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {children}
    </div>
  );
}
