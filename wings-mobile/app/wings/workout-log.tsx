import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/store/useUserStore';
import { useMissionStore } from '../../src/store/useMissionStore';

export default function WorkoutLogScreen() {
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const history = useMissionStore((s) => s.completedSetHistory);

  if (!profile) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>← BACK TO HOME</Text>
      </TouchableOpacity>

      <Text style={styles.title}>WORKOUT LOG & STREAK</Text>
      <Text style={styles.subtitle}>
        Log a workout or rest day once per day. Resets at 4:00 AM daily.
      </Text>

      <View style={styles.streakCard}>
        <Text style={styles.streakMain}>STREAK: {profile.streak.currentStreak} 🔥</Text>
        <Text style={styles.statLine}>Longest streak: {profile.streak.longestStreak}</Text>
        <Text style={styles.statLine}>
          Total workouts logged: {profile.streak.totalWorkoutsLogged}
        </Text>
        <Text style={styles.statLine}>
          Total rest days logged: {profile.streak.totalRestDaysLogged}
        </Text>
        <Text style={styles.statLine}>
          Workout consistency: {profile.streak.consistencyPercent}%
        </Text>
        <Text style={styles.lastLog}>
          Last log day: {profile.streak.lastLogDayKey ?? 'None yet'}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Completed Rep Sets ({history.length})</Text>
      {history.length === 0 ? (
        <Text style={styles.emptyText}>
          No completed sets recorded yet. Complete a daily mission to log sets.
        </Text>
      ) : (
        [...history].reverse().map((rec, idx) => (
          <View key={`${rec.completedAt}_${idx}`} style={styles.logRow}>
            <Text style={styles.logTitle}>
              Set #{rec.setNumber} • {rec.completedReps} reps
            </Text>
            <Text style={styles.logTime}>
              {new Date(rec.completedAt).toLocaleTimeString()}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgPrimary },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  backBtn: { alignSelf: 'flex-start', paddingVertical: 6 },
  backText: { color: colors.accentPink, fontWeight: '700', fontSize: 12 },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 12 },
  streakCard: {
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 16,
    gap: 6,
  },
  streakMain: { color: colors.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 4 },
  statLine: { color: colors.textSecondary, fontSize: 13 },
  lastLog: { color: colors.textMuted, fontSize: 12, marginTop: 6 },
  sectionTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '800', marginTop: 6 },
  emptyText: { color: colors.textSecondary, fontSize: 13 },
  logRow: {
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logTitle: { color: colors.textPrimary, fontSize: 13, fontWeight: '700' },
  logTime: { color: colors.textMuted, fontSize: 11 },
});