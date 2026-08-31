import { api } from './axiosConfig';
import type { AuthResponse, LoginCredentials, RegisterData } from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async getMe(): Promise<AuthResponse['user']> {
    const response = await api.get<AuthResponse['user']>('/users/me');
    return response.data;
  },

  async updateProfile(data: { name?: string; avatar?: string }): Promise<AuthResponse['user']> {
    const response = await api.patch<AuthResponse['user']>('/users/me', data);
    return response.data;
  },
};