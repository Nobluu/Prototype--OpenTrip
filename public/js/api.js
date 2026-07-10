/**
 * API Client
 */
class Api {
    constructor() {
        this.baseURL = Config.API_BASE_URL;
    }

    getHeaders() {
        const headers = { 'Content-Type': 'application/json' };
        const token = localStorage.getItem(Config.STORAGE_KEYS.TOKEN);
        if (token) headers['Authorization'] = `Bearer ${token}`;
        return headers;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        try {
            const response = await fetch(url, {
                ...options,
                headers: { ...this.getHeaders(), ...options.headers }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Request failed');
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    get(endpoint) { return this.request(endpoint, { method: 'GET' }); }
    post(endpoint, data) { return this.request(endpoint, { method: 'POST', body: JSON.stringify(data) }); }
    put(endpoint, data) { return this.request(endpoint, { method: 'PUT', body: JSON.stringify(data) }); }
    delete(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }

    // Auth
    async login(email, password) {
        try {
            const response = await this.post('/auth/login', { email, password });
            if (response.success && response.token) {
                localStorage.setItem(Config.STORAGE_KEYS.TOKEN, response.token);
                localStorage.setItem(Config.STORAGE_KEYS.USER, JSON.stringify(response.user));
                return response;
            }
            throw new Error('Login gagal');
        } catch (error) {
            // Fallback to demo login
            if (email === 'manager@opentrip.id' && password === 'kelompok5') {
                const token = 'demo_token_' + Date.now();
                localStorage.setItem(Config.STORAGE_KEYS.TOKEN, token);
                localStorage.setItem(Config.STORAGE_KEYS.USER, JSON.stringify({ email, name: 'Kelompok 5', role: 'manager' }));
                return { success: true, user: { email, name: 'Kelompok 5', role: 'manager' } };
            }
            throw new Error('Email atau password salah');
        }
    }

    logout() {
        localStorage.removeItem(Config.STORAGE_KEYS.TOKEN);
        localStorage.removeItem(Config.STORAGE_KEYS.USER);
    }

    isLoggedIn() { return !!localStorage.getItem(Config.STORAGE_KEYS.TOKEN); }

    getUser() {
        const user = localStorage.getItem(Config.STORAGE_KEYS.USER);
        return user ? JSON.parse(user) : null;
    }

    // Trip APIs
    async getTrips(params = {}) {
        try {
            const query = new URLSearchParams(params).toString();
            return await this.get(`/trips${query ? '?' + query : ''}`);
        } catch {
            // Fallback to localStorage
            return { success: true, data: JSON.parse(localStorage.getItem(Config.STORAGE_KEYS.TRIPS) || '[]') };
        }
    }

    async createTrip(tripData) {
        try {
            return await this.post('/trips', tripData);
        } catch (error) {
            throw error;
        }
    }

    async updateTrip(id, tripData) {
        try {
            return await this.put(`/trips/${id}`, tripData);
        } catch (error) {
            throw error;
        }
    }

    async deleteTrip(id) {
        try {
            return await this.delete(`/trips/${id}`);
        } catch (error) {
            throw error;
        }
    }

    async getDashboardStats() {
        try {
            return await this.get('/dashboard/stats');
        } catch {
            return { success: true, data: {} };
        }
    }

    async getDashboardMonthly() {
        try {
            return await this.get('/dashboard/monthly');
        } catch {
            return { success: true, data: { labels: [], values: [] } };
        }
    }

    async getDashboardCategories() {
        try {
            return await this.get('/dashboard/categories');
        } catch {
            return { success: true, data: { labels: [], values: [] } };
        }
    }
}

const api = new Api();
