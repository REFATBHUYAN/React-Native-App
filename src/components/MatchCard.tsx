import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Countdown } from './Countdown';
import { MEDIA_BASE } from '../api/client';
import type { Match } from '../types/api';
import { colors, spacing, typography } from '../constants/theme';

function teamImage(team?: { imageUrl?: string; image_url?: string; logo?: string; image?: string } | Record<string, unknown> | null) {
  if (!team || typeof team !== 'object') return undefined;
  const t = team as Record<string, unknown>;
  const url = t.imageUrl ?? t.image_url ?? t.logo ?? t.image;
  if (!url || typeof url !== 'string') return undefined;
  return url.startsWith('http') ? url : `${MEDIA_BASE}${String(url).replace(/^\//, '')}`;
}

/** Never render [object Object] – always return a string for display */
function safeText(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    const s = o.shortName ?? o.short_name ?? o.name ?? o.teamName ?? o.title ?? o.label ?? '';
    return typeof s === 'string' ? s : '';
  }
  return '';
}

function teamName(team?: { name?: string; shortName?: string; short_name?: string } | Record<string, unknown> | null): string {
  if (!team || typeof team !== 'object') return 'TBD';
  const name = safeText((team as Record<string, unknown>).shortName ?? (team as Record<string, unknown>).short_name ?? (team as Record<string, unknown>).name ?? (team as Record<string, unknown>).teamName);
  return name || 'TBD';
}

function getStartTime(m: Match): string {
  const t =
    m.startTime ??
    (m as Record<string, unknown>).start_time ??
    (m as Record<string, unknown>).startDate ??
    (m as Record<string, unknown>).scheduled_at;
  if (typeof t === 'number') return new Date(t).toISOString();
  return typeof t === 'string' ? t : '';
}

export function MatchCard({ match }: { match: Match }) {
  const home = match.homeTeam ?? match.team1 ?? (match as Record<string, unknown>).home_team ?? (match as Record<string, unknown>).team_1;
  const away = match.awayTeam ?? match.team2 ?? (match as Record<string, unknown>).away_team ?? (match as Record<string, unknown>).team_2;
  const tournamentName = safeText(
    match.tournamentName ??
    match.tournament?.name ??
    (match as Record<string, unknown>).tournament_name ??
    (match as Record<string, unknown>).tournament
  );
  const sportName = safeText(
    match.sportName ?? (match as Record<string, unknown>).sport_name ?? (match as Record<string, unknown>).sport
  );

  const homeImg = teamImage(home as { imageUrl?: string } | null);
  const awayImg = teamImage(away as { imageUrl?: string } | null);
  const startTime = getStartTime(match);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {sportName ? (
          <Text style={styles.sport} numberOfLines={1}>
            {sportName}
          </Text>
        ) : null}
        {startTime ? <Countdown startTime={startTime} /> : null}
      </View>
      {tournamentName ? (
        <Text style={styles.tournament} numberOfLines={1}>
          {tournamentName}
        </Text>
      ) : null}
      <View style={styles.teams}>
        <View style={styles.team}>
          {homeImg ? (
            <Image source={{ uri: homeImg }} style={styles.logo} resizeMode="contain" />
          ) : (
            <View style={[styles.logo, styles.logoPlaceholder]} />
          )}
          <Text style={styles.teamName} numberOfLines={2}>
            {teamName(home as Record<string, unknown> | null)}
          </Text>
        </View>
        <Text style={styles.vs}>vs</Text>
        <View style={styles.team}>
          {awayImg ? (
            <Image source={{ uri: awayImg }} style={styles.logo} resizeMode="contain" />
          ) : (
            <View style={[styles.logo, styles.logoPlaceholder]} />
          )}
          <Text style={styles.teamName} numberOfLines={2}>
            {teamName(away as Record<string, unknown> | null)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  sport: {
    ...typography.caption,
    color: colors.primaryLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
    marginRight: spacing.sm,
  },
  tournament: {
    ...typography.small,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  teams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  team: {
    flex: 1,
    alignItems: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: spacing.xs,
  },
  logoPlaceholder: {
    backgroundColor: colors.border,
    borderRadius: 20,
  },
  teamName: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
  },
  vs: {
    ...typography.caption,
    color: colors.textMuted,
    marginHorizontal: spacing.sm,
    fontWeight: '600',
  },
});
