import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { useMissionStore } from '../../src/store/useMissionStore';
import { useUserStore } from '../../src/store/useUserStore';
import { CharacterRig } from '../../src/components/character/CharacterRig';
import { getMedalForReps } from '../../src/utils/rewardCalculator';

export default function MissionRunnerScreen() {
  const router = useRouter();
  const { missionId } = useLocalSearchParams<{ missionId: string }>();

  const mission = useMissionStore((s) =>
    s.missions.find((m) => m.id === missionId)
  );
  const completeMissionRun = useMissionStore((s) => s.completeMissionRun);
  const profile = useUserStore((s) => s.profile);

  const [currentSetReps, setCurrentSetReps] = useState<number>(0);
  const [completedSetsInRun, setCompletedSetsInRun] = useState<number>(0);
  const [repPhase, setRepPhase] = useState<number>(0); // -1..1 for character movement
  const [mlCameraActive, setMlCameraActive] = useState<boolean>(false);

  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalRepsInRun = useMemo(() => {
    if (!mission) return currentSetReps;
    return completedSetsInRun * mission.targetRepsPerSet + currentSetReps;
  }, [mission, completedSetsInRun, currentSetReps]);

  const previewMedal = useMemo(
    () => getMedalForReps(Math.max(10, totalRepsInRun)),
    [totalRepsInRun]
  );

  if (!mission || !profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Mission not found</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>GO BACK</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /**
   * Animates character movement for one rep (-1 down -> +1 up -> 0 neutral)
   * and increments rep count. Called by manual button OR front-camera ML counter.
   */
  const handleDetectedRep = (count = 1) => {
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    setRepPhase(1);
    animTimerRef.current = setTimeout(() => {
      setRepPhase(0);
    }, 260);

    setCurrentSetReps((prev) => {
      const next = prev + count;
      if (next >= mission.targetRepsPerSet) {
        setCompletedSetsInRun((s) => s + 1);
        return 0;
      }
      return next;
    });
  };

  const handleFinishSetManually = () => {
    if (currentSetReps === 0) return;
    setCompletedSetsInRun((s) => s + 1);
    setCurrentSetReps(0);
  };

  const handleCompleteMission = () => {
    const setsToCredit =
      completedSetsInRun > 0 ? completedSetsInRun : currentSetReps > 0 ? 1 : 0;
    const repsPerSetToCredit =
      completedSetsInRun > 0
        ? mission.targetRepsPerSet
        : Math.max(1, currentSetReps);

    if (setsToCredit <= 0) {
      router.back();
      return;
    }

    completeMissionRun({
      missionId: mission.id,
      completedSetsInRun: setsToCredit,
      repsPerCompletedSet: repsPerSetToCredit,
    });

    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backPill}>
          <Text style={styles.backPillText}>← EXIT</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMlCameraActive((v) => !v)}
          style={[styles.camToggle, mlCameraActive && styles.camToggleActive]}
        >
          <Text style={styles.camToggleText}>
            {mlCameraActive ? '📷 FRONT CAM ML: ON' : '📷 FRONT CAM ML: STANDBY'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.missionTitle}>{mission.title}</Text>
      <Text style={styles.subInfo}>
        Target: {mission.targetRepsPerSet} reps / set • 1 completed set = 1 coin 🪙
      </Text>

      {/* Camera / Character Sync Stage */}
      <View style={styles.stageBox}>
        <View style={styles.camPlaceholder}>
          <Text style={styles.camTag}>
            {mlCameraActive
              ? 'Pose Landmark Stream Ready (Milestone 3)'
              : 'Front Camera Pose Detector Ready'}
          </Text>
          <Text style={styles.camHint}>
            Character mirrors rep motion live as reps are detected
          </Text>
        </View>

        <CharacterRig
          character={profile.character}
          repPhase={repPhase}
          compact
        />
      </View>

      {/* Live Counters */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>CURRENT SET</Text>
          <Text style={styles.statValue}>
            {currentSetReps} / {mission.targetRepsPerSet}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>SETS DONE (+COINS)</Text>
          <Text style={[styles.statValue, { color: colors.accentGold }]}>
            {completedSetsInRun} (🪙 +{completedSetsInRun})
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>MEDAL TIER</Text>
          <Text style={[styles.statValue, { color: previewMedal.color }]}>
            {previewMedal.name}
          </Text>
        </View>
      </View>

      {/* Rep Controls (Manual/Test now + ML hook) */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.repBtn}
          onPress={() => handleDetectedRep(1)}
        >
          <Text style={styles.repBtnText}>+1 REP (SYNC CHARACTER)</Text>
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={handleFinishSetManually}
          >
            <Text style={styles.secondaryBtnText}>BANK CURRENT SET</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.completeBtn}
            onPress={handleCompleteMission}
          >
            <Text style={styles.completeBtnText}>FINISH & CLAIM</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    padding: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  backPill: {
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backPillText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 12,
  },
  camToggle: {
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  camToggleActive: {
    borderColor: colors.accentGreen,
    backgroundColor: '#192919',
  },
  camToggleText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 11,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  missionTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  subInfo: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  stageBox: {
    flex: 1,
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 12,
    marginTop: 14,
    justifyContent: 'space-between',
  },
  camPlaceholder: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accentPurple,
    padding: 12,
    alignItems: 'center',
  },
  camTag: {
    color: colors.accentPink,
    fontWeight: '800',
    fontSize: 12,
  },
  camHint: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 10,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '800',
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
  controls: {
    gap: 10,
    marginTop: 14,
  },
  repBtn: {
    backgroundColor: colors.accentPurple,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.accentPink,
    paddingVertical: 15,
    alignItems: 'center',
  },
  repBtnText: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.6,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 12,
  },
  completeBtn: {
    flex: 1,
    backgroundColor: colors.accentGreen,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  completeBtnText: {
    color: '#111113',
    fontWeight: '800',
    fontSize: 12,
  },
  backBtn: {
    backgroundColor: colors.accentPurple,
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  backBtnText: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
});