/**
 * Main App Module
 */
const App = {
    init() {
        this.bindEvents();
    },

    bindEvents() {
        // Login form
        document.getElementById('loginForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const pw = document.getElementById('loginPw').value;
            Auth.login(email, pw);
        });

        // Navigation
        document.querySelectorAll('.nav-item[data-page]').forEach(function(link) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                App.navigateTo(link.dataset.page);
            });
        });
    },

    navigateTo(page) {
        // Update active nav
        document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
        document.querySelector('.nav-item[data-page="' + page + '"]')?.classList.add('active');

        // Show page
        document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
        document.getElementById('page-' + page)?.classList.add('active');

        // Render page content
        if (page === 'dashboard') Dashboard.render();
        else if (page === 'manajemen') Trip.renderTable(Trip.trips);
        else if (page === 'laporan') Laporan.init();
        else if (page === 'analisis') Analisis.render();
        else if (page === 'notifikasi') Notifikasi.render();
    }
};

/**
 * Analisis Module - Real Data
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

        if (this.charts.tren) {
            this.charts.tren.destroy();
        }

        const trips = Trip.trips || [];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        // Calculate peserta per bulan
        const trenData = [];
        for (var i = 0; i < months.length; i++) {
            var count = 0;
            for (var j = 0; j < trips.length; j++) {
                if (new Date(trips[j].tanggal).getMonth() === i) {
                    count += parseInt(trips[j].peserta) || 0;
                }
            }
            trenData.push(count);
        }

        this.charts.tren = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Peserta',
                    data: trenData,
                    borderColor: '#185FA5',
                    backgroundColor: 'rgba(24,95,165,0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }
            }
        });
    },

    renderPerfTerbaik() {
        const ctx = document.getElementById('chartPerfTerbaik');
        if (!ctx) return;

        if (this.charts.perf) {
            this.charts.perf.destroy();
        }

        const trips = Trip.trips || [];

        // Sort by profit
        var sortedTrips = trips.slice().sort(function(a, b) {
            return Utils.calcProfit(b) - Utils.calcProfit(a);
        }).slice(0, 5);

        var labels = [];
        var data = [];
        var colors = [];

        for (var i = 0; i < sortedTrips.length; i++) {
            labels.push(sortedTrips[i].nama);
            var profit = Utils.calcProfit(sortedTrips[i]) / 1000000;
            data.push(profit);
            colors.push(profit >= 0 ? '#1D9E75' : '#E24B4A');
        }

        this.charts.perf = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Profit (jt)',
                    data: data,
                    backgroundColor: colors
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: { legend: { display: false } }
            }
        });
    }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', function() {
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
