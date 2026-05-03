'use client';

import Sidebar from '@/components/layout/Sidebar';
import { useSportsStore } from '@/store/useSportsStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useLiveScore } from '@/hooks/useLiveScore';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useReveal } from '@/hooks/useReveal';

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

const COMPONENT_MAP = {
  cricket:    { card: CricketScorecard,   table: CricketStandings },
  f1:         { card: null,               table: F1DriverTable, extraTable: F1ConstructorTable },
  basketball: { card: BasketballBoxScore, table: BasketballStandings },
  tennis:     { card: TennisMatchCard,    table: TennisRankings },
  chess:      { card: ChessResultsCard,   table: ChessTournamentTable },
};
const SPORT_LABELS = { cricket:'Cricket', f1:'Formula 1', basketball:'Basketball', tennis:'Tennis', chess:'Chess' };
const SPORT_ICONS  = { cricket:'🏏', f1:'🏎️', basketball:'🏀', tennis:'🎾', chess:'♟️' };

const fetchIPLLive   = () => fetch('/api/sports/cricket?type=ipl-live').then(r=>r.json()).then(r=>r.data);
const fetchIPLResult = () => fetch('/api/sports/cricket?type=ipl-results').then(r=>r.json()).then(r=>r.data);

function SectionHeader({ label, isLive, dotColor }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      {isLive && (
        <span className="relative flex h-2 w-2 flex-shrink-0">
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dotColor||'bg-red-400'}`} />
          <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor||'bg-red-500'}`} />
        </span>
      )}
      <span className="text-[10px] font-black uppercase tracking-[0.22em] text-foreground/35">{label}</span>
      <div className="h-px flex-1 bg-black/5 dark:bg-white/5" />
    </div>
  );
}

function EmptyState({ label, small }) {
  return (
    <div className={`flex items-center justify-center rounded-2xl border border-dashed
                     border-black/8 dark:border-white/6 bg-black/[0.015] dark:bg-white/[0.015]
                     ${small ? 'py-6' : 'py-10'}`}>
      <p className="text-sm text-foreground/30 font-medium">{label}</p>
    </div>
  );
}

function SkeletonCard() {
  return <div className="h-36 shimmer rounded-2xl" />;
}

function CricketSection() {
  const ref = useReveal();
  const { data: intlMatches, isLoading: intlLoading } = useLiveScore('cricket');
  const { data: iplLive,   isLoading: iplLiveLoading  } = useQuery({ queryKey:['ipl-live'],        queryFn:fetchIPLLive,   staleTime:30000, refetchInterval:30000 });
  const { data: iplResult, isLoading: iplResultLoading } = useQuery({ queryKey:['ipl-last-result'], queryFn:fetchIPLResult, staleTime:5*60000 });
  const lastIPLMatch = iplResult?.[0] ?? null;

  return (
    <section ref={ref} className="mb-14">
      <div className="reveal mb-4 flex items-center gap-3">
        <span className="text-2xl">🏏</span>
        <h2 className="text-2xl font-black tracking-tight text-foreground">Cricket</h2>
        <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/10 px-2.5 py-1
                         text-[10px] font-black uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
          Season Live
        </span>
      </div>

      {/* ✅ grid: 2fr left feed + 1fr right sidebar — full width of parent */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">

        {/* Left feed */}
        <div className="min-w-0 space-y-7">
          <div>
            <SectionHeader label="IPL 2026 · Live" isLive dotColor="bg-orange-400" />
            {iplLiveLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><SkeletonCard /><SkeletonCard /></div>
            ) : iplLive?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {iplLive.map(m => <div key={m.id} className="reveal"><IPLScorecard match={m} /></div>)}
              </div>
            ) : <EmptyState label="No IPL matches live right now" />}
          </div>

          <div>
            <SectionHeader label="International · Live" isLive />
            {intlLoading ? <SkeletonCard /> : intlMatches?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {intlMatches.map(m => <div key={m.id} className="reveal"><CricketScorecard match={m} /></div>)}
              </div>
            ) : <EmptyState label="No international matches live" />}
          </div>
        </div>

        {/* Right sidebar — full width of its column */}
        <div className="min-w-0 space-y-5">
          <div className="reveal">
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-orange-500/60">
              IPL 2026 · Last Result
            </p>
            {iplResultLoading
              ? <SkeletonCard />
              : lastIPLMatch
                ? <IPLScorecard match={lastIPLMatch} />
                : <EmptyState label="No recent IPL result" small />
            }
          </div>
          {/* ✅ CricketStandings gets w-full inside its column */}
          <div className="reveal w-full"><CricketStandings /></div>
        </div>
      </div>
    </section>
  );
}

