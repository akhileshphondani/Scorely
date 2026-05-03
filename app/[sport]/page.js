'use client';

import { useLiveScore } from '@/hooks/useLiveScore';
import { useAuthStore } from '@/store/useAuthStore';
import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import CricketScorecard from '@/components/sports/cricket/CricketScorecard';
import CricketStandings from '@/components/sports/cricket/CricketStandings';
import IPLScorecard from '@/components/sports/cricket/IPLScorecard';
import F1DriverTable from '@/components/sports/f1/F1DriverTable';
import F1ConstructorTable from '@/components/sports/f1/F1ConstructorTable';
import BasketballBoxScore from '@/components/sports/basketball/BasketballBoxScore';
import BasketballStandings from '@/components/sports/basketball/BasketballStandings';
import TennisMatchCard from '@/components/sports/tennis/TennisMatchCard';
import TennisRankings from '@/components/sports/tennis/TennisRankings';
import ChessResultsCard from '@/components/sports/chess/ChessResultsCard';
import ChessTournamentTable from '@/components/sports/chess/ChessTournamentTable';
import ResultCard from '@/components/shared/ResultCard';

const COMPONENT_MAP = {
  cricket:    { card: CricketScorecard,   table: CricketStandings },
  f1:         { card: null,               table: F1DriverTable, extraTable: F1ConstructorTable },
  basketball: { card: BasketballBoxScore, table: BasketballStandings },
  tennis:     { card: TennisMatchCard,    table: TennisRankings },
  chess:      { card: ChessResultsCard,   table: ChessTournamentTable },
};

const fetchResults    = async (sport) => (await (await fetch(`/api/sports/${sport}?type=results`)).json()).data;
const fetchIPLLive    = async ()       => (await (await fetch('/api/sports/cricket?type=ipl-live')).json()).data;
const fetchIPLResult  = async ()       => (await (await fetch('/api/sports/cricket?type=ipl-results')).json()).data;

export default function SportHubPage() {
  const { user, isLoading: authLoading, fetchSession } = useAuthStore();
  const router  = useRouter();
  const params  = useParams();
  const sport   = params.sport?.toLowerCase();
  const isCricket = sport === 'cricket';

  useEffect(() => { fetchSession(); }, [fetchSession]);
  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  const { data: liveMatches,   isLoading: liveLoading    } = useLiveScore(sport);
  const { data: recentResults, isLoading: resultsLoading } = useQuery({
    queryKey: ['results', sport],
    queryFn:  () => fetchResults(sport),
    staleTime: 5 * 60 * 1000,
  });

  // IPL queries — only on cricket page
  const { data: iplLive,   isLoading: iplLiveLoading   } = useQuery({
    queryKey: ['ipl-live'],
    queryFn:  fetchIPLLive,
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
    enabled: isCricket,
  });
  const { data: iplResult, isLoading: iplResultLoading } = useQuery({
    queryKey: ['ipl-last-result'],
    queryFn:  fetchIPLResult,
    staleTime: 5 * 60 * 1000,
    enabled: isCricket,
  });

  if (authLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-secondary border-t-brand-primary" />
      </div>
    );
  }

  const components = COMPONENT_MAP[sport];
  if (!components) {
    return (
      <div className="flex h-screen items-center justify-center">
        <h1 className="text-xl font-bold text-foreground/50">Sport not found.</h1>
      </div>
    );
  }

  const { card: CardComponent, table: TableComponent, extraTable: ExtraTableComponent } = components;
  const lastIPLMatch = iplResult?.[0] ?? null;

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Page header */}
      <div className="mb-8 border-b border-brand-secondary pb-4">
        <h1 className="text-4xl font-bold tracking-tight text-brand-primary capitalize">
          {sport} Hub
        </h1>
        <p className="mt-2 text-sm text-foreground/60">
          Everything you need to know about {sport}.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

        {/* ── Main Feed (left 2/3) ──────────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-12">

          {/* IPL Live */}
          {isCricket && (
            <section>
              <h2 className="text-lg font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
                </span>
                <span className="text-orange-500">IPL 2026</span>
                <span className="text-brand-primary/70">· Live</span>
              </h2>
              {iplLiveLoading ? (
                <div className="py-4 text-xs text-foreground/50 animate-pulse">Loading IPL live...</div>
              ) : iplLive?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {iplLive.map(match => <IPLScorecard key={match.id} match={match} />)}
                </div>
              ) : (
                <p className="text-sm text-foreground/50 italic border border-dashed border-orange-500/20 p-6 rounded-xl text-center">
                  No IPL matches live right now.
                </p>
              )}
            </section>
          )}

          {/* International Live */}
          <section>
            <h2 className="text-lg font-bold uppercase tracking-widest text-brand-primary/80 mb-4 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-accent" />
              </span>
              {isCricket ? 'International · Live' : 'Live & Upcoming'}
            </h2>
            {liveLoading ? (
              <div className="py-4 text-xs text-foreground/50 animate-pulse">Loading live data...</div>
            ) : liveMatches?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveMatches.map(match =>
                  CardComponent ? <CardComponent key={match.id} match={match} /> : null
                )}
              </div>
            ) : (
              <p className="text-sm text-foreground/50 italic border border-dashed border-brand-secondary p-6 rounded-xl text-center">
                No live events right now.
              </p>
            )}
          </section>

          {/* Recent Results */}
          <section>
            <h2 className="text-lg font-bold uppercase tracking-widest text-foreground/50 mb-4">
              {isCricket ? 'International · Recent Results' : 'Recent Results'}
            </h2>
            {resultsLoading ? (
              <div className="py-4 text-xs text-foreground/50 animate-pulse">Loading results...</div>
            ) : recentResults?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentResults.map(match => (
                  <ResultCard key={match.id} sport={sport} match={match} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-foreground/50 italic border border-dashed border-brand-secondary p-6 rounded-xl text-center">
                No recent results.
              </p>
            )}
          </section>
        </div>

        {/* ── Sidebar (right 1/3) ───────────────────────────────────────── */}
        <div className="space-y-6">

          {/* ✅ IPL Last Match Result — shown at TOP of sidebar */}
          {isCricket && (
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-orange-500/70 flex items-center gap-1.5">
                <span>IPL 2026</span>
                <span className="text-foreground/30">· Last Result</span>
              </h3>
              {iplResultLoading ? (
                <div className="h-32 animate-pulse rounded-xl bg-brand-secondary/30" />
              ) : lastIPLMatch ? (
                <IPLScorecard match={lastIPLMatch} />
              ) : (
                <p className="text-xs text-foreground/40 italic border border-dashed border-brand-secondary/50 rounded-xl p-4 text-center">
                  No recent IPL result.
                </p>
              )}
            </div>
          )}

          {/* Points table / other standings */}
          {TableComponent && <TableComponent />}
          {ExtraTableComponent && <ExtraTableComponent />}
        </div>

      </div>
    </div>
  );
}
