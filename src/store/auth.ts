import { create } from 'zustand';
import { queryClient } from '../lib/queryClient';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  /** Missing in sessions stored before the shared demo accounts */
  isDemo?: boolean;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
}

// Without a stored user a page reload would lose the name and role (and bounce admins to /login)
function storedUser(): User | null {
  if (!localStorage.getItem('accessToken')) return null;
  try {
    return JSON.parse(localStorage.getItem('user') ?? 'null');
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: storedUser(),
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: !!storedUser(),
  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },
  clearAuth: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    queryClient.clear();
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },
}));
