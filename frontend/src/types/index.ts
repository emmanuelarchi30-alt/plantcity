export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatar?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventImage {
  id: string;
  url: string;
  order: number;
  eventId: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  events?: Event[];
}

export interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  location: string;
  price: number;
  capacity: number;
  categoryId: string;
  category?: Category;
  images?: EventImage[];
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
}

export interface UserStats {
  totalUsers: number;
  connectedUsers: number;
  leaderEmail: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface CreateCategoryDto {
  name: string;
  description: string;
  imageUrl?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  imageUrl?: string;
}

export interface CreateEventDto {
  name: string;
  description: string;
  date: string;
  location: string;
  price: number;
  capacity?: number;
  imageUrl?: string;
  images?: string[];
  categoryId: string;
}

export interface UpdateEventDto {
  name?: string;
  description?: string;
  date?: string;
  location?: string;
  price?: number;
  capacity?: number;
  imageUrl?: string;
  images?: string[];
  categoryId?: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error: string;
}