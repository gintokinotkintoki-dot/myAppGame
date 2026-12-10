import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { ANIMAL_OPTIONS, BODY_SHAPE_OPTIONS } from '../../src/data/animals';
import { AnimalSpecies, BodyShapeId } from '../../src/types/user';
import { useUserStore } from '../../src/store/useUserStore';
import { CharacterRig } from '../../src/components/character/CharacterRig';

export default function OnboardingScreen() {
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);

  const [species, setSpecies] = useState<AnimalSpecies>(
    profile?.character.species ?? 'cat'
  );
  const [nickname, setNickname] = useState(
    profile?.character.nickname ?? 'Tom'
  );
  const [weightText, setWeightText] = useState(
    String(profile?.character.bodyMetrics.weightKg ?? 65)
  );
  const [heightText, setHeightText] = useState(
    String(profile?.character.bodyMetrics.heightCm ?? 172)
  );
  const [bodyShape, setBodyShape] = useState<BodyShapeId>(
    profile?.character.bodyMetrics.bodyShape ?? 'average'
  );

  const parsedWeight = Math.max(25, Math.min(250, Number(weightText) || 65));
  const parsedHeight = Math.max(100, Math.min(240, Number(heightText) || 172));

  const previewCharacter = {
    species,
    nickname,
    bodyMetrics: {
      weightKg: parsedWeight,
      heightCm: parsedHeight,
      bodyShape,
    },
    morphStage: 1 as const,
    morphProgress: 0,
  };

  const handleFinish = () => {
    completeOnboarding({
      species,
      nickname,
      bodyMetrics: {
        weightKg: parsedWeight,
        heightCm: parsedHeight,
        bodyShape,
      },
    });
    router.replace('/(main)');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.stepTag}>STEP 1 OF 1 • CHARACTER & BODY SETUP</Text>
      <Text style={styles.title}>BUILD YOUR COMPANION</Text>
      <Text style={styles.subtitle}>
        Choose your animal and starting build. As you complete missions and climb the skill tree, your character will gradually evolve.
      </Text>

      {/* Live Preview */}
      <View style={styles.previewBox}>
        <CharacterRig character={previewCharacter} />
      </View>

      {/* Animal Selector */}
      <Text style={styles.sectionLabel}>1. Choose Your Animal</Text>
      <View style={styles.grid}>
        {ANIMAL_OPTIONS.map((item) => {
          const active = item.species === species;
          return (
            <TouchableOpacity
              key={item.species}
              style={[styles.optionChip, active && styles.optionChipActive]}
              onPress={() => setSpecies(item.species)}
            >
              <Text style={styles.optionTitle}>{item.label}</Text>
              <Text style={styles.optionDesc} numberOfLines={2}>
                {item.tagline}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Name + Weight + Height */}
      <Text style={styles.sectionLabel}>2. Name & Body Metrics</Text>
      <TextInput
        style={styles.input}
        placeholder="Character name"
        placeholderTextColor={colors.textMuted}
        value={nickname}
        onChangeText={setNickname}
      />
      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.fieldLabel}>Weight (kg)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={weightText}
            onChangeText={setWeightText}
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.fieldLabel}>Height (cm)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={heightText}
            onChangeText={setHeightText}
          />
        </View>
      </View>

      {/* Body Shape */}
      <Text style={styles.sectionLabel}>3. Starting Body Shape</Text>
      <View style={styles.grid}>
        {BODY_SHAPE_OPTIONS.map((shape) => {
          const active = shape.id === bodyShape;
          return (
            <TouchableOpacity
              key={shape.id}
              style={[styles.optionChip, active && styles.optionChipActive]}
              onPress={() => setBodyShape(shape.id)}
            >
              <Text style={styles.optionTitle}>{shape.label}</Text>
              <Text style={styles.optionDesc}>{shape.description}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={styles.submitBtn} onPress={handleFinish}>
        <Text style={styles.submitBtnText}>START WINGS JOURNEY</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  stepTag: {
    color: colors.accentPink,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  previewBox: {
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    marginTop: 16,
    padding: 12,
  },
  sectionLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionChip: {
    width: '48%',
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 12,
  },
  optionChipActive: {
    borderColor: colors.accentPink,
    backgroundColor: '#291A2B',
  },
  optionTitle: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  optionDesc: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  input: {
    backgroundColor: colors.bgElevated,
    color: colors.textPrimary,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  halfField: {
    flex: 1,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  submitBtn: {
    backgroundColor: colors.accentGreen,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 26,
  },
  submitBtnText: {
    color: '#111113',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.8,
  },
});