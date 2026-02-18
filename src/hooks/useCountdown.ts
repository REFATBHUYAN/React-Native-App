import { useState, useEffect, useRef, useCallback } from 'react';

const DEFAULT_TZ = 'Australia/Sydney';

export function getNowInTz(timeZone: string, nowMs?: number): Date {
  const now = nowMs != null ? new Date(nowMs) : new Date();
  return new Date(now.toLocaleString('en-US', { timeZone }));
}

function parseMatchStart(isoString: string, timeZone: string): Date {
  const d = new Date(isoString);
  return new Date(d.toLocaleString('en-US', { timeZone }));
}

export type CountdownState = 'upcoming' | 'live' | 'finished';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  state: CountdownState;
  isLive: boolean;
  isFinished: boolean;
}

function computeCountdown(target: Date, now: Date): CountdownParts {
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    const finished = diff < -90 * 60 * 1000; // 90 min = match likely over
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      state: finished ? 'finished' : 'live',
      isLive: !finished && diff <= 0,
      isFinished: finished,
    };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days,
    hours,
    minutes,
    seconds,
    state: 'upcoming',
    isLive: false,
    isFinished: false,
  };
}

function formatPart(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function formatCountdown(parts: CountdownParts): string {
  if (parts.isLive) return 'Live';
  if (parts.isFinished) return 'FT';
  const { days, hours, minutes, seconds } = parts;
  if (days > 0) return `${days}d ${formatPart(hours)}:${formatPart(minutes)}:${formatPart(seconds)}`;
  return `${formatPart(hours)}:${formatPart(minutes)}:${formatPart(seconds)}`;
}

export function useCountdown(
  startTimeIso: string,
  timeZone: string = DEFAULT_TZ
): CountdownParts {
  const targetRef = useRef(parseMatchStart(startTimeIso, timeZone));
  const [parts, setParts] = useState<CountdownParts>(() =>
    computeCountdown(targetRef.current, getNowInTz(timeZone))
  );

  useEffect(() => {
    targetRef.current = parseMatchStart(startTimeIso, timeZone);
  }, [startTimeIso, timeZone]);

  const tick = useCallback(() => {
    const now = getNowInTz(timeZone);
    setParts(computeCountdown(targetRef.current, now));
  }, [timeZone]);

  useEffect(() => {
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [tick, startTimeIso]);

  return parts;
}

/** Compute countdown from a given "now" timestamp (e.g. from ClockContext). Single interval for whole list. */
export function computeCountdownFromTick(
  startTimeIso: string,
  nowMs: number,
  timeZone: string = DEFAULT_TZ
): CountdownParts {
  const target = parseMatchStart(startTimeIso, timeZone);
  const now = getNowInTz(timeZone, nowMs);
  return computeCountdown(target, now);
}
