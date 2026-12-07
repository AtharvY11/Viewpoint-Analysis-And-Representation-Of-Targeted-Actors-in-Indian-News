import { create } from 'zustand';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  account_type: 'personal' | 'professional';
  role?: string;
  organisation?: string;
  country?: string;
  languages: string[];
  intended_use?: string;
  save_history: boolean;
  mfa_enabled?: boolean;
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: UserProfile | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Check if saved in localStorage (demo session)
  const savedUser = localStorage.getItem('varta_user');
  const user = savedUser ? JSON.parse(savedUser) : null;

  return {
    user,
    isAuthenticated: !!user,
    isLoading: false,
    setUser: (user) => {
      if (user) {
        localStorage.setItem('varta_user', JSON.stringify(user));
        set({ user, isAuthenticated: true });
      } else {
        localStorage.removeItem('varta_user');
        set({ user: null, isAuthenticated: false });
      }
    },
    logout: () => {
      localStorage.removeItem('varta_user');
      set({ user: null, isAuthenticated: false });
    },
  };
});
