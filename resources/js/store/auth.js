import { defineStore } from 'pinia';
import api from '../utils/axios';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: localStorage.getItem('token') || null,
    }),
    getters: {
        isAuthenticated: (state) => !!state.token,
    },
    actions: {
        async login(credentials) {
            const response = await api.post('/login', credentials);
            this.token = response.data.token;
            this.user = response.data.user;
            localStorage.setItem('token', this.token);
            return response;
        },
        async register(userData) {
            const response = await api.post('/register', userData);
            this.token = response.data.token;
            this.user = response.data.user;
            localStorage.setItem('token', this.token);
            return response;
        },
        async logout() {
            try {
                await api.post('/logout');
            } catch (error) {
                console.error('Logout error', error);
            } finally {
                this.token = null;
                this.user = null;
                localStorage.removeItem('token');
            }
        },
        async fetchUser() {
            if (this.token) {
                try {
                    const response = await api.get('/user');
                    this.user = response.data;
                } catch (error) {
                    this.token = null;
                    this.user = null;
                    localStorage.removeItem('token');
                }
            }
        }
    }
});
