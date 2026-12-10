import { StreakState } from '../types/user';

/**
 * Converts a Date into WINGS's "logical day" key (YYYY-MM-DD),
 * rolling over at 4:00 AM daily.
 */
export function getWingsDayKey(date: Date = new Date()): string {
  const adjusted = new Date(date.getTime() - 4 * 60 * 60 * 1000);
  const year = adjusted.getFullYear();
  const month = String(adjusted.getMonth() + 1).padStart(2, '0');
  const day = String(adjusted.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDayKeyToUtcMs(dayKey: string): number {
  const [y, m, d] = dayKey.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function dayDiff(prevKey: string, currentKey: string): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((parseDayKeyToUtcMs(currentKey) - parseDayKeyToUtcMs(prevKey)) / msPerDay);
}

/**
 * Normalizes daily flags if a new 4:00 AM day has started, and resets
 * currentStreak if more than 1 logical day was missed.
 */
export function refreshStreakForCurrentTime(
  streak: StreakState,
  now: Date = new Date()
): StreakState {
  const todayKey = getWingsDayKey(now);

  if (!streak.lastLogDayKey) {
    return {
      ...streak,
      loggedWorkoutToday: false,
      loggedRestToday: false,
    };
  }

  if (streak.lastLogDayKey === todayKey) {
    return streak;
  }

  const gap = dayDiff(streak.lastLogDayKey, todayKey);
  const nextCurrentStreak = gap === 1 ? streak.currentStreak : 0;

  return {
    ...streak,
    currentStreak: nextCurrentStreak,
    loggedWorkoutToday: false,
    loggedRestToday: false,
  };
}

export function recordDailyActivity(
  streak: StreakState,
  type: 'workout' | 'rest',
  now: Date = new Date()
): StreakState {
  const refreshed = refreshStreakForCurrentTime(streak, now);
  const todayKey = getWingsDayKey(now);

  const alreadyLoggedToday = refreshed.lastLogDayKey === todayKey &&
    (refreshed.loggedWorkoutToday || refreshed.loggedRestToday);

  const nextStreak = alreadyLoggedToday
    ? refreshed.currentStreak
    : refreshed.currentStreak + 1;

  const nextLongest = Math.max(refreshed.longestStreak, nextStreak);
  const totalWorkoutsLogged =
    refreshed.totalWorkoutsLogged + (type === 'workout' ? 1 : 0);
  const totalRestDaysLogged =
    refreshed.totalRestDaysLogged + (type === 'rest' ? 1 : 0);

  const totalActiveDays = totalWorkoutsLogged + totalRestDaysLogged;
  const consistencyPercent =
    totalActiveDays > 0
      ? Math.round((totalWorkoutsLogged / totalActiveDays) * 100)
      : 100;

  return {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    totalWorkoutsLogged,
    totalRestDaysLogged,
    consistencyPercent,
    lastLogDayKey: todayKey,
    loggedWorkoutToday: type === 'workout' ? true : refreshed.loggedWorkoutToday,
    loggedRestToday: type === 'rest' ? true : refreshed.loggedRestToday,
  };
}