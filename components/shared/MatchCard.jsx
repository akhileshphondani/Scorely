import SportBadge from './SportBadge';
import FavouriteToggle from './FavouriteToggle';

export default function MatchCard({ sport, match }) {
  const { id, status, homeTeam, awayTeam, extra } = match;
  const isLive     = status === 'live';
  const isFinished = status === 'finished';

  return (
    <div className={`group relative overflow-hidden rounded-2xl
                     bg-white dark:bg-[#0d1520]
                     border transition-all duration-300 ease-out
                     hover:scale-[1.02] hover:-translate-y-0.5
                     ${isLive
                       ? 'border-blue-200 dark:border-blue-500/20 shadow-lg shadow-blue-100 dark:shadow-blue-500/5 hover:shadow-xl hover:shadow-blue-200 dark:hover:shadow-blue-500/10'
                       : 'border-black/6 dark:border-white/5 shadow-sm hover:shadow-lg hover:shadow-black/8 dark:hover:shadow-black/30'
                     }`}>

      {/* Subtle top gradient for live */}
      {isLive && (
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 via-blue-400 to-indigo-500 rounded-t-2xl" />
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <SportBadge sport={sport} />

          {isLive && (
            <span className="flex items-center gap-1.5 rounded-full
                             bg-red-50 dark:bg-red-500/10
                             px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-red-500">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
              </span>
              Live
            </span>
          )}

          {isFinished && (
            <span className="rounded-full bg-slate-100 dark:bg-white/6
                             px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide
                             text-slate-400 dark:text-foreground/30">
              Final
            </span>
          )}

          {match.isMock && (
            <span className="rounded-lg bg-slate-100 dark:bg-white/5
                             px-1.5 py-0.5 text-[9px] font-bold tracking-wider
                             text-slate-400 dark:text-foreground/20">
              MOCK
            </span>
          )}
        </div>
        <FavouriteToggle sport={sport} type="match" externalId={id} name={`${homeTeam.name} vs ${awayTeam.name}`} />
      </div>

      {/* Score block */}
      <div className="px-4 pb-3 pt-1 space-y-1.5">
        {/* Home */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-bold tracking-tight text-slate-800 dark:text-foreground truncate">
            {homeTeam.name}
          </span>
          <span className={`font-mono text-xl font-black tabular-nums leading-none flex-shrink-0
                            ${isLive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-800 dark:text-foreground'}`}>
            {homeTeam.score || '—'}
          </span>
        </div>

        {/* VS separator */}
        <div className="flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-100 dark:bg-white/5" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-300 dark:text-foreground/15">
            vs
          </span>
          <div className="h-px flex-1 bg-slate-100 dark:bg-white/5" />
        </div>

        {/* Away */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-bold tracking-tight text-slate-800 dark:text-foreground truncate">
            {awayTeam.name}
          </span>
          <span className={`font-mono text-xl font-black tabular-nums leading-none flex-shrink-0
                            ${isLive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-800 dark:text-foreground'}`}>
            {awayTeam.score || '—'}
          </span>
        </div>
      </div>

      {/* Footer metadata */}
      {extra && Object.values(extra).some(Boolean) && (
        <div className="flex items-center gap-2.5 flex-wrap
                        border-t border-slate-50 dark:border-white/5
                        bg-slate-50/60 dark:bg-white/[0.015]
                        px-4 py-2.5 rounded-b-2xl">
          {Object.entries(extra).map(([key, value]) =>
            value ? (
              <span key={key} className="text-[11px] font-medium text-slate-400 dark:text-foreground/35">
                {value}
              </span>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
