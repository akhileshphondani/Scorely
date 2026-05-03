import SportBadge from './SportBadge';
import FavouriteToggle from './FavouriteToggle';

export default function ResultCard({ sport, match }) {
  const { id, homeTeam, awayTeam, extra } = match;

  const formattedTime = match.completedAt
    ? new Date(match.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  // Determine winner
  const homeScore = parseFloat(String(homeTeam.score).replace(/[^\d.]/g, '')) || 0;
  const awayScore = parseFloat(String(awayTeam.score).replace(/[^\d.]/g, '')) || 0;
  const homeWon = homeScore > awayScore;
  const awayWon = awayScore > homeScore;

  return (
    <div className="group relative overflow-hidden rounded-2xl
                    bg-white dark:bg-[#0d1520]
                    border border-black/6 dark:border-white/5
                    shadow-sm transition-all duration-300 ease-out
                    hover:scale-[1.02] hover:-translate-y-0.5
                    hover:shadow-lg hover:shadow-black/8 dark:hover:shadow-black/30">

      {/* Header */}
      <div className="flex items-center justify-between
                      px-4 pt-4 pb-2.5
                      border-b border-slate-50 dark:border-white/4">
        <div className="flex items-center gap-2">
          <SportBadge sport={sport} />
          <span className="rounded-full bg-emerald-50 dark:bg-emerald-500/10
                           px-2.5 py-1 text-[10px] font-black uppercase tracking-wide
                           text-emerald-600 dark:text-emerald-400">
            Final
          </span>
          {match.isMock && (
            <span className="rounded-lg bg-slate-100 dark:bg-white/5
                             px-1.5 py-0.5 text-[9px] font-bold tracking-wider
                             text-slate-400 dark:text-foreground/20">
              MOCK
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {formattedTime && (
            <span className="text-[10px] font-medium tabular-nums
                             text-slate-400 dark:text-foreground/30">
              {formattedTime}
            </span>
          )}
          <FavouriteToggle sport={sport} type="match" externalId={id} name={`${homeTeam.name} vs ${awayTeam.name}`} />
        </div>
      </div>

      {/* Scores */}
      <div className="px-4 py-3.5 space-y-2">
        {/* Home */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {homeWon && (
              <span className="h-4 w-1 rounded-full bg-emerald-400 dark:bg-emerald-500 flex-shrink-0" />
            )}
            <span className={`text-sm font-bold tracking-tight truncate
                              ${homeWon
                                ? 'text-slate-900 dark:text-foreground'
                                : 'text-slate-400 dark:text-foreground/40'}`}>
              {homeTeam.name}
            </span>
          </div>
          <span className={`font-mono text-xl font-black tabular-nums leading-none flex-shrink-0
                            ${homeWon
                              ? 'text-slate-900 dark:text-foreground'
                              : 'text-slate-300 dark:text-foreground/25'}`}>
            {homeTeam.score || '—'}
          </span>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-100 dark:bg-white/5" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-200 dark:text-foreground/10">
            vs
          </span>
          <div className="h-px flex-1 bg-slate-100 dark:bg-white/5" />
        </div>

        {/* Away */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {awayWon && (
              <span className="h-4 w-1 rounded-full bg-emerald-400 dark:bg-emerald-500 flex-shrink-0" />
            )}
            <span className={`text-sm font-bold tracking-tight truncate
                              ${awayWon
                                ? 'text-slate-900 dark:text-foreground'
                                : 'text-slate-400 dark:text-foreground/40'}`}>
              {awayTeam.name}
            </span>
          </div>
          <span className={`font-mono text-xl font-black tabular-nums leading-none flex-shrink-0
                            ${awayWon
                              ? 'text-slate-900 dark:text-foreground'
                              : 'text-slate-300 dark:text-foreground/25'}`}>
            {awayTeam.score || '—'}
          </span>
        </div>
      </div>

      {/* Extra */}
      {extra && Object.values(extra).some(Boolean) && (
        <div className="flex flex-wrap items-center gap-2.5
                        border-t border-slate-50 dark:border-white/5
                        bg-slate-50/60 dark:bg-white/[0.015]
                        px-4 py-2.5 rounded-b-2xl">
          {Object.entries(extra).map(([key, value]) =>
            value ? (
              <span key={key} className="text-[11px] font-medium text-slate-400 dark:text-foreground/30">
                {value}
              </span>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
