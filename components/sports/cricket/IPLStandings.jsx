'use client';

import { useQuery } from '@tanstack/react-query';

const TEAM_COLORS = {
  MI:   'bg-blue-600',
  CSK:  'bg-yellow-500',
  RCB:  'bg-red-600',
  KKR:  'bg-purple-600',
  DC:   'bg-sky-600',
  RR:   'bg-pink-600',
  GT:   'bg-teal-600',
  LSG:  'bg-cyan-600',
  PBKS: 'bg-rose-600',
  SRH:  'bg-orange-500',
};

async function fetchIPLStandings() {
  const res = await fetch('/api/sports/cricket?type=ipl-standings');
  if (!res.ok) throw new Error('Failed to fetch IPL standings');
  return (await res.json()).data;
}

export default function IPLStandings() {
  const { data: standings, isLoading } = useQuery({
    queryKey: ['ipl-standings'],
    queryFn: fetchIPLStandings,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="w-full overflow-hidden rounded-xl border border-brand-secondary bg-background shadow-sm">
      {/* Header */}
      <div
        className="flex items-center justify-between border-b border-brand-secondary px-4 py-3"
        style={{ background: 'linear-gradient(135deg, rgba(255,107,0,0.08) 0%, rgba(26,35,126,0.08) 100%)' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-black tracking-tight">
            <span className="text-orange-500">IPL</span>
            <span className="text-foreground/60 font-normal text-xs ml-1">2026 Points Table</span>
          </span>
        </div>
        <span className="rounded bg-orange-500/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-orange-500 border border-orange-500/20">
          LIVE SEASON
        </span>
      </div>

      {/* Playoff cutoff label */}
      <div className="border-b border-brand-secondary/60 bg-brand-secondary/10 px-4 py-1.5">
        <p className="text-[9px] uppercase tracking-[0.15em] text-foreground/40 font-medium">
          Top 4 qualify for playoffs
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-2 p-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse rounded bg-brand-secondary/30" />
          ))}
        </div>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-secondary/10 border-b border-brand-secondary">
            <tr className="text-[10px] uppercase tracking-wider text-foreground/40">
              <th className="px-3 py-2 font-medium">#</th>
              <th className="px-3 py-2 font-medium">Team</th>
              <th className="px-3 py-2 font-medium text-center">P</th>
              <th className="px-3 py-2 font-medium text-center">W</th>
              <th className="px-3 py-2 font-medium text-center">L</th>
              <th className="px-3 py-2 font-medium text-center text-orange-500">Pts</th>
              <th className="px-3 py-2 font-medium text-right">NRR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-secondary/50">
            {(standings || []).map((row, idx) => {
              const inPlayoffs  = idx < 4;
              const color       = TEAM_COLORS[row.team] || 'bg-zinc-500';
              const nrrPositive = parseFloat(row.nrr) >= 0;

              return (
                <tr
                  key={row.team}
                  className={`transition-colors hover:bg-brand-secondary/20 ${inPlayoffs ? 'bg-orange-500/[0.03]' : ''}`}
                >
                  <td className="px-3 py-2.5">
                    <span className={`text-xs font-bold ${inPlayoffs ? 'text-orange-500' : 'text-foreground/30'}`}>
                      {idx + 1}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex h-5 w-8 items-center justify-center rounded text-[9px] font-black text-white ${color}`}>
                        {row.team}
                      </span>
                      <span className="hidden sm:inline text-xs text-foreground/60 truncate max-w-[90px]">
                        {row.fullName}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs text-foreground/60">{row.pld}</td>
                  <td className="px-3 py-2.5 text-center text-xs font-medium text-green-500">{row.w}</td>
                  <td className="px-3 py-2.5 text-center text-xs text-foreground/50">{row.l}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="text-sm font-black text-orange-500">{row.pts}</span>
                  </td>
                  <td className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums ${nrrPositive ? 'text-green-500' : 'text-red-400'}`}>
                    {nrrPositive ? '+' : ''}{row.nrr}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div className="border-t border-brand-secondary/50 px-4 py-2 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-orange-500/60" />
        <span className="text-[9px] text-foreground/40">Playoff qualification zone</span>
      </div>
    </div>
  );
}
