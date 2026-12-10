import React from 'react';
import { Redirect } from 'expo-router';
import { useUserStore } from '../src/store/useUserStore';

export default function IndexGate() {
  const profile = useUserStore((s) => s.profile);
  const hasCompletedOnboarding = useUserStore((s) => s.hasCompletedOnboarding);

  if (!profile) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!hasCompletedOnboarding) {
    return <Redirect href="/(auth)/onboarding" />;
  }

  return <Redirect href="/(main)" />;
}