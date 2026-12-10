import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DailyMission } from '../../types/mission';
import { colors } from '../../theme/colors';

interface MissionChecklistProps {
  missions: DailyMission[];
  onSelectMission: (mission: DailyMission) => void;
}

export const MissionChecklist: React.FC<MissionChecklistProps> = ({
  missions,
  onSelectMission,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>DAILY MISSIONS</Text>
        <Text style={styles.ruleHint}>1 set = 1 coin</Text>
      </View>

      {missions.map((mission) => {
        const setProgress = Math.min(
          1,
          mission.completedSets / Math.max(1, mission.targetSets)
        );

        return (
          <TouchableOpacity
            key={mission.id}
            activeOpacity={0.85}
            onPress={() => onSelectMission(mission)}
            style={[
              styles.card,
              mission.isCompleted && styles.cardCompleted,
            ]}
          >
            <View style={styles.topLine}>
              <Text style={styles.missionName} numberOfLines={1}>
                {mission.title}
              </Text>
              <Text style={styles.tick}>
                {mission.isCompleted ? '✓' : '▶'}
              </Text>
            </View>

            <Text style={styles.targetText}>
              {mission.targetRepsPerSet} reps × {mission.targetSets} sets
            </Text>

            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { width: `${Math.round(setProgress * 100)}%` },
                ]}
              />
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.statText}>
                Sets: {mission.completedSets}/{mission.targetSets}
              </Text>
              <Text style={styles.statText}>
                Reps: {mission.totalRepsLoggedToday}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 10,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  ruleHint: {
    color: colors.accentGold,
    fontSize: 10,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 9,
  },
  cardCompleted: {
    borderColor: colors.accentGreen,
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  missionName: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  tick: {
    color: colors.accentGreen,
    fontSize: 12,
    fontWeight: '800',
  },
  targetText: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  barTrack: {
    height: 5,
    backgroundColor: colors.bgPrimary,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 6,
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.accentPink,
    borderRadius: 999,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  statText: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
});