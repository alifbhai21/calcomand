import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface CategoryOption {
  key: string;
  label: string;
  count?: number;
}

interface CategoryTabsProps {
  categories: CategoryOption[];
  active: string;
  onChange: (key: string) => void;
  layoutId?: string;
  className?: string;
  ariaLabel?: string;
}

export default function CategoryTabs({
  categories,
  active,
  onChange,
  layoutId = 'category-pill',
  className = '',
  ariaLabel = 'Filter calculators by category',
}: CategoryTabsProps) {
  const reduceMotion = useReducedMotion();
  return (
    <div role="group" aria-label={ariaLabel} className={`flex flex-wrap gap-2 ${className}`}>
      {categories.map((cat) => {
        const isActive = cat.key === active;
        return (
          <button
            key={cat.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(cat.key)}
            className={`relative cursor-pointer rounded-[var(--radius-chip)] px-4 py-3 text-sm font-medium tracking-wide uppercase transition-colors duration-150 sm:px-3.5 sm:py-2 sm:text-xs ${
              isActive
                ? 'text-[var(--text-on-accent)]'
                : 'border border-[var(--border)] bg-[var(--input-bg)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[var(--radius-chip)] bg-[var(--accent)]"
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative z-[1] whitespace-nowrap">
              {cat.label}
              {typeof cat.count === 'number' && (
                <span className={`ml-1.5 font-[var(--font-lcd)] text-[9px] ${isActive ? 'opacity-70' : 'opacity-60'}`}>
                  {cat.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
