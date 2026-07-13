/**
 * API Client - Full Backend Integration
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

    // ==================== AUTH ====================
    async login(email, password) {
        const response = await this.post('/auth/login', { email, password });
        if (response.success && response.token) {
            localStorage.setItem(Config.STORAGE_KEYS.TOKEN, response.token);
            localStorage.setItem(Config.STORAGE_KEYS.USER, JSON.stringify(response.user));
            // Reset login attempts
            localStorage.removeItem(Config.STORAGE_KEYS.LOGIN_ATTEMPTS);
            return response;
        }
        throw new Error('Login gagal');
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

    getLoginAttempts() {
        return parseInt(localStorage.getItem(Config.STORAGE_KEYS.LOGIN_ATTEMPTS) || '0');
    }

    incrementLoginAttempts() {
        const attempts = this.getLoginAttempts() + 1;
        localStorage.setItem(Config.STORAGE_KEYS.LOGIN_ATTEMPTS, attempts.toString());
        return attempts;
    }

    // ==================== TRIPS ====================
    async getTrips(params = {}) {
        const query = new URLSearchParams(params).toString();
        return await this.get(`/trips${query ? '?' + query : ''}`);
    }

    async getTrip(id) {
        return await this.get(`/trips/${id}`);
    }

    async createTrip(tripData) {
        return await this.post('/trips', tripData);
    }

    async updateTrip(id, tripData) {
        return await this.put(`/trips/${id}`, tripData);
    }

    async deleteTrip(id) {
        return await this.delete(`/trips/${id}`);
    }

    // ==================== APPROVAL (Manager Only) ====================
    async getPendingApprovals() {
        return await this.get('/trips/pending/list');
    }

    async approveTrip(id) {
        return await this.put(`/trips/${id}/approve`);
    }

    async rejectTrip(id, reason = '') {
        return await this.put(`/trips/${id}/reject`, { reason });
    }

    // ==================== BIAYA ====================
    async getBiayas(tripId) {
        return await this.get(`/biaya/trip/${tripId}`);
    }

    async saveBiayas(tripId, biayas) {
        return await this.post(`/biaya/bulk/${tripId}`, { biayas });
    }

    // ==================== LAPORAN ====================
    async getLap(tripId) {
        return await this.get(`/laporan/trip/${tripId}`);
    }

    async getAllLap() {
        return await this.get('/laporan');
    }

    async generateLap(tripId) {
        return await this.post(`/laporan/generate/${tripId}`);
    }

    async getLapSummary() {
        return await this.get('/laporan/summary');
    }

    // ==================== NOTIFICATIONS ====================
    async getNotifications(params = {}) {
        const query = new URLSearchParams(params).toString();
        return await this.get(`/notifications${query ? '?' + query : ''}`);
    }

    async getUnreadCount() {
        return await this.get('/notifications/unread/count');
    }

    async markNotifRead(id) {
        return await this.put(`/notifications/${id}/read`);
    }

    async markAllRead() {
        return await this.put('/notifications/read-all', {});
    }

    async createNotification(data) {
        return await this.post('/notifications', data);
    }

    // ==================== DASHBOARD ====================
    async getDashboardStats() {
        return await this.get('/dashboard/stats');
    }

    async getDashboardMonthly() {
        return await this.get('/dashboard/monthly');
    }

    async getDashboardCategories() {
        return await this.get('/dashboard/categories');
    }

    // ==================== UTILITY ====================
    async healthCheck() {
        try {
            await this.get('/health');
            return true;
        } catch {
            return false;
        }
    }
}

const api = new Api();
