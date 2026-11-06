import { create } from 'zustand';

const API_BASE = '/api';

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('m360_user') || 'null'),
  token: localStorage.getItem('m360_token') || null,
  refreshToken: localStorage.getItem('m360_refresh') || null,
  loading: false,
  error: null,

  setAuth: (user, token, refreshToken) => {
    if (user) localStorage.setItem('m360_user', JSON.stringify(user));
    else localStorage.removeItem('m360_user');

    if (token) localStorage.setItem('m360_token', token);
    else localStorage.removeItem('m360_token');

    if (refreshToken) localStorage.setItem('m360_refresh', refreshToken);
    else localStorage.removeItem('m360_refresh');

    set({ user, token, refreshToken, error: null });
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }
      get().setAuth(data.user, data.accessToken, data.refreshToken);
      set({ loading: false });
      return data.user;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  loginWithGoogle: async ({ email, name, avatar }) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, avatar })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google Sign-In failed');
      }
      get().setAuth(data.user, data.accessToken, data.refreshToken);
      set({ loading: false });
      return data.user;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  signup: async (name, email, password, role = 'VISITOR') => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Signup failed');
      }
      get().setAuth(data.user, data.accessToken, data.refreshToken);
      set({ loading: false });
      return data.user;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  logout: () => {
    get().setAuth(null, null, null);
  },

  isAdmin: () => {
    const user = get().user;
    return user && user.role === 'ADMIN';
  }
}));
