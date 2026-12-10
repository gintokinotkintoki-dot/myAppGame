import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors } from '../../theme/colors';
import { ExerciseType } from '../../types/mission';
import { PoseKeypoints } from '../../ml/poseDetector';
import { PushupRepCounter } from '../../ml/repCounters/pushupCounter';
import { SquatRepCounter } from '../../ml/repCounters/squatCounter';

interface PoseCameraViewProps {
  exerciseType: ExerciseType;
  active: boolean;
  onRepCounted: () => void;
  onPhaseChange: (phase: number) => void;
}

export const PoseCameraView: React.FC<PoseCameraViewProps> = ({
  exerciseType,
  active,
  onRepCounted,
  onPhaseChange,
}) => {
  const [permission, requestPermission] = useCameraPermissions();

  const pushupCounterRef = useRef(new PushupRepCounter());
  const squatCounterRef = useRef(new SquatRepCounter());

  useEffect(() => {
    pushupCounterRef.current.reset();
    squatCounterRef.current.reset();
  }, [exerciseType, active]);

  /**
   * Call this from your on-device pose landmark callback (e.g., MediaPipe/MoveNet)
   * on each detected frame.
   */
  const ingestPoseKeypoints = (keypoints: PoseKeypoints) => {
    if (!active) return;

    const result =
      exerciseType === 'squats'
        ? squatCounterRef.current.update(keypoints)
        : pushupCounterRef.current.update(keypoints);

    onPhaseChange(result.repPhase);
    if (result.repIncremented) {
      onRepCounted();
    }
  };

  // Expose helper on global/ref if needed during native frame-processor integration
  useEffect(() => {
    (globalThis as unknown as { __WINGS_INGEST_POSE__?: typeof ingestPoseKeypoints })
      .__WINGS_INGEST_POSE__ = ingestPoseKeypoints;
    return () => {
      delete (globalThis as unknown as { __WINGS_INGEST_POSE__?: typeof ingestPoseKeypoints })
        .__WINGS_INGEST_POSE__;
    };
  });

  if (!permission) {
    return (
      <View style={styles.fallbackBox}>
        <Text style={styles.infoText}>Checking front camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.fallbackBox}>
        <Text style={styles.infoTitle}>Front Camera Access Needed</Text>
        <Text style={styles.infoText}>
          Enable the front camera to detect exercise reps and sync your character.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>ALLOW FRONT CAMERA</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!active) {
    return (
      <View style={styles.fallbackBox}>
        <Text style={styles.infoTitle}>Front Camera Standby</Text>
        <Text style={styles.infoText}>
          Toggle Front Cam ML ON to start live camera tracking, or use +1 REP below to test.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.cameraWrapper}>
      <CameraView
        style={styles.camera}
        facing="front"
      />
      <View style={styles.hudOverlay}>
        <Text style={styles.hudBadge}>FRONT CAM • {exerciseType.toUpperCase()}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cameraWrapper: {
    height: 210,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.accentPink,
    backgroundColor: colors.bgCard,
  },
  camera: {
    flex: 1,
  },
  hudOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(17, 17, 19, 0.75)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  hudBadge: {
    color: colors.accentGreen,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  fallbackBox: {
    height: 150,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accentPurple,
    backgroundColor: colors.bgCard,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  infoTitle: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  infoText: {
    color: colors.textSecondary,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  permBtn: {
    backgroundColor: colors.accentPurple,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accentPink,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 4,
  },
  permBtnText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '800',
  },
});