import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  formatCountdown,
  CountdownParts,
  computeCountdownFromTick,
} from '../hooks/useCountdown';
import { useClockTick } from '../context/ClockContext';
import { colors, spacing, typography } from '../constants/theme';

const TIMEZONE = 'Australia/Sydney';

interface CountdownProps {
  startTime: string;
  timeZone?: string;
}

function CountdownView({ parts }: { parts: CountdownParts }) {
  const label = formatCountdown(parts);
  const isLive = parts.isLive;
  const isFinished = parts.isFinished;

  return (
    <View style={[styles.badge, isLive && styles.badgeLive, isFinished && styles.badgeFinished]}>
      <Text
        style={[
          styles.text,
          isLive && styles.textLive,
          isFinished && styles.textFinished,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

/** Use inside ClockProvider (e.g. in list). Single global interval, no per-item re-render storm. */
export function Countdown({ startTime, timeZone = TIMEZONE }: CountdownProps) {
  const tick = useClockTick();
  const parts = computeCountdownFromTick(startTime, tick, timeZone);
  return <CountdownView parts={parts} />;
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    backgroundColor: colors.surface,
    minWidth: 56,
    alignItems: 'center',
  },
  badgeLive: {
    backgroundColor: colors.success,
  },
  badgeFinished: {
    backgroundColor: colors.border,
  },
  text: {
    ...typography.caption,
    color: colors.countdown,
    fontWeight: '600',
  },
  textLive: {
    color: '#fff',
  },
  textFinished: {
    color: colors.textSecondary,
  },
});
