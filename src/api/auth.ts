import { apiClient } from './client';

export interface User { id: string; name: string; email: string; role: 'user' | 'admin'; isDemo?: boolean; }

export async function register(name: string, email: string, password: string): Promise<User> {
  const res = await apiClient.post('/auth/register', { name, email, password });
  return res.data.data;
}

export async function login(email: string, password: string): Promise<{ accessToken: string; refreshToken: string; user: User }> {
  const res = await apiClient.post('/auth/login', { email, password });
  return res.data.data;
}

export async function logout(refreshToken: string): Promise<void> {
  await apiClient.post('/auth/logout', { refreshToken });
}
