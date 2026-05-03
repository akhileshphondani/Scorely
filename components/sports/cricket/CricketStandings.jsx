'use client';

import { useState } from 'react';
import IPLStandings from '@/components/sports/cricket/IPLStandings';

const wtcStandings = [
  { team: 'India',        pld: 10, w: 8, l: 2, pts: 16, nrr: '+1.50' },
  { team: 'Australia',    pld: 10, w: 7, l: 3, pts: 14, nrr: '+1.20' },
  { team: 'England',      pld: 10, w: 6, l: 4, pts: 12, nrr: '+0.85' },
  { team: 'South Africa', pld: 10, w: 5, l: 5, pts: 10, nrr: '+0.10' },
];

export default function CricketStandings() {
  const [tab, setTab] = useState('ipl'); // default to IPL — most relevant

  return (
    <div className="space-y-4">
      {/* Tab switcher */}
      <div className="flex gap-1 rounded-lg bg-brand-secondary/30 p-1 border border-brand-secondary/50">
        {[
          { id: 'ipl', label: 'IPL 2026' },
          { id: 'wtc', label: 'WTC' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-all duration-200
              ${tab === t.id
                ? t.id === 'ipl'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-brand-primary text-background shadow-sm'
                : 'text-foreground/50 hover:text-foreground'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'ipl' ? (
        <IPLStandings />
      ) : (
        <div className="w-full overflow-x-auto rounded-xl border border-brand-secondary bg-background shadow-sm">
          <div className="flex items-center justify-between border-b border-brand-secondary bg-brand-secondary/30 px-4 py-3">
            <h3 className="text-sm font-bold text-brand-primary uppercase tracking-wider">
              World Test Championship
            </h3>
            <span className="rounded bg-brand-secondary/50 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-foreground/40 border border-brand-secondary">
              MOCK
            </span>
          </div>
          <table className="w-full text-left text-sm text-foreground/80">
            <thead className="bg-brand-secondary/10 text-xs uppercase text-foreground/50 border-b border-brand-secondary">
              <tr>
                <th className="px-4 py-3 font-medium">Team</th>
                <th className="px-4 py-3 font-medium">Pld</th>
                <th className="px-4 py-3 font-medium">W</th>
                <th className="px-4 py-3 font-medium">L</th>
                <th className="px-4 py-3 font-medium text-brand-primary">Pts</th>
                <th className="px-4 py-3 font-medium">NRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-secondary">
              {wtcStandings.map((row, idx) => (
                <tr key={idx} className="transition-colors hover:bg-brand-secondary/20">
                  <td className="px-4 py-3 font-medium text-foreground">{row.team}</td>
                  <td className="px-4 py-3">{row.pld}</td>
                  <td className="px-4 py-3">{row.w}</td>
                  <td className="px-4 py-3">{row.l}</td>
                  <td className="px-4 py-3 font-bold text-brand-primary">{row.pts}</td>
                  <td className="px-4 py-3 tabular-nums">{row.nrr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
