import { create } from "zustand";
import {jwtDecode} from "jwt-decode";

const getInitialState = () => {
  const token = localStorage.getItem("token");
  if (token) {
    try {
      const decoded = jwtDecode(token);
      return { user: decoded, token };
    } catch (err) {
      console.error("Failed to decode token on init:", err);
      localStorage.removeItem("token");
      return { user: null, token: null };
    }
  }
  return { user: null, token: null };
};

export const useAuthStore = create((set) => ({
  ...getInitialState(),

  login: (token) => {
    localStorage.setItem("token", token);
    try {
      const decoded = jwtDecode(token);
      set({ user: decoded, token });
    } catch (err) {
      console.error("Failed to decode token on login:", err);
      set({ user: null, token });
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },
}));
