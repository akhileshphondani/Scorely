'use client';

import { useSportsStore } from '@/store/useSportsStore';

const SPORTS = [
  { id: 'cricket',    label: 'Cricket',    icon: '🏏', color: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500', border: 'border-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  { id: 'f1',         label: 'Formula 1',  icon: '🏎️', color: 'text-red-600 dark:text-red-400',       dot: 'bg-red-500',     border: 'border-red-500',     bg: 'bg-red-50 dark:bg-red-500/10' },
  { id: 'basketball', label: 'Basketball', icon: '🏀', color: 'text-orange-600 dark:text-orange-400', dot: 'bg-orange-500',  border: 'border-orange-500',  bg: 'bg-orange-50 dark:bg-orange-500/10' },
  { id: 'tennis',     label: 'Tennis',     icon: '🎾', color: 'text-yellow-600 dark:text-yellow-400', dot: 'bg-yellow-500',  border: 'border-yellow-500',  bg: 'bg-yellow-50 dark:bg-yellow-500/10' },
  { id: 'chess',      label: 'Chess',      icon: '♟️', color: 'text-violet-600 dark:text-violet-400', dot: 'bg-violet-500',  border: 'border-violet-500',  bg: 'bg-violet-50 dark:bg-violet-500/10' },
];

export default function SportFilter() {
  const { selectedSports, toggleSport } = useSportsStore();

  return (
    <nav className="flex flex-col gap-0.5 px-3">
      {SPORTS.map((sport) => {
        const isActive = selectedSports.includes(sport.id);
        return (
          <button
            key={sport.id}
            onClick={() => toggleSport(sport.id)}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm
                        transition-all duration-200 font-medium
                        ${isActive
                          ? `${sport.bg} ${sport.color}`
                          : 'text-foreground/50 hover:bg-black/4 dark:hover:bg-white/4 hover:text-foreground/80'
                        }`}
          >
            <span className={`text-base transition-all duration-200
                              ${isActive ? '' : 'grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-80'}`}>
              {sport.icon}
            </span>
            <span className="flex-1 font-semibold tracking-tight">{sport.label}</span>
            {isActive
              ? <span className={`h-1.5 w-1.5 rounded-full ${sport.dot} flex-shrink-0`} />
              : <span className="h-1.5 w-1.5 rounded-full bg-transparent flex-shrink-0" />
            }
          </button>
        );
      })}
    </nav>
  );
}
