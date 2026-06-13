import { LoginCredentials, AuthUser } from '../types';
import { apiClient } from './apiClient';

interface LoginResponse {
  accessToken: string;
  tokenType: string;
  user: AuthUser;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', credentials);
    this.storeToken(data.accessToken);
    this.storeUser(data.user);
    return data.user;
  },

  async me(): Promise<AuthUser> {
    const { data } = await apiClient.get<AuthUser>('/auth/me');
    this.storeUser(data);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      this.removeToken();
      this.removeUser();
    }
  },

  getStoredUser(): AuthUser | null {
    const stored = localStorage.getItem('auth_user');
    return stored ? JSON.parse(stored) : null;
  },

  storeUser(user: AuthUser): void {
    localStorage.setItem('auth_user', JSON.stringify(user));
  },

  removeUser(): void {
    localStorage.removeItem('auth_user');
  },

  getStoredToken(): string | null {
    return localStorage.getItem('access_token');
  },

  storeToken(token: string): void {
    localStorage.setItem('access_token', token);
  },

  removeToken(): void {
    localStorage.removeItem('access_token');
  },
};
