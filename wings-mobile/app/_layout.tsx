import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { colors } from '../src/theme/colors';
import { useUserStore } from '../src/store/useUserStore';

export default function RootLayout() {
  const syncStreakClock = useUserStore((s) => s.syncStreakClock);

  useEffect(() => {
    syncStreakClock();
  }, [syncStreakClock]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bgPrimary }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bgPrimary },
          animation: 'fade',
        }}
      />
    </GestureHandlerRootView>
  );
}