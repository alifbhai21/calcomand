import React from 'react';

interface CalculatorRoundKeyProps {
  label: string;
  onClick?: () => void;
  active?: boolean;
  className?: string;
}

export default function CalculatorRoundKey({ label, onClick, active = false, className = '' }: CalculatorRoundKeyProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`calc-round-key ${active ? 'calc-round-key-active' : ''} ${className}`}
      aria-label={label}
    >
      {label}
    </button>
  );
}
