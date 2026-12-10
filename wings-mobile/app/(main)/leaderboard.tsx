import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/store/useUserStore';
import { LEADERBOARD_MOCK_PLAYERS } from '../../src/data/leaderboardMock';
import { calculateCollectiveBadgeValue } from '../../src/utils/rewardCalculator';
import { progressService } from '../../src/services/progressService';
import { LeaderboardPlayer } from '../../src/types/leaderboard';

type SortMode = 'combined' | 'coins' | 'badges';

export default function LeaderboardScreen() {
  const profile = useUserStore((s) => s.profile);
  const [sortMode, setSortMode] = useState<SortMode>('combined');
  const [remoteEntries, setRemoteEntries] = useState<LeaderboardPlayer[] | null>(
    null
  );

  useEffect(() => {
    let active = true;
    progressService
      .fetchLeaderboard(sortMode)
      .then((rows) => {
        if (active) setRemoteEntries(rows);
      })
      .catch(() => {
        if (active) setRemoteEntries(null);
      });
    return () => {
      active = false;
    };
  }, [sortMode, profile?.coins, profile?.earnedMedals]);

  const entries = useMemo<LeaderboardPlayer[]>(() => {
    const collectiveBadgeValue = profile
      ? calculateCollectiveBadgeValue(profile.earnedMedals)
      : 0;
    const coins = profile?.coins ?? 0;

    const currentUserEntry: LeaderboardPlayer = {
      rank: 0,
      userId: profile?.id ?? 'current_user',
      displayName: profile?.displayName ?? 'You',
      species: profile?.character.species ?? 'cat',
      isCurrentUser: true,
      coins,
      badgeCount: profile?.earnedMedals.length ?? 0,
      collectiveBadgeValue,
      totalScore: coins + collectiveBadgeValue,
    };

    const baseList =
      remoteEntries && remoteEntries.length > 0
        ? remoteEntries.map((r) => ({
            ...r,
            isCurrentUser: r.userId === profile?.id,
          }))
        : [...LEADERBOARD_MOCK_PLAYERS, currentUserEntry];

    const hasCurrentUser = baseList.some((item) => item.isCurrentUser);
    const merged = hasCurrentUser ? baseList : [...baseList, currentUserEntry];

    merged.sort((a, b) => {
      if (sortMode === 'coins') return b.coins - a.coins;
      if (sortMode === 'badges') {
        return b.collectiveBadgeValue - a.collectiveBadgeValue;
      }
      return b.totalScore - a.totalScore;
    });

    return merged.map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));
  }, [profile, remoteEntries, sortMode]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LEADERBOARDS</Text>
      <Text style={styles.subtitle}>
        Ranked by coins collected and collective badge values
      </Text>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterBtn, sortMode === 'combined' && styles.filterActive]}
          onPress={() => setSortMode('combined')}
        >
          <Text style={styles.filterText}>COMBINED</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, sortMode === 'coins' && styles.filterActive]}
          onPress={() => setSortMode('coins')}
        >
          <Text style={styles.filterText}>COINS 🪙</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, sortMode === 'badges' && styles.filterActive]}
          onPress={() => setSortMode('badges')}
        >
          <Text style={styles.filterText}>BADGE VALUE 🏅</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.userId}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View
            style={[
              styles.rowCard,
              item.isCurrentUser && styles.currentUserCard,
            ]}
          >
            <Text style={styles.rankText}>#{item.rank}</Text>

            <View style={{ flex: 1 }}>
              <Text style={styles.nameText}>
                {item.displayName} {item.isCurrentUser ? '(YOU)' : ''}
              </Text>
              <Text style={styles.subMeta}>
                Animal: {item.species.toUpperCase()} • Badges: {item.badgeCount}
              </Text>
            </View>

            <View style={styles.metricsCol}>
              <Text style={styles.coinStat}>🪙 {item.coins}</Text>
              <Text style={styles.badgeStat}>
                🏅 {item.collectiveBadgeValue} pts
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    padding: 14,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  filterBtn: {
    flex: 1,
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: 8,
    alignItems: 'center',
  },
  filterActive: {
    backgroundColor: colors.accentPurple,
    borderColor: colors.accentPink,
  },
  filterText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '800',
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 12,
    gap: 12,
  },
  currentUserCard: {
    borderColor: colors.accentGreen,
    backgroundColor: '#182419',
  },
  rankText: {
    color: colors.accentGold,
    fontSize: 16,
    fontWeight: '900',
    width: 34,
  },
  nameText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  subMeta: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  metricsCol: {
    alignItems: 'flex-end',
  },
  coinStat: {
    color: colors.accentGold,
    fontSize: 13,
    fontWeight: '800',
  },
  badgeStat: {
    color: colors.accentPink,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
});