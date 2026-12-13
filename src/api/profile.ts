import { apiClient } from './client';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: string;
  isDemo?: boolean;
  avatarUrl: string | null;
  createdAt?: string;
}

export async function uploadAvatar(file: File): Promise<Profile> {
  const res = await apiClient.post('/profile/avatar', file, { headers: { 'Content-Type': file.type } });
  return res.data.data;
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
