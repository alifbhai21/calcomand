import { useState } from 'react';
import { Loader2, Star } from 'lucide-react';

interface FavoriteButtonProps {
  isFavorite: boolean;
  loading?: boolean;
  onToggle: () => void;
  className?: string;
}

export default function FavoriteButton({ isFavorite, loading = false, onToggle, className = '' }: FavoriteButtonProps) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      onClick={() => {
        if (!loading) {
          setPressed(true);
          setTimeout(() => setPressed(false), 200);
          onToggle();
        }
      }}
      disabled={loading}
      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-key)] transition-colors hover:bg-[var(--input-hover)] disabled:opacity-50 ${
        isFavorite ? 'text-[var(--warning)]' : 'text-[var(--text-muted)] hover:text-[var(--warning)]'
      } ${className}`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Star
          className="h-4 w-4"
          fill={isFavorite ? 'currentColor' : 'none'}
          style={{ transform: pressed ? 'scale(1.25)' : 'scale(1)', transition: 'transform 180ms cubic-bezier(0.34,1.2,0.64,1)' }}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
