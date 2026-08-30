import React, { useState } from 'react';

interface CalculatorKeyProps {
  label: string;
  onClick?: () => void;
  variant?: 'primary' | 'danger' | 'accent' | 'default';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

const sizeMap = {
  sm: 'h-10 min-w-[40px] px-3 text-xs',
  md: 'h-11 min-w-[44px] px-4 text-sm',
  lg: 'h-12 min-w-[52px] px-5 text-base',
};

export default function CalculatorKey({
  label,
  onClick,
  variant = 'default',
  size = 'md',
  className = '',
  disabled = false,
  children,
}: CalculatorKeyProps) {
  const [pressed, setPressed] = useState(false);

  const variantClasses = {
    primary: 'calc-key',
    accent: 'calc-key calc-key-accent',
    danger: 'calc-key calc-key-danger',
    default: 'calc-key',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      className={`${variantClasses[variant]} ${sizeMap[size]} font-[var(--font-mono)] ${
        pressed ? 'calc-key-pressed' : ''
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
      aria-label={label}
    >
      {children || label}
    </button>
  );
}
