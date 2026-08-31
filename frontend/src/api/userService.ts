import { api } from './axiosConfig';
import type { User, UserStats } from '../types';

export const userService = {
  async getAll(): Promise<User[]> {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  async getStats(): Promise<UserStats> {
    const response = await api.get<UserStats>('/users/stats');
    return response.data;
  },

  async update(id: string, data: { name?: string; avatar?: string; role?: 'admin' | 'user' }): Promise<User> {
    const response = await api.patch<User>(`/users/${id}`, data);
    return response.data;
  },
};
