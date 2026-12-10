import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/store/useUserStore';
import { useMissionStore } from '../../src/store/useMissionStore';
import { ANIMAL_OPTIONS } from '../../src/data/animals';
import { calculateCollectiveBadgeValue } from '../../src/utils/rewardCalculator';
import { CharacterRig } from '../../src/components/character/CharacterRig';
import { MissionChecklist } from '../../src/components/missions/MissionChecklist';
import { MissionCompleteModal } from '../../src/components/missions/MissionCompleteModal';
import { DailyMission } from '../../src/types/mission';

interface HomeScreenProps {
  onJumpToSkillTree?: () => void;
}

export default function HomeScreen({ onJumpToSkillTree }: HomeScreenProps) {
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const logRestDay = useUserStore((s) => s.logRestDay);
  const missions = useMissionStore((s) => s.missions);
  const lastSummary = useMissionStore((s) => s.lastCompletionSummary);
  const clearSummary = useMissionStore((s) => s.clearCompletionSummary);

  const [speechBubble, setSpeechBubble] = useState<string | null>(null);

  if (!profile) return null;

  const animalMeta =
    ANIMAL_OPTIONS.find((a) => a.species === profile.character.species) ??
    ANIMAL_OPTIONS[0];
  const badgeValueTotal = calculateCollectiveBadgeValue(profile.earnedMedals);

  const handleCharacterTap = () => {
    setSpeechBubble(animalMeta.tapPhrase);
  };

  const handleSelectMission = (mission: DailyMission) => {
    router.push(`/mission/${mission.id}`);
  };

  return (
    <View style={styles.container}>
      {/* Top HUD: Coins, Collective Badge Value, Streak & Account mode */}
      <View style={styles.hudRow}>
        <View style={styles.hudBadge}>
          <Text style={styles.hudGold}>🪙 {profile.coins}</Text>
        </View>
        <View style={styles.hudBadge}>
          <Text style={styles.hudPink}>
            🏅 {profile.earnedMedals.length} ({badgeValueTotal} pts)
          </Text>
        </View>
        <View style={styles.hudBadge}>
          <Text style={styles.hudGreen}>🔥 {profile.streak.currentStreak}d</Text>
        </View>
        <TouchableOpacity
          style={styles.modeTag}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.modeText}>
            {profile.authMode === 'guest' ? 'GUEST' : 'ACCOUNT'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Stage: Left/Center = Talking Animal, Right = Daily Missions Checklist */}
      <View style={styles.stageRow}>
        <View style={styles.characterColumn}>
          <Text style={styles.greeting} numberOfLines={1}>
            {profile.displayName}
          </Text>

          {speechBubble ? (
            <View style={styles.bubble}>
              <Text style={styles.bubbleText}>“{speechBubble}”</Text>
            </View>
          ) : (
            <Text style={styles.hintText}>Tap {profile.character.nickname} to chat</Text>
          )}

          <CharacterRig
            character={profile.character}
            onTap={handleCharacterTap}
          />

          <TouchableOpacity
            style={styles.restBtn}
            onPress={logRestDay}
            disabled={profile.streak.loggedRestToday}
          >
            <Text style={styles.restBtnText}>
              {profile.streak.loggedRestToday ? 'REST LOGGED ✓' : 'LOG REST DAY'}
            </Text>
          </TouchableOpacity>
        </View>

        <MissionChecklist
          missions={missions}
          onSelectMission={handleSelectMission}
        />
      </View>

      {/* Bottom WINGS Website Modules Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.wingsBar}
        contentContainerStyle={styles.wingsBarContent}
      >
        <TouchableOpacity
          style={styles.wingsChip}
          onPress={() => router.push('/wings/tutorials')}
        >
          <Text style={styles.wingsChipText}>TUTORIALS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.wingsChip}
          onPress={() => router.push('/wings/training')}
        >
          <Text style={styles.wingsChipText}>TRAINING</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.wingsChip}
          onPress={() => router.push('/wings/terminology')}
        >
          <Text style={styles.wingsChipText}>TERMINOLOGY</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.wingsChip}
          onPress={() => router.push('/wings/workout-log')}
        >
          <Text style={styles.wingsChipText}>WORKOUT LOG</Text>
        </TouchableOpacity>
      </ScrollView>

      <MissionCompleteModal
        summary={lastSummary}
        onClose={clearSummary}
        onOpenSkillTree={() => {
          clearSummary();
          onJumpToSkillTree?.();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    padding: 12,
    gap: 10,
  },
  hudRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hudBadge: {
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  hudGold: {
    color: colors.accentGold,
    fontWeight: '800',
    fontSize: 12,
  },
  hudPink: {
    color: colors.accentPink,
    fontWeight: '800',
    fontSize: 12,
  },
  hudGreen: {
    color: colors.accentGreen,
    fontWeight: '800',
    fontSize: 12,
  },
  modeTag: {
    marginLeft: 'auto',
    backgroundColor: colors.bgCard,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  modeText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  stageRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  characterColumn: {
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
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 4,
  },
  bubbleText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  hintText: {
    color: colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  restBtn: {
    width: '100%',
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: 8,
    alignItems: 'center',
  },
  restBtnText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  wingsBar: {
    maxHeight: 42,
  },
  wingsBarContent: {
    gap: 8,
    alignItems: 'center',
  },
  wingsChip: {
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  wingsChipText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});