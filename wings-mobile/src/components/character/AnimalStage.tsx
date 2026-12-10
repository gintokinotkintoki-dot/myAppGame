import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CharacterConfig } from '../../types/user';
import { ANIMAL_OPTIONS } from '../../data/animals';
import { colors } from '../../theme/colors';
import { CharacterRig } from './CharacterRig';

interface AnimalStageProps {
  displayName: string;
  character: CharacterConfig;
  loggedRestToday: boolean;
  onLogRestDay: () => void;
}

const PEP_TALKS = [
  'Every set earns a coin and pushes the skill tree higher!',
  'Keep your form clean—your body morphs as skills unlock.',
  'Check the right checklist and start a mission whenever you are ready!',
];

export const AnimalStage: React.FC<AnimalStageProps> = ({
  displayName,
  character,
  loggedRestToday,
  onLogRestDay,
}) => {
  const animalMeta = useMemo(
    () =>
      ANIMAL_OPTIONS.find((a) => a.species === character.species) ??
      ANIMAL_OPTIONS[0],
    [character.species]
  );

  const [bubbleText, setBubbleText] = useState<string>(animalMeta.idlePhrase);
  const [pulseKey, setPulseKey] = useState<number>(0);
  const [talkIndex, setTalkIndex] = useState<number>(0);

  const speakLine = (line: string) => {
    setBubbleText(line);
    setPulseKey((k) => k + 1);

    try {
      // Optional expo-speech support if installed in the project
      const SpeechModule = require('expo-speech');
      if (SpeechModule?.speak) {
        SpeechModule.stop();
        SpeechModule.speak(line);
      }
    } catch {
      // Speech module not installed; visual bubble + bounce still works
    }
  };

  const handleCharacterTap = () => {
    speakLine(animalMeta.tapPhrase);
  };

  const handlePepTalk = () => {
    const nextLine = PEP_TALKS[talkIndex % PEP_TALKS.length];
    setTalkIndex((i) => i + 1);
    speakLine(nextLine);
  };

  const morphPercent = Math.round(character.morphProgress * 100);

  return (
    <View style={styles.stageCard}>
      <Text style={styles.greeting} numberOfLines={1}>
        {displayName}
      </Text>

      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>“{bubbleText}”</Text>
      </View>

      <CharacterRig
        character={character}
        moodPulseKey={pulseKey}
        onTap={handleCharacterTap}
      />

      {/* Tree-driven morph progress toward next character stage */}
      <View style={styles.morphBox}>
        <View style={styles.morphHeader}>
          <Text style={styles.morphLabel}>TREE MORPH</Text>
          <Text style={styles.morphPct}>
            Stage {character.morphStage}/5 ({morphPercent}%)
          </Text>
        </View>
        <View style={styles.morphTrack}>
          <View style={[styles.morphFill, { width: `${morphPercent}%` }]} />
        </View>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.talkBtn} onPress={handlePepTalk}>
          <Text style={styles.talkBtnText}>💬 TALK</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.restBtn, loggedRestToday && styles.restDoneBtn]}
          onPress={onLogRestDay}
          disabled={loggedRestToday}
        >
          <Text style={styles.restBtnText}>
            {loggedRestToday ? 'REST ✓' : 'REST DAY'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  stageCard: {
    width: '48%',
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  bubble: {
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.accentPink,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginTop: 4,
    width: '100%',
  },
  bubbleText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  morphBox: {
    width: '100%',
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 8,
    marginBottom: 8,
  },
  morphHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  morphLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '800',
  },
  morphPct: {
    color: colors.accentGreen,
    fontSize: 9,
    fontWeight: '800',
  },
  morphTrack: {
    height: 5,
    backgroundColor: colors.bgPrimary,
    borderRadius: 999,
    overflow: 'hidden',
  },
  morphFill: {
    height: '100%',
    backgroundColor: colors.accentGreen,
    borderRadius: 999,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 6,
    width: '100%',
  },
  talkBtn: {
    flex: 1,
    backgroundColor: colors.accentPurple,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.accentPink,
    paddingVertical: 8,
    alignItems: 'center',
  },
  talkBtnText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '800',
  },
  restBtn: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: 8,
    alignItems: 'center',
  },
  restDoneBtn: {
    borderColor: colors.accentGreen,
  },
  restBtnText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
});