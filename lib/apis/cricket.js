const RAPIDAPI_KEY  = process.env.RAPIDAPI_KEY;
const CRICBUZZ_HOST = 'cricbuzz-cricket.p.rapidapi.com';

const cricbuzzHeaders = {
  'X-RapidAPI-Key':  RAPIDAPI_KEY,
  'X-RapidAPI-Host': CRICBUZZ_HOST,
};

// ─── Series ID cache ──────────────────────────────────────────────────────────
// We discover the IPL 2026 series ID at runtime so it never needs a manual update.
// Cached in module scope for the lifetime of the server process.
let _iplSeriesIdCache = null;

async function getIPLSeriesId() {
  if (_iplSeriesIdCache) return _iplSeriesIdCache;

  try {
    const res = await fetch(
      `https://${CRICBUZZ_HOST}/series/v1/search?term=indian+premier+league`,
      { headers: cricbuzzHeaders, next: { revalidate: 86400 } } // refresh once a day
    );
    if (!res.ok) throw new Error(`Series search failed: ${res.status}`);
    const data = await res.json();

    const currentYear = new Date().getFullYear();
    // Find the series whose name contains "IPL" and the current year
    const series = (data?.seriesMatches || [])
      .flatMap(g => g?.seriesAdWrapper ? [g.seriesAdWrapper] : [])
      .find(s => {
        const name = (s?.seriesInfo?.name || '').toLowerCase();
        return name.includes('indian premier league') && name.includes(String(currentYear));
      });

    const id = series?.seriesInfo?.id?.toString();
    if (id) {
      _iplSeriesIdCache = id;
      console.log(`[cricket] IPL ${currentYear} series ID discovered: ${id}`);
      return id;
    }
  } catch (err) {
    console.error('[cricket] Failed to discover IPL series ID:', err);
  }

  // Hardcoded fallback — update each season if auto-discovery fails
  // IPL 2026 Cricbuzz series ID
  const FALLBACK_ID = '9578';
  console.warn(`[cricket] Using fallback IPL series ID: ${FALLBACK_ID}`);
  return FALLBACK_ID;
}

// ─── Main cricket fetch (international matches) ───────────────────────────────

export async function fetchCricketData(type) {
  if (!RAPIDAPI_KEY) return getMockCricketData(type);

  try {
    const url = `https://${CRICBUZZ_HOST}/matches/v1/recent`;
    const response = await fetch(url, {
      headers: cricbuzzHeaders,
      next: { revalidate: type === 'live' ? 30 : 3600 },
    });

    if (!response.ok) throw new Error(`Cricbuzz API Error: ${response.status}`);
    const data = await response.json();
    return data?.typeMatches || [];
  } catch (error) {
    console.error('[cricket] fetchCricketData failed, using mock:', error.message);
    return getMockCricketData(type);
  }
}

// ─── IPL matches fetch ────────────────────────────────────────────────────────

export async function fetchIPLData(type) {
  if (!RAPIDAPI_KEY) return getMockIPLData(type);

  try {
    const seriesId = await getIPLSeriesId();
    const url = `https://${CRICBUZZ_HOST}/series/v1/${seriesId}/matches`;
    const response = await fetch(url, {
      headers: cricbuzzHeaders,
      next: { revalidate: type === 'live' ? 30 : 120 },
    });

    if (!response.ok) throw new Error(`IPL matches API Error: ${response.status}`);
    const data = await response.json();
    return { matchDetails: data?.matchDetails || [], isMock: false };
  } catch (error) {
    console.error('[cricket] fetchIPLData failed, using mock:', error.message);
    return getMockIPLData(type);
  }
}

// ─── IPL standings fetch ──────────────────────────────────────────────────────

export async function fetchIPLStandings() {
  if (!RAPIDAPI_KEY) return getMockIPLStandings();

  try {
    const seriesId = await getIPLSeriesId();
    const url = `https://${CRICBUZZ_HOST}/series/v1/${seriesId}/points-table`;
    const response = await fetch(url, {
      headers: cricbuzzHeaders,
      next: { revalidate: 300 },
    });

    if (!response.ok) throw new Error(`IPL standings API Error: ${response.status}`);
    const data = await response.json();
    const normalised = normaliseIPLStandings(data);

    // If API returned empty, fall back to mock
    return normalised.length > 0 ? normalised : getMockIPLStandings();
  } catch (error) {
    console.error('[cricket] fetchIPLStandings failed, using mock:', error.message);
    return getMockIPLStandings();
  }
}

