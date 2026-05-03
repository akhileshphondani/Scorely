'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useReveal } from '@/hooks/useReveal';

import ResultCard from '@/components/shared/ResultCard';
import IPLScorecard from '@/components/sports/cricket/IPLScorecard';

const ALL_SPORTS = ['cricket', 'f1', 'basketball', 'tennis', 'chess'];
const SPORT_LABELS = { cricket:'Cricket', f1:'Formula 1', basketball:'Basketball', tennis:'Tennis', chess:'Chess' };
const SPORT_ICONS  = { cricket:'🏏', f1:'🏎️', basketball:'🏀', tennis:'🎾', chess:'♟️' };

const fetchResults   = (sport) => fetch(`/api/sports/${sport}?type=results`).then(r=>r.json()).then(r=>r.data);
const fetchIPLResult = ()      => fetch('/api/sports/cricket?type=ipl-results').then(r=>r.json()).then(r=>r.data);

function CricketResultSection() {
  const ref = useReveal();
  const { data: intl,   isLoading: intlLoading } = useQuery({ queryKey:['results','cricket'], queryFn:()=>fetchResults('cricket'), staleTime:5*60000 });
  const { data: iplRes, isLoading: iplLoading  } = useQuery({ queryKey:['ipl-last-result'],   queryFn:fetchIPLResult,              staleTime:5*60000 });
  const lastIPLMatch = iplRes?.[0] ?? null;
  if (!intlLoading && !iplLoading && !lastIPLMatch && !intl?.length) return null;

  return (
    <div ref={ref} className="mb-10">
      <div className="reveal mb-5 flex items-center gap-3">
        <span className="text-xl">🏏</span>
        <h2 className="text-xl font-black tracking-tight text-foreground">Cricket</h2>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/25 ml-1">Results</span>
        <div className="h-px flex-1 bg-black/5 dark:bg-white/5" />
      </div>

      {/* IPL last result */}
      <div className="mb-6">
        <p className="mb-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-orange-500/70">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
          IPL 2026 · Last Result
        </p>
        {iplLoading
          ? <div className="h-32 shimmer rounded-2xl w-full sm:max-w-sm reveal" />
          : lastIPLMatch
            ? <div className="w-full sm:max-w-sm reveal"><IPLScorecard match={lastIPLMatch} /></div>
            : <div className="flex items-center justify-center rounded-2xl border border-dashed
                              border-orange-200/40 dark:border-orange-500/10 py-6
                              w-full sm:max-w-sm reveal">
                <p className="text-xs text-foreground/30 font-medium">No IPL result in last 24 hours.</p>
              </div>
        }
      </div>

      {/* International */}
      {(intl?.length > 0 || intlLoading) && (
        <div>
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-foreground/30">International</p>
          {intlLoading
            ? <div className="h-32 shimmer rounded-2xl reveal" />
            : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {intl.map((m, i) => (
                  <div key={m.id} className="reveal" data-delay={i * 0.06}>
                    <ResultCard sport="cricket" match={m} />
                  </div>
                ))}
              </div>
          }
        </div>
      )}
    </div>
  );
}

function SportResultSection({ sport }) {
  const ref = useReveal();
  const { data: matches, isLoading, error } = useQuery({
    queryKey: ['results', sport],
    queryFn: () => fetchResults(sport),
    staleTime: 5 * 60000,
  });

  if (isLoading) return (
    <div ref={ref} className="mb-10">
      <div className="h-5 w-32 shimmer rounded-lg mb-5 reveal" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[0,1].map(i => <div key={i} className="h-36 shimmer rounded-2xl reveal" />)}
      </div>
    </div>
  );
  if (error || !matches?.length) return null;

  return (
    <div ref={ref} className="mb-10">
      <div className="reveal mb-5 flex items-center gap-3">
        <span className="text-xl">{SPORT_ICONS[sport]}</span>
        <h2 className="text-xl font-black tracking-tight text-foreground">{SPORT_LABELS[sport]}</h2>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/25 ml-1">Results</span>
        <div className="h-px flex-1 bg-black/5 dark:bg-white/5" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {matches.map((m, i) => (
          <div key={m.id} className="reveal" data-delay={i * 0.06}>
            <ResultCard sport={sport} match={m} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const { user, isLoading, fetchSession } = useAuthStore();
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
    /* ✅ Full width — no max-w, just w-full + px padding */
    <div className="relative w-full min-h-screen">

      {/* Decorative blob */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 right-0 h-[400px] w-[400px] rounded-full
                        bg-blue-100/40 dark:bg-blue-900/6 blur-3xl float" />
      </div>

      {/* ✅ w-full px-6 — no centering max-w wrapper */}
      <div className="w-full px-6 py-8 sm:px-8">

        <div ref={headerRef} className="mb-10 border-b border-black/6 dark:border-white/5 pb-6">
          <div className="reveal">
            <h1 className="text-3xl font-black tracking-tight text-foreground">Results</h1>
            <p className="mt-1.5 text-sm font-medium text-foreground/40">
              Match outcomes from the last 24 hours.
            </p>
          </div>
        </div>

        <CricketResultSection />
        {ALL_SPORTS.filter(s => s !== 'cricket').map(sport => (
          <SportResultSection key={sport} sport={sport} />
        ))}
      </div>
    </div>
  );
}
