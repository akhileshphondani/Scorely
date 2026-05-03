'use client';

// IPL team accent colors
const TEAM_COLORS = {
  MI:   { bg: 'bg-blue-600',    text: 'text-blue-400',    border: 'border-blue-500/40' },
  CSK:  { bg: 'bg-yellow-500',  text: 'text-yellow-400',  border: 'border-yellow-500/40' },
  RCB:  { bg: 'bg-red-600',     text: 'text-red-400',     border: 'border-red-500/40' },
  KKR:  { bg: 'bg-purple-600',  text: 'text-purple-400',  border: 'border-purple-500/40' },
  DC:   { bg: 'bg-sky-600',     text: 'text-sky-400',     border: 'border-sky-500/40' },
  RR:   { bg: 'bg-pink-600',    text: 'text-pink-400',    border: 'border-pink-500/40' },
  GT:   { bg: 'bg-teal-600',    text: 'text-teal-400',    border: 'border-teal-500/40' },
  LSG:  { bg: 'bg-cyan-600',    text: 'text-cyan-400',    border: 'border-cyan-500/40' },
  PBKS: { bg: 'bg-rose-600',    text: 'text-rose-400',    border: 'border-rose-500/40' },
  SRH:  { bg: 'bg-orange-500',  text: 'text-orange-400',  border: 'border-orange-500/40' },
};

function TeamChip({ name, score, isLive }) {
  const colors = TEAM_COLORS[name] || { bg: 'bg-zinc-600', text: 'text-zinc-400', border: 'border-zinc-500/40' };

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {/* Team badge */}
        <span className={`inline-flex h-7 w-10 items-center justify-center rounded text-[11px] font-black tracking-wide text-white ${colors.bg}`}>
          {name}
        </span>
      </div>
      <span className={`font-mono text-sm font-bold tabular-nums ${score ? 'text-foreground' : 'text-foreground/30'}`}>
        {score || '—'}
      </span>
    </div>
  );
}

export default function IPLScorecard({ match }) {
  const isLive = match.status === 'live';

  return (
    <div className={`relative overflow-hidden rounded-xl border bg-background transition-shadow hover:shadow-lg
      ${isLive ? 'border-orange-500/50 shadow-orange-500/10 shadow-md' : 'border-brand-secondary'}`}>

      {/* IPL header bar */}
      <div className="flex items-center justify-between border-b border-brand-secondary bg-gradient-to-r from-[#FF6B00]/10 to-[#1A237E]/10 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">IPL 2025</span>
          {match.matchDesc && (
            <span className="text-[10px] text-foreground/40">· {match.matchDesc}</span>
          )}
        </div>
        {isLive ? (
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-green-500">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
            </span>
            Live
          </span>
        ) : (
          <span className="text-[10px] font-medium text-foreground/40 uppercase tracking-wider">Final</span>
        )}
      </div>

      {/* Scores */}
      <div className="space-y-3 px-4 py-4">
        <TeamChip name={match.homeTeam.name} score={match.homeTeam.score} isLive={isLive} />
        <div className="border-t border-dashed border-brand-secondary/50" />
        <TeamChip name={match.awayTeam.name} score={match.awayTeam.score} isLive={isLive} />
      </div>

      {/* Result / Status bar */}
      {match.result && (
        <div className="border-t border-brand-secondary/50 bg-brand-secondary/20 px-4 py-2">
          <p className="text-[11px] font-medium text-foreground/70 leading-snug">{match.result}</p>
        </div>
      )}

      {/* Venue */}
      {match.venue && (
        <div className="px-4 pb-3">
          <p className="text-[10px] text-foreground/35 truncate">📍 {match.venue}</p>
        </div>
      )}
    </div>
  );
}
