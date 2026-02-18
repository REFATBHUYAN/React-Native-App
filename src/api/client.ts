/** Base URL for sports API: https://au.testing.smartb.com.au/soc-api */
const BASE = 'https://au.testing.smartb.com.au/soc-api/sports';
export const MEDIA_BASE = 'https://media.smartb.com.au/';

/** API token from env. Set EXPO_PUBLIC_API_TOKEN (e.g. in .env or app config) to fix 401 EMPTY Token. */
function getApiToken(): string | undefined {
  return (
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_TOKEN) ||
    (typeof process !== 'undefined' && process.env?.REACT_APP_API_TOKEN) ||
    undefined
  );
}

function buildHeaders(init?: HeadersInit): Record<string, string> {
  const token = getApiToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init as Record<string, string>),
  };
  if (token) {
    headers['Token'] = token;
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: buildHeaders(options?.headers as HeadersInit),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function buildMatchListUrl(params: {
  timezone: string;
  status?: string;
  todate?: string;
  tournament_ids?: string;
  limit?: number;
  offset?: number;
}): string {
  const search = new URLSearchParams();
  search.set('timezone', params.timezone);
  if (params.status != null) search.set('status', params.status);
  if (params.todate) search.set('todate', params.todate);
  if (params.tournament_ids) search.set('tournament_ids', params.tournament_ids);
  if (params.limit != null) search.set('limit', String(params.limit));
  if (params.offset != null) search.set('offset', String(params.offset));
  return `${BASE}/matchList?${search.toString()}`;
}

export function buildAllSportsUrl(params?: {
  search?: string;
  limit?: number;
  offset?: number;
}): string {
  const search = new URLSearchParams();
  if (params?.search) search.set('search', params.search);
  if (params?.limit != null) search.set('limit', String(params.limit));
  if (params?.offset != null) search.set('offset', String(params.offset));
  const q = search.toString();
  return `${BASE}/AllSportsAndLeagues${q ? `?${q}` : ''}`;
}

/** Extract match array from various API response shapes */
function extractMatchList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== 'object') return [];
  const o = raw as Record<string, unknown>;
  for (const key of ['data', 'matches', 'matchList', 'match_list', 'result', 'list', 'items']) {
    const val = o[key];
    if (Array.isArray(val)) return val;
    if (val && typeof val === 'object' && typeof (val as Record<string, unknown>).matches === 'object') {
      const inner = (val as Record<string, unknown>).matches;
      if (Array.isArray(inner)) return inner;
    }
  }
  if (o.data && typeof o.data === 'object' && Array.isArray((o.data as Record<string, unknown>).matchList)) {
    return (o.data as Record<string, unknown>).matchList as unknown[];
  }
  return [];
}

/** Ensure we never pass an object to UI – return string or empty */
function toDisplayString(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'object' && v !== null) {
    const o = v as Record<string, unknown>;
    return String(o.name ?? o.title ?? o.label ?? o.value ?? '');
  }
  return '';
}