function SportSection({ sport }) {
  const ref = useReveal();
  const { data: matches, isLoading } = useLiveScore(sport);
  const { card: Card, table: Table, extraTable: ExtraTable } = COMPONENT_MAP[sport] || {};

  return (
    <section ref={ref} className="mb-14">
      <div className="reveal mb-6 flex items-center gap-3">
        <span className="text-2xl">{SPORT_ICONS[sport]}</span>
        <h2 className="text-2xl font-black tracking-tight text-foreground">{SPORT_LABELS[sport]}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        <div className="min-w-0">
          <SectionHeader label="Latest & Live" isLive />
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><SkeletonCard /><SkeletonCard /></div>
          ) : matches?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matches.map(m => Card ? <div key={m.id} className="reveal"><Card match={m} /></div> : null)}
            </div>
          ) : <EmptyState label={`No ${SPORT_LABELS[sport]} matches live`} />}
        </div>
        <div className="min-w-0 space-y-5">
          {Table     && <div className="reveal w-full"><Table /></div>}
          {ExtraTable && <div className="reveal w-full"><ExtraTable /></div>}
        </div>
      </div>
    </section>
  );
}

export default function DashboardPage() {
  const { user, isLoading, fetchSession } = useAuthStore();
  const { selectedSports } = useSportsStore();
  const router = useRouter();
  const headerRef = useReveal();

  useEffect(() => { fetchSession(); }, [fetchSession]);
  useEffect(() => { if (!isLoading && !user) router.push('/login'); }, [user, isLoading, router]);

  if (isLoading || !user) return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-500" />
    </div>
  );

  return (
    /* ✅ Full width flex: sidebar + main — no max-w anywhere */
    <div className="flex w-full min-h-[calc(100vh-4rem)]">
      <Sidebar />

      {/* ✅ flex-1 + min-w-0 so it fills remaining space without overflow */}
      <div className="flex-1 min-w-0 relative">

        {/* Decorative blobs */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full
                          bg-blue-100/50 dark:bg-blue-900/8 blur-3xl float" />
          <div className="absolute bottom-0 -left-24 h-[350px] w-[350px] rounded-full
                          bg-indigo-100/30 dark:bg-indigo-900/5 blur-3xl" />
        </div>

        {/* ✅ px-6 padding only — no centering wrapper */}
        <div className="w-full px-6 pt-5 pb-8 sm:px-8">

          <div ref={headerRef} className="mb-6">
            <div className="reveal">
              <h1 className="text-2xl font-black tracking-tight text-foreground">Your Feed</h1>
              <p className="mt-1 text-sm font-medium text-foreground/40">
                Curated updates for{' '}
                <span className="text-brand-accent font-semibold">{user.email}</span>
              </p>
            </div>
          </div>

          {selectedSports.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed
                            border-black/8 dark:border-white/6 bg-white/60 dark:bg-white/2 py-20 text-center">
              <span className="text-5xl mb-4">🏟️</span>
              <h3 className="text-lg font-bold text-foreground">No sports selected</h3>
              <p className="mt-2 text-sm text-foreground/40 max-w-xs">
                Use the sidebar to pick your sports and your feed will update live.
              </p>
            </div>
          ) : selectedSports.map(sport =>
            sport === 'cricket'
              ? <CricketSection key="cricket" />
              : <SportSection key={sport} sport={sport} />
          )}
        </div>
      </div>
    </div>
  );
}