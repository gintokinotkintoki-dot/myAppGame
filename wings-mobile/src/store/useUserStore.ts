import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AnimalSpecies,
  AuthMode,
  BodyMetrics,
  UserProfile,
} from '../types/user';
import { recordDailyActivity, refreshStreakForCurrentTime } from '../utils/streakTime';
import { calculateCharacterMorph } from '../utils/morphCalculator';
import { SkillNode } from '../types/skillTree';

interface UserStore {
  profile: UserProfile | null;
  hasCompletedOnboarding: boolean;

  startGuestSession: () => void;
  loginWithAccount: (email: string, displayName?: string) => void;
  completeOnboarding: (params: {
    species: AnimalSpecies;
    nickname: string;
    bodyMetrics: BodyMetrics;
  }) => void;
  updateBodyMetrics: (metrics: Partial<BodyMetrics>) => void;
  addCoinsAndMedal: (coinsToAdd: number, medalId: string) => void;
  logWorkoutDay: () => void;
  logRestDay: () => void;
  syncStreakClock: () => void;
  syncMorphWithTree: (nodes: SkillNode[]) => void;
  logout: () => void;
}

const defaultStreak = {
  currentStreak: 0,
  longestStreak: 0,
  totalWorkoutsLogged: 0,
  totalRestDaysLogged: 0,
  consistencyPercent: 100,
  lastLogDayKey: null,
  loggedWorkoutToday: false,
  loggedRestToday: false,
};

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      profile: null,
      hasCompletedOnboarding: false,

      startGuestSession: () => {
        set({
          profile: {
            id: `guest_${Date.now()}`,
            authMode: 'guest',
            displayName: 'Guest Athlete',
            character: {
              species: 'cat',
              nickname: 'Tom',
              bodyMetrics: {
                weightKg: 65,
                heightCm: 172,
                bodyShape: 'average',
              },
              morphStage: 1,
              morphProgress: 0,
            },
            coins: 0,
            earnedMedals: [],
            streak: defaultStreak,
          },
          hasCompletedOnboarding: false,
        });
      },

      loginWithAccount: (email: string, displayName?: string) => {
        const cleanEmail = email.trim();
        const fallbackName = cleanEmail.split('@')[0] || 'WINGS Athlete';
        const existing = get().profile;

        set({
          profile: {
            id: existing?.id ?? `acc_${cleanEmail}`,
            authMode: 'account',
            email: cleanEmail,
            displayName: displayName?.trim() || fallbackName,
            character: existing?.character ?? {
              species: 'cat',
              nickname: 'Tom',
              bodyMetrics: {
                weightKg: 65,
                heightCm: 172,
                bodyShape: 'average',
              },
              morphStage: 1,
              morphProgress: 0,
            },
            coins: existing?.coins ?? 0,
            earnedMedals: existing?.earnedMedals ?? [],
            streak: existing?.streak ?? defaultStreak,
          },
          hasCompletedOnboarding: existing ? get().hasCompletedOnboarding : false,
        });
      },

      completeOnboarding: ({ species, nickname, bodyMetrics }) => {
        const current = get().profile;
        if (!current) return;

        set({
          profile: {
            ...current,
            character: {
              ...current.character,
              species,
              nickname: nickname.trim() || 'Buddy',
              bodyMetrics,
            },
          },
          hasCompletedOnboarding: true,
        });
      },

      updateBodyMetrics: (metrics) => {
        const current = get().profile;
        if (!current) return;

        set({
          profile: {
            ...current,
            character: {
              ...current.character,
              bodyMetrics: {
                ...current.character.bodyMetrics,
                ...metrics,
              },
            },
          },
        });
      },

      addCoinsAndMedal: (coinsToAdd, medalId) => {
        const current = get().profile;
        if (!current) return;

        const nextMedals = current.earnedMedals.includes(medalId)
          ? current.earnedMedals
          : [...current.earnedMedals, medalId];

        set({
          profile: {
            ...current,
            coins: current.coins + coinsToAdd,
            earnedMedals: nextMedals,
          },
        });
      },

      logWorkoutDay: () => {
        const current = get().profile;
        if (!current) return;
        set({
          profile: {
            ...current,
            streak: recordDailyActivity(current.streak, 'workout'),
          },
        });
      },

      logRestDay: () => {
        const current = get().profile;
        if (!current) return;
        set({
          profile: {
            ...current,
            streak: recordDailyActivity(current.streak, 'rest'),
          },
        });
      },

      syncStreakClock: () => {
        const current = get().profile;
        if (!current) return;
        set({
          profile: {
            ...current,
            streak: refreshStreakForCurrentTime(current.streak),
          },
        });
      },

      syncMorphWithTree: (nodes) => {
        const current = get().profile;
        if (!current) return;
        const morph = calculateCharacterMorph(nodes);
        set({
          profile: {
            ...current,
            character: {
              ...current.character,
              morphStage: morph.morphStage,
              morphProgress: morph.morphProgress,
            },
          },
        });
      },

      logout: () => {
        set({
          profile: null,
          hasCompletedOnboarding: false,
        });
      },
    }),
    {
      name: 'wings-user-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);