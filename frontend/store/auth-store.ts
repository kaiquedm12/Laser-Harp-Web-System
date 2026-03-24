import { create } from 'zustand';
import { clearTokens, setTokens } from '../services/api';

type User = {
  id: string;
  email: string;
};

type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  hydrate: () => void;
  login: (payload: { user: User; accessToken: string; refreshToken: string }) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  hydrate: () => {
    if (typeof window === 'undefined') {
      return;
    }

    const raw = localStorage.getItem('laser-harp-auth');
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as {
        user: User;
        accessToken: string;
        refreshToken: string;
        isAuthenticated: boolean;
      };

      set({ ...parsed });
      setTokens({ accessToken: parsed.accessToken, refreshToken: parsed.refreshToken });
    } catch {
      localStorage.removeItem('laser-harp-auth');
    }
  },
  login: ({ user, accessToken, refreshToken }) => {
    const state = {
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
    };

    set(state);
    setTokens({ accessToken, refreshToken });

    if (typeof window !== 'undefined') {
      localStorage.setItem('laser-harp-auth', JSON.stringify(state));
    }
  },
  logout: () => {
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
    clearTokens();

    if (typeof window !== 'undefined') {
      localStorage.removeItem('laser-harp-auth');
    }
  },
}));
