import { create } from 'zustand';
import { User, Role, VerificationStatus } from '../types';

interface AuthState {
  user: User | null;
  session: string | null;
  activeRole: Role | null;
  verificationStatus: VerificationStatus;
  setUser: (user: User | null) => void;
  setSession: (session: string | null) => void;
  setActiveRole: (role: Role) => void;
  clearSession: () => void;
}

const initialState = {
  user: null,
  session: null,
  activeRole: null,
  verificationStatus: VerificationStatus.NOT_VERIFIED,
};

export const useAuthStore = create<AuthState>((set) => ({
  ...initialState,
  setUser: (user) =>
    set({
      user,
      verificationStatus: user?.verificationStatus ?? VerificationStatus.NOT_VERIFIED,
    }),
  setSession: (session) => set({ session }),
  setActiveRole: (activeRole) => set({ activeRole }),
  clearSession: () => set(initialState),
}));
