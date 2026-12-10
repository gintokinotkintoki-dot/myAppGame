import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { colors } from '../../src/theme/colors';
import HomeScreen from './index';
import SkillTreeScreen from './skill-tree';
import LeaderboardScreen from './leaderboard';

type SwipePageKey = 'leaderboard' | 'home' | 'skill-tree';

interface SwipePageItem {
  key: SwipePageKey;
  label: string;
  index: number;
}

const PAGES: SwipePageItem[] = [
  { key: 'leaderboard', label: '← LEADERBOARD', index: 0 },
  { key: 'home', label: 'HOME', index: 1 },
  { key: 'skill-tree', label: 'SKILL TREE →', index: 2 },
];

export default function MainSwipeLayout() {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<SwipePageItem>>(null);
  const [activeIndex, setActiveIndex] = useState<number>(1); // Start at Center (Home)

  const goToPage = (index: number) => {
    setActiveIndex(index);
    listRef.current?.scrollToIndex({ index, animated: true });
  };

  return (
    <View style={styles.container}>
      {/* Top swipe indicator bar */}
      <View style={styles.swipeStrip}>
        {PAGES.map((p) => {
          const isActive = p.index === activeIndex;
          return (
            <TouchableOpacity
              key={p.key}
              onPress={() => goToPage(p.index)}
              style={[styles.pill, isActive && styles.pillActive]}
            >
              <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        ref={listRef}
        data={PAGES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={1}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        onMomentumScrollEnd={(e) => {
          const nextIdx = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIndex(nextIdx);
        }}
        renderItem={({ item }) => (
          <View style={{ width, flex: 1 }}>
            {item.key === 'leaderboard' && <LeaderboardScreen />}
            {item.key === 'home' && <HomeScreen onJumpToSkillTree={() => goToPage(2)} />}
            {item.key === 'skill-tree' && <SkillTreeScreen />}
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
  },
  swipeStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.bgElevated,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    gap: 8,
  },
  pill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.bgCard,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  pillActive: {
    backgroundColor: colors.accentPurple,
    borderColor: colors.accentPink,
  },
  pillText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  pillTextActive: {
    color: colors.textPrimary,
    fontWeight: '800',
  },
});