import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CALCULATORS } from '../data/calculators';

interface Favorite {
  _id: string;
  toolId: string;
  createdAt: string;
}

export default function FavoritesView({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFavorites = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/favorites');
      if (res.ok) { const data = await res.json(); setFavorites(data.favorites || []); }
    } catch {} finally { setIsLoading(false); }
  };

  useEffect(() => { fetchFavorites(); }, []);

  const handleRemove = async (favId: string) => {
    try {
      await fetch(`/api/favorites/${favId}`, { method: 'DELETE' });
      setFavorites(prev => prev.filter(f => f._id !== favId));
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="calc-key px-2 py-1.5 text-xs">←</button>
        <h1 className="font-[var(--font-lcd)] text-sm text-[var(--text)] uppercase tracking-wider">FAVORITES</h1>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-shell)] overflow-hidden">
        <div className="lcd-viewport lcd-grid-overlay rounded-none border-0 border-b border-[var(--border)] p-3">
          <div className="relative z-[3] font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">FAVORITE TOOLS — {favorites.length}</div>
        </div>
        <div className="max-h-[500px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
          {isLoading ? (
            <div className="p-6 text-center font-[var(--font-lcd)] text-xs text-[var(--text-muted)]">LOADING...</div>
          ) : favorites.length === 0 ? (
            <div className="p-8 text-center font-[var(--font-lcd)] text-xs text-[var(--text-muted)]">NO FAVORITES YET</div>
          ) : (
            favorites.map((fav) => {
              const calc = CALCULATORS[fav.toolId];
              return (
                <div key={fav._id}
                  className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--input-bg)] transition-colors group">
                  <div className="flex items-center gap-3 cursor-pointer flex-1" onClick={() => navigate(`/dashboard/calculators/${fav.toolId}`)}>
                    <span className="text-[var(--warning)]">★</span>
                    <span className="text-sm text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      {calc?.name || fav.toolId}
                    </span>
                  </div>
                  <button onClick={() => handleRemove(fav._id)}
                    className="text-[var(--danger)] text-xs font-[var(--font-lcd)] hover:opacity-80 px-2">
                    REMOVE
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
