import React, { useEffect, useCallback } from 'react';

interface MenuItem {
  id: string;
  number: string;
  label: string;
  favorited?: boolean;
}

interface LCDMenuListProps {
  items: MenuItem[];
  selectedIndex: number;
  onSelect: (id: string) => void;
  onFavorite?: (id: string) => void;
  onKeyNavigation?: (direction: 'up' | 'down') => void;
  maxVisible?: number;
  className?: string;
}

export default function LCDMenuList({
  items,
  selectedIndex,
  onSelect,
  onFavorite,
  onKeyNavigation,
  maxVisible = 10,
  className = '',
}: LCDMenuListProps) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      onKeyNavigation?.('down');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      onKeyNavigation?.('up');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = items[selectedIndex];
      if (item) onSelect(item.id);
    }
  }, [items, selectedIndex, onSelect, onKeyNavigation]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const visibleStart = Math.max(0, selectedIndex - Math.floor(maxVisible / 2));
  const visibleItems = items.slice(visibleStart, visibleStart + maxVisible);

  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="max-h-[360px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        {visibleItems.map((item, idx) => {
          const actualIndex = visibleStart + idx;
          const isSelected = actualIndex === selectedIndex;
          return (
            <div
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`flex items-center justify-between px-3 py-2 cursor-pointer transition-all ${
                isSelected
                  ? 'bg-[var(--text)] text-[var(--surface)]'
                  : 'hover:bg-[var(--text)]/10'
              }`}
              style={{ animationDelay: `${idx * 20}ms` }}
            >
              <span className="font-[var(--font-lcd)] text-[var(--lcd-menu)] whitespace-nowrap">
                <span className="opacity-60">{item.number}.</span> {item.label}
              </span>
              {onFavorite && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onFavorite(item.id);
                  }}
                  className={`text-xs ${isSelected ? 'text-[var(--surface)]' : 'text-[var(--text-muted)]'}`}
                  aria-label={item.favorited ? 'Remove from Favorites' : 'Add to Favorites'}
                >
                  {item.favorited ? '★' : '☆'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
