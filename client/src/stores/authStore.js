import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "../services/api";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const response = await api.post("/auth/login", { email, password });
          const { user, token } = response.data.data;
          set({ user, token, isLoading: false });
          localStorage.setItem("token", token);
          return response.data.data;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const response = await api.post("/auth/register", userData);
          const { user, token } = response.data.data;
          set({ user, token, isLoading: false });
          localStorage.setItem("token", token);
          return response.data.data;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await api.post("/auth/logout");
        } catch (error) {
          console.error("Logout error:", error);
        } finally {
          set({ user: null, token: null });
          localStorage.removeItem("token");
        }
      },

      checkAuth: async () => {
        const token = localStorage.getItem("token") || useAuthStore.getState().token;
        if (!token) return;

        try {
          const response = await api.get("/auth/me");
          set({ user: response.data.data, token });
        } catch (error) {
          localStorage.removeItem("token");
          set({ user: null, token: null });
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user, token: state.token }),
    },
  ),
);
