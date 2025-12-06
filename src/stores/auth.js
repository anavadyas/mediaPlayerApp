import { defineStore } from 'pinia';
import { authService } from '../services/auth';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    loading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    isGuest: (state) => state.user && state.user.isGuest
  },

  actions: {
    async login(email, password) {
      this.loading = true;
      this.error = null;
      try {
        this.user = await authService.login(email, password);
        return this.user;
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async register(email, password, displayName) {
      this.loading = true;
      this.error = null;
      try {
        this.user = await authService.register(email, password, displayName);
        return this.user;
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async loginAsGuest(displayName) {
      this.loading = true;
      this.error = null;
      try {
        this.user = await authService.loginAsGuest(displayName);
        return this.user;
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.loading = true;
      try {
        await authService.logout();
        this.user = null;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },

    async checkAuthState() {
      try {
        this.user = await authService.getCurrentUser();
      } catch (error) {
        this.user = null;
      }
    }
  }
});

