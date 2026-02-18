import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet from '@gorhom/bottom-sheet';
import { fetchMatchList, fetchAllSportsAndLeagues } from '../api/client';
import type { Match, SportWithTournaments } from '../types/api';
import { MatchCard } from '../components/MatchCard';
import { FilterBottomSheet } from '../components/FilterBottomSheet';
import { CalendarStrip } from '../components/CalendarStrip';
import { ClockProvider } from '../context/ClockContext';
import { colors, spacing, typography } from '../constants/theme';

const TIMEZONE = 'Australia/Sydney';
const PAGE_SIZE = 20;

function dateToISO(d: Date): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function getAppliedFilterChips(
  appliedIds: Set<number>,
  sports: SportWithTournaments[]
): { id: number; label: string }[] {
  const out: { id: number; label: string }[] = [];
  for (const sport of sports) {
    for (const t of sport.tournaments || []) {
      if (appliedIds.has(t.id)) out.push({ id: t.id, label: t.name || sport.sportName || 'Tournament' });
    }
  }
  return out;
}

export function MatchListScreen() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sportsWithTournaments, setSportsWithTournaments] = useState<SportWithTournaments[]>([]);
  const [selectedTournamentIds, setSelectedTournamentIds] = useState<Set<number>>(new Set());
  const [appliedTournamentIds, setAppliedTournamentIds] = useState<Set<number>>(new Set());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const offsetRef = useRef(0);
  const hasMoreRef = useRef(true);
  const bottomSheetRef = useRef<BottomSheet>(null);

  const tournamentIdsParam =
    appliedTournamentIds.size > 0
      ? Array.from(appliedTournamentIds).join(',')
      : undefined;
  const appliedChips = getAppliedFilterChips(appliedTournamentIds, sportsWithTournaments);

  const loadMatches = useCallback(
    async (reset: boolean, overrideTournamentIds?: string, overrideTodate?: string) => {
      const idsParam = overrideTournamentIds !== undefined ? overrideTournamentIds : tournamentIdsParam;
      const todate = overrideTodate ?? dateToISO(selectedDate);
      const offset = reset ? 0 : offsetRef.current;
      if (reset) hasMoreRef.current = true;

      if (offset === 0 && !reset) return;
      if (offset > 0 && !hasMoreRef.current) return;

      if (offset === 0) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      try {
        const data = await fetchMatchList({
          timezone: TIMEZONE,
          status: 'all',
          todate,
          tournament_ids: idsParam || undefined,
          limit: PAGE_SIZE,
          offset,
        });
        const list = (data || []) as Match[];

        if (reset) {
          setMatches(list);
          offsetRef.current = list.length;
        } else {
          setMatches((prev) => {
            const ids = new Set(prev.map((m) => m.id));
            const appended = list.filter((m) => !ids.has(m.id));
            return [...prev, ...appended];
          });
          offsetRef.current += list.length;
        }

        if (list.length < PAGE_SIZE) hasMoreRef.current = false;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Failed to load matches';
        setError(message);
        if (reset) setMatches([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [tournamentIdsParam, selectedDate]
  );

  const loadInitial = useCallback(() => {
    offsetRef.current = 0;
    loadMatches(true);
  }, [loadMatches]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadTournaments = useCallback(async () => {
    try {
      const data = await fetchAllSportsAndLeagues({ limit: 50, offset: 0 });
      setSportsWithTournaments(data || []);
    } catch {
      setSportsWithTournaments([]);
    }
  }, []);

  useEffect(() => {
    loadTournaments();
  }, [loadTournaments]);

  const onEndReached = useCallback(() => {
    if (loading || loadingMore || !hasMoreRef.current) return;
    loadMatches(false);
  }, [loadMatches, loading, loadingMore]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    offsetRef.current = 0;
    hasMoreRef.current = true;
    loadMatches(true);
  }, [loadMatches]);

  const openFilter = useCallback(() => {
    setSelectedTournamentIds(new Set(appliedTournamentIds));
    bottomSheetRef.current?.expand();
  }, [appliedTournamentIds]);

  const onSelectDate = useCallback((date: Date) => {
    setSelectedDate(date);
    offsetRef.current = 0;
    hasMoreRef.current = true;
    loadMatches(true, undefined, dateToISO(date));
  }, [loadMatches]);

  const removeFilterChip = useCallback((tournamentId: number) => {
    setAppliedTournamentIds((prev) => {
      const next = new Set(prev);
      next.delete(tournamentId);
      return next;
    });
    offsetRef.current = 0;
    hasMoreRef.current = true;
    const next = new Set(appliedTournamentIds);
    next.delete(tournamentId);
    const idsParam = next.size > 0 ? Array.from(next).join(',') : undefined;
    loadMatches(true, idsParam);
  }, [appliedTournamentIds, loadMatches]);

  const onToggleTournament = useCallback((id: number) => {
    setSelectedTournamentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const onApplyFilter = useCallback(() => {
    setAppliedTournamentIds(selectedTournamentIds);
    bottomSheetRef.current?.close();
    offsetRef.current = 0;
    hasMoreRef.current = true;
    const idsParam =
      selectedTournamentIds.size > 0
        ? Array.from(selectedTournamentIds).join(',')
        : undefined;
    loadMatches(true, idsParam);
  }, [selectedTournamentIds, loadMatches]);

  const onResetFilter = useCallback(() => {
    setSelectedTournamentIds(new Set());
    setAppliedTournamentIds(new Set());
    bottomSheetRef.current?.close();
    offsetRef.current = 0;
    hasMoreRef.current = true;
    loadMatches(true, undefined);
  }, [loadMatches]);

  const closeFilterSheet = useCallback(() => {
    bottomSheetRef.current?.close();
  }, []);

  const renderItem = useCallback(({ item }: { item: Match }) => <MatchCard match={item} />, []);
  const keyExtractor = useCallback((item: Match) => String(item.id), []);

  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }, [loadingMore]);

  if (loading && matches.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading matches…</Text>
      </View>
    );
  }

  if (error && matches.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadInitial}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <ClockProvider>
        <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={styles.container}>
          <CalendarStrip selectedDate={selectedDate} onSelectDate={onSelectDate} />
          <View style={styles.filterBar}>
            <TouchableOpacity style={styles.filterBtn} onPress={openFilter}>
              <Text style={styles.filterBtnText}>Filters</Text>
            </TouchableOpacity>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsScroll}
            >
              <TouchableOpacity
                style={[styles.chip, appliedChips.length === 0 && styles.chipSelected]}
                onPress={() => {
                  setAppliedTournamentIds(new Set());
                  offsetRef.current = 0;
                  hasMoreRef.current = true;
                  loadMatches(true, undefined);
                }}
              >
                <Text style={[styles.chipText, appliedChips.length === 0 && styles.chipTextSelected]}>All</Text>
                {appliedChips.length === 0 ? <Text style={styles.chipXSelected}>×</Text> : null}
              </TouchableOpacity>
              {appliedChips.map(({ id, label }) => (
                <TouchableOpacity key={id} style={styles.chipOutline} onPress={() => removeFilterChip(id)}>
                  <Text style={styles.chipOutlineText}>{label}</Text>
                  <Text style={styles.chipX}>×</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          {matches.length === 0 ? (
            <View style={styles.centered}>
              <Text style={styles.emptyText}>No matches found</Text>
              <Text style={styles.emptySubtext}>Try changing filters or pull to refresh</Text>
            </View>
          ) : (
            <FlashList
              data={matches}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              estimatedItemSize={160}
              onEndReached={onEndReached}
              onEndReachedThreshold={0.3}
              ListFooterComponent={renderFooter}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={colors.primary}
                />
              }
              contentContainerStyle={styles.listContent}
            />
          )}
          <FilterBottomSheet
            sportsWithTournaments={sportsWithTournaments}
            selectedIds={selectedTournamentIds}
            onToggle={onToggleTournament}
            onApply={onApplyFilter}
            onReset={onResetFilter}
            onClose={closeFilterSheet}
            bottomSheetRef={bottomSheetRef}
          />
        </View>
        </SafeAreaView>
      </ClockProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  filterBtnText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  chipsScroll: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    backgroundColor: colors.borderLight,
    gap: spacing.xs,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#fff',
  },
  chipOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    backgroundColor: colors.filterChipBg,
    borderWidth: 1,
    borderColor: colors.filterChipBorder,
    gap: spacing.xs,
  },
  chipOutlineText: {
    ...typography.caption,
    color: colors.filterChipText,
    fontWeight: '600',
  },
  chipX: {
    fontSize: 16,
    color: colors.filterChipText,
    lineHeight: 18,
  },
  chipXSelected: {
    fontSize: 16,
    color: '#fff',
    lineHeight: 18,
  },
  listContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  retryText: {
    ...typography.subtitle,
    color: '#fff',
  },
  emptyText: {
    ...typography.subtitle,
    color: colors.textSecondary,
  },
  emptySubtext: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
});