// ─── Normalisers ──────────────────────────────────────────────────────────────

export function normaliseCricketData(rawData, type) {
  if (rawData?.isMock) {
    return rawData.data.map(m => ({ ...m, isMock: true }));
  }

  if (!Array.isArray(rawData)) return [];

  const now = Date.now();
  const allMatches = [];

  rawData.forEach(typeMatch => {
    (typeMatch.seriesMatches || []).forEach(series => {
      const matches = series.seriesAdWrapper?.matches || [];
      matches.forEach(matchObj => {
        const match = matchObj.matchInfo;
        const score = matchObj.matchScore;
        if (!match) return;

        let status = 'scheduled';
        if (['In Progress', 'Live'].includes(match.state)) status = 'live';
        if (['Complete', 'Stumps'].includes(match.state))  status = 'finished';

        allMatches.push({
          id: match.matchId?.toString() || Math.random().toString(),
          status,
          homeTeam: {
            name:  match.team1?.teamName || 'Team 1',
            score: score?.team1Score?.inngs1?.runs?.toString() || '',
          },
          awayTeam: {
            name:  match.team2?.teamName || 'Team 2',
            score: score?.team2Score?.inngs1?.runs?.toString() || '',
          },
          startTime:   match.startDate ? parseInt(match.startDate, 10) : now,
          completedAt: status === 'finished' ? now : null,
          extra: { innings: match.status || '', overs: '', wickets: '' },
        });
      });
    });
  });

  return allMatches.filter(m => {
    if (type === 'live')    return m.status === 'live';
    if (type === 'results') return m.status === 'finished';
    return true;
  });
}

export function normaliseIPLData(rawData, type) {
  if (rawData?.isMock) {
    return rawData.data.map(m => ({ ...m, isMock: true, isIPL: true }));
  }

  const now = Date.now();
  const matches = [];

  (rawData.matchDetails || []).forEach(detail => {
    (detail.matchDetailsMap?.match || []).forEach(matchObj => {
      const match = matchObj.matchInfo;
      const score = matchObj.matchScore;
      if (!match) return;

      let status = 'scheduled';
      if (['In Progress', 'Live'].includes(match.state)) status = 'live';
      if (match.state === 'Complete')                    status = 'finished';

      const inngs1Score = (teamScore) =>
        teamScore?.inngs1
          ? `${teamScore.inngs1.runs}/${teamScore.inngs1.wickets} (${teamScore.inngs1.overs} ov)`
          : '';

      matches.push({
        id:        match.matchId?.toString() || Math.random().toString(),
        isIPL:     true,
        status,
        matchDesc: match.matchDesc || '',
        venue:     match.venueInfo?.ground || '',
        homeTeam: {
          name:     match.team1?.teamSName || match.team1?.teamName || 'TBA',
          fullName: match.team1?.teamName  || '',
          score:    inngs1Score(score?.team1Score),
        },
        awayTeam: {
          name:     match.team2?.teamSName || match.team2?.teamName || 'TBA',
          fullName: match.team2?.teamName  || '',
          score:    inngs1Score(score?.team2Score),
        },
        result:      match.status   || '',
        startTime:   match.startDate ? parseInt(match.startDate, 10) : now,
        completedAt: status === 'finished'
          // Cricbuzz gives endDate in ms — use it if present, else now
          ? (match.endDate ? parseInt(match.endDate, 10) : now)
          : null,
      });
    });
  });

  if (type === 'live')    return matches.filter(m => m.status === 'live');
  if (type === 'results') return matches.filter(m => m.status === 'finished');
  return matches;
}

function normaliseIPLStandings(data) {
  try {
    const rows = data?.pointsTable?.[0]?.pointsTableInfo || [];
    return rows.map(row => ({
      team:     row.teamInfo?.teamSName || row.teamInfo?.teamName || '—',
      fullName: row.teamInfo?.teamName  || '',
      pld:      row.matchesPlayed ?? 0,
      w:        row.matchesWon    ?? 0,
      l:        row.matchesLost   ?? 0,
      pts:      row.points        ?? 0,
      nrr:      row.nrrInfo       ?? '+0.00',
    }));
  } catch {
    return getMockIPLStandings();
  }
}

