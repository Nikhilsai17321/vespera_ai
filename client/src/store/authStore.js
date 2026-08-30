import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initializeAuth: async () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('agentflow_token');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false, user: null });
      return;
    }

    try {
      set({ isLoading: true });
      const response = await api.get('/auth/me');
      if (response.data.success) {
        set({
          user: response.data.data,
          token,
          isAuthenticated: true,
          isLoading: false
        });
      } else {
        localStorage.removeItem('agentflow_token');
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      }
    } catch (err) {
      localStorage.removeItem('agentflow_token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data.data;
      
      localStorage.setItem('agentflow_token', token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });
      return true;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Login failed';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  register: async (name, email, password, role = 'operator') => {
    try {
      set({ isLoading: true, error: null });
      const response = await api.post('/auth/register', { name, email, password, role });
      const { user, token } = response.data.data;

      localStorage.setItem('agentflow_token', token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });
      return true;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Registration failed';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agentflow_token');
    }
    set({ user: null, token: null, isAuthenticated: false, isLoading: false, error: null });
  }
}));

