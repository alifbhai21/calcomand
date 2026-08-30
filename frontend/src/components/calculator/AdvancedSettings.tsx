import React, { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';

interface AdvancedSettingsProps {
  title?: string;
  children: React.ReactNode;
}

/**
 * Progressive-disclosure panel for secondary financial parameters
 * (fine-tuning sliders etc.). Collapsed by default so beginners see
 * a clean basic form while advanced users can expand controls.
 */
export default function AdvancedSettings({ title = 'Fine-tune values', children }: AdvancedSettingsProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const reduceMotion = useReducedMotion();

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-2)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-4 text-left transition-colors hover:bg-[var(--input-hover)] sm:py-3"
      >
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          {title}
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-[var(--text-faint)]"
          style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 200ms cubic-bezier(0.2,0,0,1)' }}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduceMotion ? { duration: 0.08 } : { duration: 0.26, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-[var(--border)] px-4 pb-2 pt-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