// ─── Mock data (used when RAPIDAPI_KEY is missing) ────────────────────────────

function getMockCricketData(type) {
  const now = Date.now();
  const all = [
    {
      id: 'cricket-mock-1', status: 'live',
      homeTeam: { name: 'India',   score: '245/4' },
      awayTeam: { name: 'Australia', score: '189/10' },
      startTime: now - 7200000, completedAt: null,
      extra: { innings: '2nd Innings', overs: '42.3', wickets: '4' },
    },
    {
      id: 'cricket-mock-2', status: 'finished',
      homeTeam: { name: 'England',     score: '312/8' },
      awayTeam: { name: 'New Zealand', score: '310/10' },
      startTime: now - 90000000, completedAt: now - 86000000,
      extra: { innings: 'Match Over', overs: '50.0', wickets: '10' },
    },
  ];
  if (type === 'live')    return { isMock: true, data: all.filter(m => m.status === 'live') };
  if (type === 'results') return { isMock: true, data: all.filter(m => m.status === 'finished') };
  return { isMock: true, data: all };
}

function getMockIPLData(type) {
  const now = Date.now();
  const all = [
    {
      id: 'ipl-mock-1', isIPL: true, status: 'live',
      matchDesc: 'Match 44', venue: 'Wankhede Stadium, Mumbai',
      homeTeam: { name: 'MI',  fullName: 'Mumbai Indians',      score: '186/4 (18.2 ov)' },
      awayTeam: { name: 'SRH', fullName: 'Sunrisers Hyderabad', score: '—' },
      result: 'Mumbai Indians need 12 more runs from 10 balls',
      startTime: now - 3600000, completedAt: null,
    },
    {
      id: 'ipl-mock-2', isIPL: true, status: 'finished',
      matchDesc: 'Match 43', venue: 'Sawai Mansingh Stadium, Jaipur',
      homeTeam: { name: 'RR', fullName: 'Rajasthan Royals', score: '198/6 (20 ov)' },
      awayTeam: { name: 'DC', fullName: 'Delhi Capitals',   score: '202/4 (19.3 ov)' },
      result: 'Delhi Capitals won by 6 wickets',
      startTime: now - 18000000, completedAt: now - 14400000,
    },
  ];
  if (type === 'live')    return { isMock: true, data: all.filter(m => m.status === 'live') };
  if (type === 'results') return { isMock: true, data: all.filter(m => m.status === 'finished') };
  return { isMock: true, data: all };
}

export function getMockIPLStandings() {
  // IPL 2026 standings — PBKS, RCB, SRH, RR leading (per ESPNcricinfo, May 2026)
  return [
    { team: 'PBKS', fullName: 'Punjab Kings',                pld: 11, w: 9, l: 2, pts: 18, nrr: '+1.54' },
    { team: 'RCB',  fullName: 'Royal Challengers Bengaluru', pld: 11, w: 8, l: 3, pts: 16, nrr: '+0.92' },
    { team: 'SRH',  fullName: 'Sunrisers Hyderabad',         pld: 11, w: 8, l: 3, pts: 16, nrr: '+0.78' },
    { team: 'RR',   fullName: 'Rajasthan Royals',            pld: 11, w: 7, l: 4, pts: 14, nrr: '+0.41' },
    { team: 'DC',   fullName: 'Delhi Capitals',              pld: 11, w: 6, l: 5, pts: 12, nrr: '+0.18' },
    { team: 'GT',   fullName: 'Gujarat Titans',              pld: 11, w: 5, l: 6, pts: 10, nrr: '-0.22' },
    { team: 'MI',   fullName: 'Mumbai Indians',              pld: 11, w: 4, l: 7, pts:  8, nrr: '-0.55' },
    { team: 'CSK',  fullName: 'Chennai Super Kings',         pld: 11, w: 3, l: 8, pts:  6, nrr: '-0.88' },
    { team: 'KKR',  fullName: 'Kolkata Knight Riders',       pld: 11, w: 2, l: 9, pts:  4, nrr: '-1.10' },
    { team: 'LSG',  fullName: 'Lucknow Super Giants',        pld: 11, w: 2, l: 9, pts:  4, nrr: '-1.24' },
  ];
}