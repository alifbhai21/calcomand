import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Calculator, Trash2, ArrowLeft } from 'lucide-react';
import { CALCULATORS } from '../data/calculators';

interface Favorite {
  _id: string;
  toolId: string;
  createdAt: string;
}

const CATEGORY_MAP: Record<string, string> = {
  'basic': 'Basic',
  'investment': 'Investment',
  'loan': 'Loan',
  'mortgage': 'Mortgage',
  'tax': 'Tax',
  'other': 'Other',
};

export default function FavoritesView({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFavorites = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/favorites');
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.favorites || []);
      }
    } catch {
      // Silent fail
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const removeFavorite = async (toolId: string) => {
    try {
      const res = await fetch('/api/favorites');
      if (res.ok) {
        const data = await res.json();
        const fav = (data.favorites || []).find((f: Favorite) => f.toolId === toolId);
        if (fav) {
          await fetch(`/api/favorites/${fav._id}`, { method: 'DELETE' });
          setFavorites((prev) => prev.filter((f) => f.toolId !== toolId));
        }
      }
    } catch {
      // Silent fail
    }
  };

  const getCalcInfo = (toolId: string) => {
    const spec = CALCULATORS[toolId];
    if (spec) {
      return {
        name: spec.name,
        description: spec.description,
        category: CATEGORY_MAP[spec.category] || spec.category,
      };
    }
    return {
      name: toolId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      description: '',
      category: 'Other',
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#14b8a6]/10 flex items-center justify-center">
          <Heart className="w-5 h-5 text-[#14b8a6]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#0f172a]">Favorites</h1>
          <p className="text-sm text-[#64748b]">Your saved favorite calculators</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#f1f5f9] shadow-sm p-6 h-40 animate-pulse" />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#f1f5f9] shadow-sm p-12 text-center">
          <Heart className="w-12 h-12 text-[#e5e7eb] mx-auto mb-4" />
          <h3 className="text-sm font-bold text-[#0f172a] mb-1">No favorite calculators yet.</h3>
          <p className="text-xs text-[#64748b] max-w-sm mx-auto">
            Click the star icon on any calculator to add it to your favorites.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((fav) => {
            const info = getCalcInfo(fav.toolId);
            return (
              <div
                key={fav._id}
                className="bg-white rounded-xl border border-[#f1f5f9] shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 bg-[#14b8a6]/10 text-[#14b8a6] text-[10px] font-bold rounded-full uppercase tracking-wider">
                      {info.category}
                    </span>
                    <Heart className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0f172a] mb-1">{info.name}</h3>
                  {info.description && (
                    <p className="text-xs text-[#64748b] line-clamp-2">{info.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[#f1f5f9]">
                  <button
                    onClick={() => navigate(`/dashboard/calculators/${fav.toolId}`)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#14b8a6] text-white text-xs font-bold rounded-lg hover:bg-[#0d9488] transition-colors cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    Open Calculator
                  </button>
                  <button
                    onClick={() => removeFavorite(fav.toolId)}
                    className="p-2 text-[#ef4444] hover:bg-[#fef2f2] rounded-lg transition-colors cursor-pointer"
                    title="Remove favorite"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
