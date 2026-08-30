import React, { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export interface FaqItemData {
  q: string;
  a: string;
}

interface FaqAccordionProps {
  items: FaqItemData[];
  className?: string;
}

export default function FaqAccordion({ items, className = '' }: FaqAccordionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const baseId = useId();
  const reduceMotion = useReducedMotion();

  return (
    <div className={className}>
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        const buttonId = `${baseId}-faq-btn-${idx}`;
        const panelId = `${baseId}-faq-panel-${idx}`;
        return (
          <div key={idx} className="border-b border-[var(--border)] last:border-b-0">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-[11px] font-[var(--font-lcd)] text-[var(--text)] cursor-pointer hover:text-[var(--success)] transition-colors"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className="h-3 w-3 shrink-0 text-[var(--text-muted)]"
                  style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 200ms cubic-bezier(0.2,0,0,1)' }}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0.1 }
                      : { duration: 0.24, ease: [0.2, 0, 0, 1] }
                  }
                  className="overflow-hidden"
                >
                  <p className="pb-3 text-[11px] leading-relaxed text-[var(--text-muted)] font-[var(--font-body)]">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      {items.length === 0 && (
        <div className="flex items-center gap-1.5 py-2 font-[var(--font-lcd)] text-[10px] uppercase text-[var(--text-muted)]">
          <HelpCircle className="h-3 w-3" aria-hidden="true" /> No questions yet
        </div>
      )}
    </div>
  );
}