/** Normalize a match object: support snake_case and nested shapes so UI always gets id, startTime, teams. Never pass objects as text. */
function normalizeMatch(item: unknown): Record<string, unknown> {
  if (!item || typeof item !== 'object') return {};
  const m = item as Record<string, unknown>;
  const get = (camel: string, snake: string) =>
    (m[camel] ?? m[snake]) as unknown;
  const team = (t: unknown): Record<string, unknown> | undefined => {
    if (!t || typeof t !== 'object') return undefined;
    const r = t as Record<string, unknown>;
    return {
      id: r.id ?? r.teamId,
      name: toDisplayString(r.name ?? r.teamName),
      shortName: toDisplayString(r.shortName ?? r.short_name ?? r.name ?? r.teamName),
      imageUrl: typeof r.imageUrl === 'string' ? r.imageUrl : typeof r.image_url === 'string' ? r.image_url : typeof r.logo === 'string' ? r.logo : typeof r.image === 'string' ? r.image : undefined,
    };
  };
  const home = get('homeTeam', 'home_team') ?? get('team1', 'team_1') ?? m.team1;
  const away = get('awayTeam', 'away_team') ?? get('team2', 'team_2') ?? m.team2;
  let startTime = m.startTime ?? m.start_time ?? m.startDate ?? m.date ?? m.scheduled_at;
  if (typeof startTime === 'number') {
    startTime = new Date(startTime).toISOString();
  } else if (startTime && typeof startTime !== 'string') {
    startTime = '';
  }
  const tournament = m.tournament as Record<string, unknown> | undefined;
  const sport = m.sport as Record<string, unknown> | undefined;
  return {
    ...m,
    id: m.id ?? m.matchId ?? (m as Record<string, unknown>).match_id,
    sportId: m.sportId ?? m.sport_id,
    sportName: toDisplayString(m.sportName ?? m.sport_name ?? sport?.name ?? m.sport),
    tournamentId: m.tournamentId ?? m.tournament_id,
    tournamentName: toDisplayString(m.tournamentName ?? m.tournament_name ?? tournament?.name ?? m.tournament),
    tournament: m.tournament,
    startTime: (startTime as string) ?? '',
    status: m.status,
    homeTeam: typeof home === 'object' ? team(home) : undefined,
    awayTeam: typeof away === 'object' ? team(away) : undefined,
    team1: typeof home === 'object' ? team(home) : undefined,
    team2: typeof away === 'object' ? team(away) : undefined,
  };
}

export async function fetchMatchList(params: {
  timezone: string;
  status?: string;
  todate?: string;
  tournament_ids?: string;
  limit?: number;
  offset?: number;
}): Promise<unknown[]> {
  const url = buildMatchListUrl(params);
  const raw = await request<unknown>(url);
  const list = extractMatchList(raw);
  const normalized = list.map((item) => normalizeMatch(item));
  return normalized.filter((m) => m && (m.id != null || m.startTime));
}

/** Extract sports array from AllSportsAndLeagues response */
function extractSportsList(raw: unknown): import('../types/api').SportWithTournaments[] {
  if (Array.isArray(raw)) return raw as import('../types/api').SportWithTournaments[];
  if (!raw || typeof raw !== 'object') return [];
  const o = raw as Record<string, unknown>;
  for (const key of ['data', 'sports', 'result', 'list']) {
    const val = o[key];
    if (Array.isArray(val)) return val as import('../types/api').SportWithTournaments[];
  }
  if (o.data && typeof o.data === 'object' && Array.isArray((o.data as Record<string, unknown>).sports)) {
    return (o.data as Record<string, unknown>).sports as import('../types/api').SportWithTournaments[];
  }
  return [];
}

/** Normalize one sport entry for filters */
function normalizeSport(s: unknown): import('../types/api').SportWithTournaments {
  if (!s || typeof s !== 'object') return { id: 0, sportName: '', tournaments: [] };
  const x = s as Record<string, unknown>;
  const tournaments = (x.tournaments ?? x.leagues ?? x.list ?? []) as Array<Record<string, unknown>>;
  return {
    id: Number(x.id ?? x.sportId ?? x.sport_id ?? 0),
    sportName: String(x.sportName ?? x.sport_name ?? x.name ?? ''),
    tournaments: Array.isArray(tournaments)
      ? tournaments.map((t) => ({ id: Number(t.id ?? t.leagueId ?? 0), name: String(t.name ?? t.leagueName ?? '') }))
      : [],
  };
}

export async function fetchAllSportsAndLeagues(params?: {
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<import('../types/api').SportWithTournaments[]> {
  const url = buildAllSportsUrl(params);
  const raw = await request<unknown>(url);
  const list = extractSportsList(raw);
  return list.map(normalizeSport).filter((s) => s.id && s.sportName);
}
