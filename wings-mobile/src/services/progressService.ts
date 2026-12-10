import { apiRequest } from './apiClient';
import { DailyMission, MissionCompletionSummary } from '../types/mission';
import { SkillNode } from '../types/skillTree';
import { LeaderboardPlayer } from '../types/leaderboard';
import { UserProfile } from '../types/user';

export const progressService = {
  async fetchMissions(userId: string): Promise<DailyMission[]> {
    const res = await apiRequest<{ missions: DailyMission[] }>(
      `/missions/${encodeURIComponent(userId)}`
    );
    return res.missions;
  },

  async completeMission(
    userId: string,
    missionId: string,
    payload: { completedSetsInRun: number; repsPerCompletedSet: number }
  ): Promise<{
    summary: MissionCompletionSummary;
    user: UserProfile;
    skillTree: SkillNode[];
  }> {
    return apiRequest(
      `/missions/${encodeURIComponent(userId)}/${encodeURIComponent(missionId)}/complete`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  async fetchSkillTree(userId: string): Promise<SkillNode[]> {
    const res = await apiRequest<{ nodes: SkillNode[] }>(
      `/skill-tree/${encodeURIComponent(userId)}`
    );
    return res.nodes;
  },

  async addSkillReps(
    userId: string,
    nodeId: string,
    repsToAdd: number
  ): Promise<{ unlockedChildIds: string[]; nodes: SkillNode[] }> {
    return apiRequest(
      `/skill-tree/${encodeURIComponent(userId)}/${encodeURIComponent(nodeId)}/reps`,
      {
        method: 'POST',
        body: JSON.stringify({ repsToAdd }),
      }
    );
  },

  async fetchLeaderboard(
    sortBy: 'combined' | 'coins' | 'badges' = 'combined'
  ): Promise<LeaderboardPlayer[]> {
    const res = await apiRequest<{ entries: LeaderboardPlayer[] }>(
      `/leaderboard?sortBy=${encodeURIComponent(sortBy)}`
    );
    return res.entries;
  },
};