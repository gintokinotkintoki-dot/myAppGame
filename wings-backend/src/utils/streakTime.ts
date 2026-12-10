import { StreakState } from '../types/models';

export function getWingsDayKey(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() - 4 * 60 * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function applyDailyActivity(
  streak: StreakState,
  activity: 'workout' | 'rest',
  now: Date = new Date()
): StreakState {
  const todayKey = getWingsDayKey(now);
  const alreadyLoggedToday =
    streak.lastLogDayKey === todayKey &&
    (streak.loggedWorkoutToday || streak.loggedRestToday);

  const currentStreak = alreadyLoggedToday
    ? streak.currentStreak
    : streak.currentStreak + 1;
  const longestStreak = Math.max(streak.longestStreak, currentStreak);

  const totalWorkoutsLogged =
    streak.totalWorkoutsLogged + (activity === 'workout' ? 1 : 0);
  const totalRestDaysLogged =
    streak.totalRestDaysLogged + (activity === 'rest' ? 1 : 0);
  const totalDays = totalWorkoutsLogged + totalRestDaysLogged;
  const consistencyPercent =
    totalDays > 0 ? Math.round((totalWorkoutsLogged / totalDays) * 100) : 100;

  return {
    currentStreak,
    longestStreak,
    totalWorkoutsLogged,
    totalRestDaysLogged,
    consistencyPercent,
    lastLogDayKey: todayKey,
    loggedWorkoutToday:
      activity === 'workout' ? true : streak.loggedWorkoutToday,
    loggedRestToday: activity === 'rest' ? true : streak.loggedRestToday,
  };
}