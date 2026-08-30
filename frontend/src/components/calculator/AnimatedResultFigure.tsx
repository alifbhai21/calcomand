import React, { useEffect, useState, useRef } from 'react';

interface AnimatedResultFigureProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export default function AnimatedResultFigure({
  value,
  prefix = '',
  suffix = '',
  duration = 280,
  className = '',
}: AnimatedResultFigureProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const [glowing, setGlowing] = useState(false);
  const prevValue = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const start = prevValue.current;
    const end = value;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;

      setDisplayValue(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(end);
        prevValue.current = end;
        setGlowing(true);
        setTimeout(() => setGlowing(false), 120);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);

  const formatted = displayValue.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <span
      className={`font-[var(--font-dseg)] ${className} ${glowing ? 'animate-[glowPulse_400ms_ease-settle]' : ''}`}
      aria-live="polite"
    >
      <span className="sr-only">{prefix}{value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{suffix}</span>
      <span aria-hidden="true">{prefix}{formatted}{suffix}</span>
    </span>
  );
}
