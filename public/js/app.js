/**
 * Main App Module
 */
const App = {
    init() {
        this.bindEvents();
        this.loadLoginStats();
    },

    bindEvents() {
        // Login form
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const pw = document.getElementById('loginPw').value;
            Auth.login(email, pw);
        });

        // Navigation
        document.querySelectorAll('.nav-item[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateTo(link.dataset.page);
            });
        });
    },


    async loadLoginStats() {
        const totalTripEl = document.getElementById('loginStatTrip');
        const totalPesertaEl = document.getElementById('loginStatPeserta');
        const totalPemasukanEl = document.getElementById('loginStatPemasukan');

        if (!totalTripEl || !totalPesertaEl || !totalPemasukanEl) return;

        try {
            const response = await api.getDashboardStats();
            const stats = response?.data || {};

            totalTripEl.textContent = Number(stats.totalTrip || 0).toLocaleString('id-ID');
            totalPesertaEl.textContent = Number(stats.totalPeserta || 0).toLocaleString('id-ID');
            totalPemasukanEl.textContent = 'Rp ' + Math.round(Number(stats.totalPemasukan || 0)).toLocaleString('id-ID');
        } catch (error) {
            console.error('Gagal memuat statistik login:', error);
        }
    },
    navigateTo(page) {
        // Update active nav
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');

        // Show page
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`)?.classList.add('active');

        // Render page content
        if (page === 'dashboard') Dashboard.render();
        else if (page === 'manajemen') Trip.renderTable(Trip.trips);
        else if (page === 'laporan') Laporan.init();
        else if (page === 'analisis') Analisis.render();
        else if (page === 'notifikasi') Notifikasi.render();
    }
};

/**
 * Analisis Module
 */
const Analisis = {
    charts: {},

    render() {
        this.renderTrenPeserta();
        this.renderPerfTerbaik();
    },

    renderTrenPeserta() {
        const ctx = document.getElementById('chartTrenPeserta');
        if (!ctx) return;
        if (this.charts.tren) this.charts.tren.destroy();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
        const trenData = [120, 145, 132, 178, 165, 180];
        this.charts.tren = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{ label: 'Peserta', data: trenData, borderColor: '#185FA5', backgroundColor: 'rgba(24,95,165,0.1)', fill: true, tension: 0.4 }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: false } } }
        });
    },

    renderPerfTerbaik() {
        const ctx = document.getElementById('chartPerfTerbaik');
        if (!ctx) return;
        if (this.charts.perf) this.charts.perf.destroy();
        const topTrips = [...Trip.trips].sort((a, b) => Utils.calcProfit(b) - Utils.calcProfit(a)).slice(0, 5);
        this.charts.perf = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: topTrips.map(t => t.nama.split(' ')[0]),
                datasets: [{ label: 'Profit (jt)', data: topTrips.map(t => Utils.calcProfit(t) / 1000000), backgroundColor: '#1D9E75' }]
            },
            options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } } }
        });
    }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
    // Check login on index page
    if (document.getElementById('login-page')) {
        Auth.checkLogin();
    }
    // Initialize dashboard if on dashboard page
    if (document.getElementById('main-app')) {
        Dashboard.init();
        Laporan.init();
    }
});



