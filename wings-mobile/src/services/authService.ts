import { apiRequest } from './apiClient';
import { AnimalSpecies, BodyShapeId, UserProfile } from '../types/user';

export const authService = {
  async createGuest(displayName?: string): Promise<UserProfile> {
    const res = await apiRequest<{ user: UserProfile }>('/auth/guest', {
      method: 'POST',
      body: JSON.stringify({ displayName }),
    });
    return res.user;
  },

  async loginAccount(email: string, displayName?: string): Promise<UserProfile> {
    const res = await apiRequest<{ user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, displayName }),
    });
    return res.user;
  },

  async syncCharacterSetup(
    userId: string,
    payload: {
      species: AnimalSpecies;
      nickname: string;
      weightKg: number;
      heightCm: number;
      bodyShape: BodyShapeId;
    }
  ): Promise<UserProfile> {
    const res = await apiRequest<{ user: UserProfile }>(
      `/profile/${encodeURIComponent(userId)}/character`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
    return res.user;
  },
};