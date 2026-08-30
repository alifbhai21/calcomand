import React from 'react';

interface FavoriteStarToggleProps {
  active: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md';
  className?: string;
}

export default function FavoriteStarToggle({ active, onToggle, size = 'md', className = '' }: FavoriteStarToggleProps) {
  const sizeClass = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <button
      onClick={onToggle}
      className={`${sizeClass} transition-colors ${
        active ? 'text-[var(--warning)]' : 'text-[var(--text-muted)] hover:text-[var(--warning)]'
      }`}
      aria-pressed={active}
      aria-label={active ? 'Remove from Favorites' : 'Add to Favorites'}
    >
      {active ? '★' : '☆'}
    </button>
  );
}
