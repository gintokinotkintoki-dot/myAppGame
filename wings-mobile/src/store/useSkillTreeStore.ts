import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SkillNode } from '../types/skillTree';
import { INITIAL_SKILL_TREE_NODES } from '../data/skillTreeSeed';
import { progressService } from '../services/progressService';
import { useUserStore } from './useUserStore';

interface SkillTreeStore {
  nodes: SkillNode[];
  setNodesFromServer: (nodes: SkillNode[]) => void;
  refreshFromServer: (userId: string) => Promise<void>;
  addRepsToSkillNode: (
    nodeId: string,
    repsToAdd: number
  ) => Promise<{ unlockedChildIds: string[]; completedNow: boolean }>;
  resetSkillTree: () => void;
}

export const useSkillTreeStore = create<SkillTreeStore>()(
  persist(
    (set, get) => ({
      nodes: INITIAL_SKILL_TREE_NODES,

      setNodesFromServer: (nodes) => {
        set({ nodes });
      },

      refreshFromServer: async (userId: string) => {
        try {
          const remoteNodes = await progressService.fetchSkillTree(userId);
          set({ nodes: remoteNodes });
          useUserStore.getState().syncMorphWithTree(remoteNodes);
        } catch {
          // Keep persisted local tree if offline
        }
      },

      addRepsToSkillNode: async (nodeId, repsToAdd) => {
        const currentNodes = get().nodes;
        const targetNode = currentNodes.find((n) => n.id === nodeId);
        if (!targetNode || targetNode.status === 'locked') {
          return { unlockedChildIds: [], completedNow: false };
        }

        const nextReps = targetNode.currentReps + Math.max(0, repsToAdd);
        const reachedOptimal = nextReps >= targetNode.optimalRepsToUnlock;
        const wasCompleted = targetNode.status === 'completed';

        const updatedNodes = currentNodes.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              currentReps: nextReps,
              status: reachedOptimal
                ? ('completed' as const)
                : nextReps > 0
                ? ('in_progress' as const)
                : node.status,
            };
          }
          return node;
        });

        const unlockedChildIds: string[] = [];

        if (reachedOptimal && targetNode.childIds.length > 0) {
          for (let i = 0; i < updatedNodes.length; i++) {
            const candidate = updatedNodes[i];
            if (targetNode.childIds.includes(candidate.id) && candidate.status === 'locked') {
              const allParentsDone = candidate.parentIds.every((pid) => {
                const p = updatedNodes.find((n) => n.id === pid);
                return p?.status === 'completed';
              });
              if (allParentsDone) {
                updatedNodes[i] = { ...candidate, status: 'unlocked' };
                unlockedChildIds.push(candidate.id);
              }
            }
          }
        }

        set({ nodes: updatedNodes });
        useUserStore.getState().syncMorphWithTree(updatedNodes);

        const userId = useUserStore.getState().profile?.id;
        if (userId) {
          try {
            const remote = await progressService.addSkillReps(userId, nodeId, repsToAdd);
            set({ nodes: remote.nodes });
            useUserStore.getState().syncMorphWithTree(remote.nodes);
            return {
              unlockedChildIds: remote.unlockedChildIds,
              completedNow: !wasCompleted && reachedOptimal,
            };
          } catch {
            // Local update already applied
          }
        }

        return {
          unlockedChildIds,
          completedNow: !wasCompleted && reachedOptimal,
        };
      },

      resetSkillTree: () => {
        set({ nodes: INITIAL_SKILL_TREE_NODES });
      },
    }),
    {
      name: 'wings-skill-tree-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);