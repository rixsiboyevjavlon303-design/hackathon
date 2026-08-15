"use client";

import { create } from "zustand";

export type AuthUser = {
  id: string;
  phone: string | null;
  email: string | null;
  firstName: string;
  lastName: string;
  role: string;
  language: string;
  clinicId: string | null;
  clinic: { id: string; nameUz: string; slug: string } | null;
  doctor: { id: string } | null;
};

type AuthState = {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  clear: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user, loading: false }),
  setLoading: (loading) => set({ loading }),
  clear: () => set({ user: null, loading: false }),
}));

export async function fetchMe() {
  const res = await fetch("/api/auth/me", { cache: "no-store" });
  const json = await res.json();
  if (res.ok && json.success) {
    useAuthStore.getState().setUser(json.data);
    return json.data as AuthUser;
  }
  useAuthStore.getState().clear();
  return null;
}
