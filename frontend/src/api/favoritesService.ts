import { api } from './axiosConfig';
import type { Event } from '../types';

export const favoritesService = {
  async getAll(): Promise<Event[]> {
    const response = await api.get<Event[]>('/favorites');
    return response.data;
  },

  async add(eventId: string): Promise<Event> {
    const response = await api.post<Event>(`/favorites/${eventId}`);
    return response.data;
  },

  async remove(eventId: string): Promise<void> {
    await api.delete(`/favorites/${eventId}`);
  },
};