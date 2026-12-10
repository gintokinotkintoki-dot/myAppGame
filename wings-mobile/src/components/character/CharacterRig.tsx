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
  /** Live rep phase (-1..+1) when mirroring a mission rep */
  repPhase?: number;
  /** External mood pulse trigger (e.g. when tapping or completing a set) */
  moodPulseKey?: number;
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

const STAGE_TITLES: Record<CharacterConfig['morphStage'], string> = {
  1: 'NOVICE BUILD',
  2: 'TONED FRAME',
  3: 'ATHLETIC CORE',
  4: 'CALISTHENICS PRO',
  5: 'WINGS APEX',
};

export const CharacterRig: React.FC<CharacterRigProps> = ({
  character,
  repPhase = 0,
  moodPulseKey = 0,
  onTap,
  compact = false,
}) => {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const squashAnim = useRef(new Animated.Value(1)).current;

  const animalMeta =
    ANIMAL_OPTIONS.find((a) => a.species === character.species) ?? ANIMAL_OPTIONS[0];
  const shapeMeta =
    BODY_SHAPE_OPTIONS.find((b) => b.id === character.bodyMetrics.bodyShape) ??
    BODY_SHAPE_OPTIONS[1];

  // Subtle weight/height influence around baseline (65kg / 172cm)
  const weightDelta = Math.max(-0.08, Math.min(0.12, (character.bodyMetrics.weightKg - 65) / 250));
  const heightDelta = Math.max(-0.06, Math.min(0.08, (character.bodyMetrics.heightCm - 172) / 300));

  // Gradual physique evolution as skill tree morphStage (1..5) & morphProgress (0..1) grow
  const effectiveGrowth = Math.max(
    0,
    Math.min(1, (character.morphStage - 1 + character.morphProgress) / 4)
  );
  const shoulderBroadening = 1 + effectiveGrowth * 0.36 + weightDelta;
  const verticalTone = 1 + effectiveGrowth * 0.16 + heightDelta;

  const scaleX = shapeMeta.widthScale * shoulderBroadening;
  const scaleY = shapeMeta.heightScale * verticalTone;

  // Live rep movement offset when repPhase changes during camera missions
  const repTranslateY = repPhase * (compact ? 12 : 20);

  const playBounce = () => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -14,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          friction: 4,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(squashAnim, {
          toValue: 1.12,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(squashAnim, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  useEffect(() => {
    if (moodPulseKey > 0) {
      playBounce();
    }
  }, [moodPulseKey]);

  const handlePress = () => {
    playBounce();
    onTap?.();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={handlePress}
      style={[styles.wrapper, compact && styles.compactWrapper]}
    >
      <Animated.View
        style={[
          styles.rigContainer,
          {
            transform: [
              { translateY: Animated.add(bounceAnim, new Animated.Value(repTranslateY)) },
              { scaleX: Animated.multiply(squashAnim, scaleX) },
              { scaleY },
            ],
          },
        ]}
      >
        {/* Head */}
        <View
          style={[
            styles.headCircle,
            character.morphStage >= 4 && styles.headApexBorder,
          ]}
        >
          <Text style={[styles.emoji, compact && styles.compactEmoji]}>
            {SPECIES_EMOJI[character.species]}
          </Text>
        </View>

        {/* Torso / Physique block that broadens & tones as the upward skill tree grows */}
        <View
          style={[
            styles.torso,
            compact && styles.compactTorso,
            character.morphStage >= 2 && styles.torsoStage2,
            character.morphStage >= 4 && styles.torsoStage4,
          ]}
        >
          <Text style={styles.stageLabel}>
            LVL {character.morphStage} • {Math.round(character.morphProgress * 100)}%
          </Text>
        </View>
      </Animated.View>

      {!compact && (
        <View style={styles.metaPill}>
          <Text style={styles.nickname}>{character.nickname}</Text>
          <Text style={styles.rankTag}>{STAGE_TITLES[character.morphStage]}</Text>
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
    paddingVertical: 10,
  },
  compactWrapper: {
    paddingVertical: 4,
  },
  rigContainer: {
    alignItems: 'center',
  },
  headCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: colors.bgCard,
    borderWidth: 2,
    borderColor: colors.accentPink,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  headApexBorder: {
    borderColor: colors.accentGold,
  },
  emoji: {
    fontSize: 42,
  },
  compactEmoji: {
    fontSize: 28,
  },
  torso: {
    marginTop: -10,
    width: 74,
    height: 84,
    borderRadius: 24,
    backgroundColor: colors.accentPurple,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  compactTorso: {
    width: 54,
    height: 56,
    borderRadius: 16,
  },
  torsoStage2: {
    borderColor: colors.accentPink,
  },
  torsoStage4: {
    borderColor: colors.accentGreen,
  },
  stageLabel: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  metaPill: {
    marginTop: 10,
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  nickname: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 14,
  },
  rankTag: {
    color: colors.accentGreen,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  statsLine: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
});