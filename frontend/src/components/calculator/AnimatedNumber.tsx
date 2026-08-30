import { useEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'motion/react';

interface AnimatedNumberProps {
  /** Pre-formatted value string, e.g. "$1,245.32" or "12.5%" */
  value: string;
  className?: string;
  duration?: number;
}

const NUMERIC_PATTERN = /-?[\d,]*\.?\d+/;

function splitValue(raw: string): { prefix: string; numeric: number | null; suffix: string; formatted: string } {
  const match = raw.match(NUMERIC_PATTERN);
  if (!match) return { prefix: '', numeric: null, suffix: '', formatted: raw };
  const prefix = raw.slice(0, match.index ?? 0);
  const suffix = raw.slice((match.index ?? 0) + match[0].length);
  const parsed = Number(match[0].replace(/,/g, ''));
  const hasDecimals = match[0].includes('.');
  const decimals = hasDecimals ? (match[0].split('.')[1]?.length ?? 2) : 0;
  const formatted = parsed.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: Math.max(decimals, 2),
  });
  return { prefix, numeric: Number.isFinite(parsed) ? parsed : null, suffix, formatted };
}

/**
 * Animates the numeric portion of a pre-formatted financial value.
 * Falls back to a static render when the value is not numeric.
 * Respects prefers-reduced-motion by snapping instantly.
 */
export default function AnimatedNumber({ value, className = '', duration = 420 }: AnimatedNumberProps) {
  const reduceMotion = useReducedMotion();
  const { prefix, numeric, suffix, formatted } = splitValue(value);
  const displayRef = useRef<HTMLSpanElement>(null);
  const latest = useRef({ numeric, formatted });

  useEffect(() => {
    latest.current = { numeric, formatted };
  }, [numeric, formatted]);

  useEffect(() => {
    const node = displayRef.current;
    if (!node || numeric === null) return;

    if (reduceMotion) {
      node.textContent = `${prefix}${formatted}${suffix}`;
      return;
    }

    const previousText = node.textContent ?? '';
    const prevMatch = previousText.match(NUMERIC_PATTERN);
    const from = prevMatch ? Number(prevMatch[0].replace(/,/g, '')) : 0;

    if (!Number.isFinite(from)) {
      node.textContent = `${prefix}${formatted}${suffix}`;
      return;
    }

    const controls = animate(from, numeric, {
      duration,
      ease: [0.2, 0, 0, 1],
      onUpdate: (current) => {
        const decimalsMatch = latest.current.formatted.split('.')[1];
        const decimals = decimalsMatch ? decimalsMatch.length : 0;
        node.textContent =
          `${prefix}${current.toLocaleString('en-US', {
            minimumFractionDigits: decimals ? Math.min(decimals, 2) : 0,
            maximumFractionDigits: decimals ? Math.min(decimals, 2) : 0,
          })}${suffix}`;
      },
      onComplete: () => {
        node.textContent = `${prefix}${latest.current.formatted}${suffix}`;
      },
    });

    return () => controls.stop();
  }, [value, numeric, prefix, suffix, formatted, duration, reduceMotion]);

  if (numeric === null) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className={className} aria-hidden="true">
      <span ref={displayRef}>{`${prefix}${formatted}${suffix}`}</span>
    </span>
  );
}
