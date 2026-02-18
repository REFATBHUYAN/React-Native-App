// Match List API types (inferred from assignment + common patterns)
export interface MatchTeam {
  id: number;
  name: string;
  imageUrl?: string;
  shortName?: string;
}

export interface Tournament {
  id: number;
  name: string;
  sportId?: number;
}

export interface Match {
  id: number;
  sportId: number;
  sportName?: string;
  tournamentId?: number;
  tournamentName?: string;
  tournament?: Tournament;
  startTime: string; // ISO date string
  status?: string;
  homeTeam?: MatchTeam;
  awayTeam?: MatchTeam;
  team1?: MatchTeam;
  team2?: MatchTeam;
  [key: string]: unknown;
}

// AllSportsAndLeagues API
export interface SportWithTournaments {
  id: number;
  sportName: string;
  tournaments: Array<{ id: number; name: string }>;
}

export interface MatchListParams {
  timezone: string;
  status?: string;
  todate?: string;
  tournament_ids?: string;
  limit?: number;
  offset?: number;
}

export interface AllSportsParams {
  search?: string;
  limit?: number;
  offset?: number;
}
