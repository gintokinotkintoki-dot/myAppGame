import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AnimalSpecies,
  BodyMetrics,
  UserProfile,
} from '../types/user';
import { recordDailyActivity, refreshStreakForCurrentTime } from '../utils/streakTime';
import { calculateCharacterMorph } from '../utils/morphCalculator';
import { SkillNode } from '../types/skillTree';
import { authService } from '../services/authService';

interface UserStore {
  profile: UserProfile | null;
  hasCompletedOnboarding: boolean;
  isSyncing: boolean;
  syncError: string | null;

  startGuestSession: () => Promise<void>;
  loginWithAccount: (email: string, displayName?: string) => Promise<void>;
  completeOnboarding: (params: {
    species: AnimalSpecies;
    nickname: string;
    bodyMetrics: BodyMetrics;
  }) => Promise<void>;
  setProfileFromServer: (serverUser: UserProfile) => void;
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

function createLocalGuestProfile(): UserProfile {
  return {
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
  };
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      profile: null,
      hasCompletedOnboarding: false,
      isSyncing: false,
      syncError: null,

      startGuestSession: async () => {
        set({ isSyncing: true, syncError: null });
        const fallback = createLocalGuestProfile();
        try {
          const remoteUser = await authService.createGuest(fallback.displayName);
          set({
            profile: remoteUser,
            hasCompletedOnboarding: false,
            isSyncing: false,
          });
        } catch (err) {
          set({
            profile: fallback,
            hasCompletedOnboarding: false,
            isSyncing: false,
            syncError: err instanceof Error ? err.message : 'Offline guest mode',
          });
        }
      },

      loginWithAccount: async (email: string, displayName?: string) => {
        const cleanEmail = email.trim();
        const fallbackName = cleanEmail.split('@')[0] || 'WINGS Athlete';
        const existing = get().profile;

        const localFallback: UserProfile = {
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
        };

        set({ isSyncing: true, syncError: null });
        try {
          const remoteUser = await authService.loginAccount(cleanEmail, displayName);
          set({
            profile: remoteUser,
            hasCompletedOnboarding: existing ? get().hasCompletedOnboarding : false,
            isSyncing: false,
          });
        } catch (err) {
          set({
            profile: localFallback,
            hasCompletedOnboarding: existing ? get().hasCompletedOnboarding : false,
            isSyncing: false,
            syncError: err instanceof Error ? err.message : 'Offline account mode',
          });
        }
      },

      completeOnboarding: async ({ species, nickname, bodyMetrics }) => {
        const current = get().profile;
        if (!current) return;

        const cleanNickname = nickname.trim() || 'Buddy';
        const updatedLocal: UserProfile = {
          ...current,
          character: {
            ...current.character,
            species,
            nickname: cleanNickname,
            bodyMetrics,
          },
        };

        set({
          profile: updatedLocal,
          hasCompletedOnboarding: true,
          isSyncing: true,
          syncError: null,
        });

        try {
          const syncedUser = await authService.syncCharacterSetup(current.id, {
            species,
            nickname: cleanNickname,
            weightKg: bodyMetrics.weightKg,
            heightCm: bodyMetrics.heightCm,
            bodyShape: bodyMetrics.bodyShape,
          });
          set({ profile: syncedUser, isSyncing: false });
        } catch (err) {
          set({
            isSyncing: false,
            syncError: err instanceof Error ? err.message : 'Saved locally',
          });
        }
      },

      setProfileFromServer: (serverUser) => {
        set({ profile: serverUser });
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
          syncError: null,
        });
      },
    }),
    {
      name: 'wings-user-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);