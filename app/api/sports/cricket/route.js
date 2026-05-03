import { NextResponse } from 'next/server';
import {
  fetchCricketData,
  normaliseCricketData,
  fetchIPLData,
  normaliseIPLData,
  fetchIPLStandings,
} from '@/lib/apis/cricket';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'live';
    // type: 'live' | 'results' | 'standings' | 'ipl-live' | 'ipl-results' | 'ipl-standings'

    // ── IPL routes ──────────────────────────────────────────────────────────
    if (type === 'ipl-standings') {
      const standings = await fetchIPLStandings();
      return NextResponse.json({ data: standings }, { status: 200 });
    }

    if (type === 'ipl-live' || type === 'ipl-results') {
      const iplType = type === 'ipl-live' ? 'live' : 'results';
      const rawData = await fetchIPLData(iplType);
      let data = normaliseIPLData(rawData, iplType);

      // Results window: only show last match (most recent completed)
      if (iplType === 'results') {
        data = data
          .filter(m => m.completedAt)
          .sort((a, b) => b.completedAt - a.completedAt)
          .slice(0, 1); // ← only the last match
      }

      return NextResponse.json({ data }, { status: 200 });
    }

    // ── Regular cricket routes ───────────────────────────────────────────────
    const rawData = await fetchCricketData(type);
    const normalisedData = normaliseCricketData(rawData, type);

    let filteredData = normalisedData;

    if (type === 'results') {
      const now = Date.now();
      const ONE_DAY_MS = 86400000;
      filteredData = normalisedData.filter(
        match => match.completedAt && now - match.completedAt < ONE_DAY_MS
      );
    }

    return NextResponse.json({ data: filteredData }, { status: 200 });
  } catch (error) {
    console.error('Cricket API Route Error:', error);
    return NextResponse.json({ error: 'Failed to fetch cricket data' }, { status: 500 });
  }
}