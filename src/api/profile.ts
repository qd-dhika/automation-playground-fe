import { apiClient } from './client';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export async function getProfile(): Promise<Profile> {
  const res = await apiClient.get('/profile');
  return res.data.data;
}

export async function updateProfile(data: { name?: string; email?: string }): Promise<Profile> {
  const res = await apiClient.put('/profile', data);
  return res.data.data;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiClient.put('/profile/password', { currentPassword, newPassword });
}
