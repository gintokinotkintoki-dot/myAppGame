import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MissionCompletionSummary } from '../../types/mission';
import { colors } from '../../theme/colors';

interface MissionCompleteModalProps {
  summary: MissionCompletionSummary | null;
  onClose: () => void;
  onOpenSkillTree: () => void;
}

export const MissionCompleteModal: React.FC<MissionCompleteModalProps> = ({
  summary,
  onClose,
  onOpenSkillTree,
}) => {
  if (!summary) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.tag}>MISSION COMPLETE</Text>
          <Text style={styles.title}>{summary.missionTitle}</Text>
          <Text style={styles.repsLine}>
            {summary.totalRepsInRun} total reps across {summary.completedSetsCount} set(s)
          </Text>

          <View style={styles.rewardsBox}>
            <View style={styles.rewardRow}>
              <Text style={styles.rewardLabel}>Coins Earned (1 / set)</Text>
              <Text style={styles.coinValue}>+{summary.coinsEarned} 🪙</Text>
            </View>

            <View style={styles.rewardRow}>
              <Text style={styles.rewardLabel}>Medal Allocated</Text>
              <Text style={[styles.medalValue, { color: summary.medalAwarded.color }]}>
                🏅 {summary.medalAwarded.name} (+{summary.medalValueAdded} pts)
              </Text>
            </View>

            {summary.unlockedNextSkillNodeId && (
              <View style={styles.unlockBanner}>
                <Text style={styles.unlockText}>
                  ★ Next Skill Tree Node Unlocked: {summary.unlockedNextSkillNodeId}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.treeBtn} onPress={onOpenSkillTree}>
              <Text style={styles.treeBtnText}>VIEW SKILL TREE</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
              <Text style={styles.doneBtnText}>CONTINUE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: colors.bgElevated,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.accentPink,
    padding: 22,
  },
  tag: {
    color: colors.accentGreen,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  repsLine: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  rewardsBox: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 14,
    marginTop: 16,
    gap: 10,
  },
  rewardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardLabel: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  coinValue: {
    color: colors.accentGold,
    fontSize: 15,
    fontWeight: '800',
  },
  medalValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  unlockBanner: {
    backgroundColor: '#1E2D16',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accentGreen,
    padding: 8,
    marginTop: 4,
  },
  unlockText: {
    color: colors.accentGreen,
    fontSize: 12,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  treeBtn: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: 14,
    alignItems: 'center',
  },
  treeBtnText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 12,
  },
  doneBtn: {
    flex: 1,
    backgroundColor: colors.accentPurple,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.accentPink,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneBtnText: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 13,
  },
});