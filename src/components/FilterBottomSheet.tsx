import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import type { SportWithTournaments } from '../types/api';
import { colors, spacing, typography } from '../constants/theme';

export interface TournamentOption {
  id: number;
  name: string;
  sportId: number;
  sportName: string;
}

interface FilterBottomSheetProps {
  sportsWithTournaments: SportWithTournaments[];
  selectedIds: Set<number>;
  onToggle: (id: number) => void;
  onApply: () => void;
  onReset: () => void;
  onClose: () => void;
  bottomSheetRef: React.RefObject<BottomSheet>;
}

function safeStr(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && v !== null && 'name' in v) return String((v as Record<string, unknown>).name ?? '');
  return String(v);
}

function flattenTournaments(sports: SportWithTournaments[]): TournamentOption[] {
  const out: TournamentOption[] = [];
  for (const sport of sports) {
    for (const t of sport.tournaments || []) {
      out.push({
        id: Number(t.id),
        name: safeStr(t.name),
        sportId: Number(sport.id),
        sportName: safeStr(sport.sportName),
      });
    }
  }
  return out;
}

export function FilterBottomSheet({
  sportsWithTournaments,
  selectedIds,
  onToggle,
  onApply,
  onReset,
  onClose,
  bottomSheetRef,
}: FilterBottomSheetProps) {
  const options = flattenTournaments(sportsWithTournaments);
  const selectedCount = selectedIds.size;

  const renderContent = useCallback(
    () => (
      <View style={styles.content}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>FILTERS</Text>
          <View style={styles.sheetHeaderRight}>
            <TouchableOpacity onPress={onReset} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Text style={styles.resetAll}>Reset all</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeX}>×</Text>
            </TouchableOpacity>
          </View>
        </View>
        <BottomSheetScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {options.length === 0 ? (
            <Text style={styles.empty}>No tournaments available</Text>
          ) : (
            options.map((opt) => {
              const isSelected = selectedIds.has(opt.id);
              return (
                <TouchableOpacity
                  key={`${opt.sportId}-${opt.id}`}
                  style={[styles.option, isSelected && styles.optionSelected]}
                  onPress={() => onToggle(opt.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.optionLeft}>
                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                      {isSelected ? <Text style={styles.check}>✓</Text> : null}
                    </View>
                    <View>
                      <Text style={styles.optionName} numberOfLines={1}>
                        {opt.name || 'Tournament'}
                      </Text>
                      <Text style={styles.optionSport}>{opt.sportName || ''}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </BottomSheetScrollView>
        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyBtn} onPress={onApply} activeOpacity={0.8}>
            <Text style={styles.applyText}>Apply{selectedCount > 0 ? ` (${selectedCount})` : ''}</Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
    [options, selectedIds, onToggle, onApply, onReset, onClose, selectedCount]
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={['70%', '90%']}
      enablePanDownToClose
      backgroundStyle={styles.sheet}
      handleIndicatorStyle={styles.handle}
    >
      {renderContent()}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  handle: {
    backgroundColor: colors.textMuted,
  },
  content: {
    flex: 1,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.sheetHeader,
  },
  sheetTitle: {
    ...typography.title,
    color: '#fff',
    letterSpacing: 0.5,
  },
  sheetHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  resetAll: {
    ...typography.body,
    color: '#fff',
    textDecorationLine: 'underline',
  },
  closeBtn: {
    padding: spacing.xs,
  },
  closeX: {
    fontSize: 24,
    color: '#fff',
    lineHeight: 24,
  },
  header: {
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xxl,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.xs,
  },
  optionSelected: {
    backgroundColor: colors.card,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  check: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  optionName: {
    ...typography.body,
    color: colors.text,
  },
  optionSport: {
    ...typography.small,
    color: colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  applyBtn: {
    width: '100%',
    paddingVertical: spacing.lg,
    borderRadius: 10,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyText: {
    ...typography.subtitle,
    color: '#fff',
  },
});
