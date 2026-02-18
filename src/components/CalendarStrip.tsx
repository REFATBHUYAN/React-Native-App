import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { colors, spacing, typography } from '../constants/theme';

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'W', 'Th', 'Fr', 'Sa'];

interface CalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

function getStartOfWeek(d: Date): Date {
  const x = new Date(d);
  const day = x.getDay();
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function CalendarStrip({ selectedDate, onSelectDate }: CalendarStripProps) {
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const monthName = selectedDate.toLocaleString('default', { month: 'long' });

  const weekStart = getStartOfWeek(selectedDate);
  const days: { date: Date; dayNum: number; label: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    days.push({ date, dayNum: date.getDate(), label: DAY_LABELS[date.getDay()] });
  }

  const isSelected = (d: Date) =>
    d.getDate() === selectedDate.getDate() &&
    d.getMonth() === selectedDate.getMonth() &&
    d.getFullYear() === selectedDate.getFullYear();

  return (
    <View style={styles.container}>
      <View style={styles.monthRow}>
        <Text style={styles.monthText}>{monthName} {year}</Text>
        <Text style={styles.chevron}>▼</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.daysScroll}
      >
        {days.map(({ date, dayNum, label }) => {
          const selected = isSelected(date);
          return (
            <TouchableOpacity
              key={date.getTime()}
              style={[styles.dayCell, selected && styles.dayCellSelected]}
              onPress={() => onSelectDate(date)}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayLabel, selected && styles.dayLabelSelected]}>{label}</Text>
              <Text style={[styles.dayNum, selected && styles.dayNumSelected]}>{dayNum}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  monthText: {
    ...typography.subtitle,
    color: colors.text,
  },
  chevron: {
    fontSize: 10,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  daysScroll: {
    paddingRight: spacing.lg,
    gap: spacing.sm,
  },
  dayCell: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
  },
  dayLabel: {
    ...typography.small,
    color: colors.textSecondary,
  },
  dayLabelSelected: {
    color: '#fff',
  },
  dayNum: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    marginTop: 2,
  },
  dayNumSelected: {
    color: '#fff',
  },
});
