'use client';

import { Star } from 'lucide-react';
import { useFavourites } from '@/hooks/useFavourites';
import { useAuthStore } from '@/store/useAuthStore';
import { useState, useEffect } from 'react';

export default function FavouriteToggle({ sport, type, externalId, name }) {
  const { user } = useAuthStore();
  const { favourites, addFavourite, removeFavourite, isAdding, isRemoving } = useFavourites();

  const existing = favourites?.find(
    f => f.sport === sport && f.type === type && f.externalId === String(externalId)
  );
  const isFav = !!existing;
  const isLoading = isAdding || isRemoving;

  const [optimistic, setOptimistic] = useState(isFav);
  const [burst, setBurst] = useState(false);

  useEffect(() => { setOptimistic(isFav); }, [isFav]);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || isLoading) return;

    const next = !optimistic;
    setOptimistic(next);
    if (next) { setBurst(true); setTimeout(() => setBurst(false), 400); }

    try {
      if (isFav) await removeFavourite(existing._id);
      else       await addFavourite({ sport, type, externalId: String(externalId), name });
    } catch {
      setOptimistic(isFav);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      aria-label={optimistic ? 'Remove from favourites' : 'Add to favourites'}
      className={`relative flex h-8 w-8 items-center justify-center rounded-xl
                  transition-all duration-200 select-none
                  ${isLoading ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}
                  ${optimistic
                    ? 'bg-amber-50 dark:bg-amber-400/10 shadow-sm shadow-amber-200 dark:shadow-amber-400/10'
                    : 'bg-black/4 dark:bg-white/4 hover:bg-amber-50 dark:hover:bg-amber-400/10'
                  }`}
    >
      {/* Burst rings */}
      {burst && (
        <span className="absolute inset-0 rounded-xl animate-ping bg-amber-400/30 pointer-events-none" />
      )}
      <Star
        className={`h-3.5 w-3.5 transition-all duration-200
                    ${optimistic
                      ? 'fill-amber-400 text-amber-400 scale-115'
                      : 'text-foreground/30 hover:text-amber-400'
                    }
                    ${burst ? 'scale-125' : ''}`}
      />
    </button>
  );
}
