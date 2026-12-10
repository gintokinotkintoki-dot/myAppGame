import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DailyMission,
  MissionCompletionSummary,
  RepSetRecord,
} from '../types/mission';
import { INITIAL_DAILY_MISSIONS } from '../data/missionsSeed';
import { getMedalForReps } from '../utils/rewardCalculator';
import { progressService } from '../services/progressService';
import { useUserStore } from './useUserStore';
import { useSkillTreeStore } from './useSkillTreeStore';

interface MissionStore {
  missions: DailyMission[];
  completedSetHistory: RepSetRecord[];
  lastCompletionSummary: MissionCompletionSummary | null;

  refreshMissionsFromServer: (userId: string) => Promise<void>;
  completeMissionRun: (params: {
    missionId: string;
    completedSetsInRun: number;
    repsPerCompletedSet: number;
  }) => Promise<MissionCompletionSummary | null>;
  clearCompletionSummary: () => void;
  resetDailyMissions: () => void;
}

export const useMissionStore = create<MissionStore>()(
  persist(
    (set, get) => ({
      missions: INITIAL_DAILY_MISSIONS,
      completedSetHistory: [],
      lastCompletionSummary: null,

      refreshMissionsFromServer: async (userId: string) => {
        try {
          const remoteMissions = await progressService.fetchMissions(userId);
          set({ missions: remoteMissions });
        } catch {
          // Keep local missions if offline
        }
      },

      completeMissionRun: async ({
        missionId,
        completedSetsInRun,
        repsPerCompletedSet,
      }) => {
        const mission = get().missions.find((m) => m.id === missionId);
        if (!mission || completedSetsInRun <= 0 || repsPerCompletedSet <= 0) {
          return null;
        }

        const totalRepsInRun = completedSetsInRun * repsPerCompletedSet;
        const coinsEarned = completedSetsInRun;
        const medalAwarded = getMedalForReps(totalRepsInRun);

        const nowIso = new Date().toISOString();
        const newSetRecords: RepSetRecord[] = Array.from(
          { length: completedSetsInRun },
          (_, idx) => ({
            setNumber: mission.completedSets + idx + 1,
            targetReps: mission.targetRepsPerSet,
            completedReps: repsPerCompletedSet,
            completedAt: nowIso,
          })
        );

        const nextCompletedSets = mission.completedSets + completedSetsInRun;
        const nextTotalRepsToday = mission.totalRepsLoggedToday + totalRepsInRun;

        const updatedMissions = get().missions.map((m) =>
          m.id === missionId
            ? {
                ...m,
                completedSets: nextCompletedSets,
                totalRepsLoggedToday: nextTotalRepsToday,
                isCompleted:
                  m.isCompleted || nextCompletedSets >= m.targetSets,
              }
            : m
        );

        const treeStore = useSkillTreeStore.getState();
        const { unlockedChildIds } = await treeStore.addRepsToSkillNode(
          mission.linkedSkillNodeId,
          totalRepsInRun
        );

        const userStore = useUserStore.getState();
        userStore.addCoinsAndMedal(coinsEarned, medalAwarded.id);
        userStore.logWorkoutDay();
        userStore.syncMorphWithTree(useSkillTreeStore.getState().nodes);

        let summary: MissionCompletionSummary = {
          missionId: mission.id,
          missionTitle: mission.title,
          completedSetsCount: completedSetsInRun,
          totalRepsInRun,
          coinsEarned,
          medalAwarded,
          medalValueAdded: medalAwarded.pointValue,
          unlockedNextSkillNodeId: unlockedChildIds[0] ?? null,
        };

        const userId = userStore.profile?.id;
        if (userId) {
          try {
            const remote = await progressService.completeMission(userId, mission.id, {
              completedSetsInRun,
              repsPerCompletedSet,
            });
            summary = remote.summary;
            userStore.setProfileFromServer(remote.user);
            treeStore.setNodesFromServer(remote.skillTree);
            userStore.syncMorphWithTree(remote.skillTree);
          } catch {
            // Local reward summary already applied
          }
        }

        set({
          missions: updatedMissions,
          completedSetHistory: [...get().completedSetHistory, ...newSetRecords],
          lastCompletionSummary: summary,
        });

        return summary;
      },

      clearCompletionSummary: () => set({ lastCompletionSummary: null }),

      resetDailyMissions: () => set({ missions: INITIAL_DAILY_MISSIONS }),
    }),
    {
      name: 'wings-mission-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);