import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { CharacterConfig } from '../../types/user';
import { ANIMAL_OPTIONS, BODY_SHAPE_OPTIONS } from '../../data/animals';
import { colors } from '../../theme/colors';

interface CharacterRigProps {
  character: CharacterConfig;
  /** Live rep phase (-1..1) when mirroring a mission rep */
  repPhase?: number;
  onTap?: () => void;
  compact?: boolean;
}

const SPECIES_EMOJI: Record<CharacterConfig['species'], string> = {
  cat: '🐱',
  bear: '🐻',
  wolf: '🐺',
  fox: '🦊',
  panda: '🐼',
};

export const CharacterRig: React.FC<CharacterRigProps> = ({
  character,
  repPhase = 0,
  onTap,
  compact = false,
}) => {
  const bounceAnim = useRef(new Animated.Value(0)).current;

  const animalMeta =
    ANIMAL_OPTIONS.find((a) => a.species === character.species) ?? ANIMAL_OPTIONS[0];
  const shapeMeta =
    BODY_SHAPE_OPTIONS.find((b) => b.id === character.bodyMetrics.bodyShape) ??
    BODY_SHAPE_OPTIONS[1];

  // Gradual physique evolution as skill tree morphStage (1..5) & morphProgress (0..1) grow
  const effectiveGrowth =
    (character.morphStage - 1 + character.morphProgress) / 4; // 0.0 -> 1.0
  const shoulderBroadening = 1 + effectiveGrowth * 0.34; // broadens torso/shoulders as tree grows
  const muscleToneScale = 1 + effectiveGrowth * 0.18;

  const scaleX = shapeMeta.widthScale * shoulderBroadening;
  const scaleY = shapeMeta.heightScale * muscleToneScale;

  // Live rep movement offset when repPhase changes during camera missions
  const repTranslateY = repPhase * (compact ? 10 : 18);

  const triggerTapReaction = () => {
    Animated.sequence([
      Animated.timing(bounceAnim, {
        toValue: -12,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 0,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
    onTap?.();
  };

  useEffect(() => {
    // Smoothly reset tap bounce if unmounted/changed
    return () => bounceAnim.setValue(0);
  }, [bounceAnim]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={triggerTapReaction}
      style={[styles.wrapper, compact && styles.compactWrapper]}
    >
      <Animated.View
        style={[
          styles.rigContainer,
          {
            transform: [
              { translateY: Animated.add(bounceAnim, new Animated.Value(repTranslateY)) },
              { scaleX },
              { scaleY },
            ],
          },
        ]}
      >
        {/* Head */}
        <View style={styles.headCircle}>
          <Text style={[styles.emoji, compact && styles.compactEmoji]}>
            {SPECIES_EMOJI[character.species]}
          </Text>
        </View>

        {/* Torso / Physique block that broadens & tones as the upward skill tree grows */}
        <View
          style={[
            styles.torso,
            compact && styles.compactTorso,
            character.morphStage >= 3 && styles.torsoDefined,
          ]}
        >
          <Text style={styles.stageLabel}>LVL {character.morphStage}</Text>
        </View>
      </Animated.View>

      {!compact && (
        <View style={styles.metaPill}>
          <Text style={styles.nickname}>{character.nickname}</Text>
          <Text style={styles.statsLine}>
            {animalMeta.label} • {shapeMeta.label} • {character.bodyMetrics.weightKg}kg /{' '}
            {character.bodyMetrics.heightCm}cm
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  compactWrapper: {
    paddingVertical: 4,
  },
  rigContainer: {
    alignItems: 'center',
  },
  headCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.bgCard,
    borderWidth: 2,
    borderColor: colors.accentPink,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  emoji: {
    fontSize: 44,
  },
  compactEmoji: {
    fontSize: 30,
  },
  torso: {
    marginTop: -10,
    width: 74,
    height: 86,
    borderRadius: 24,
    backgroundColor: colors.accentPurple,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactTorso: {
    width: 54,
    height: 58,
    borderRadius: 16,
  },
  torsoDefined: {
    borderColor: colors.accentGreen,
  },
  stageLabel: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.6,
  },
  metaPill: {
    marginTop: 12,
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  nickname: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  statsLine: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
});