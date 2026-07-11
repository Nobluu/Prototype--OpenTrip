/**
 * Main App Module
 */
const App = {
    init: function() {
        this.bindEvents();
        this.initDashboard();
    },

    bindEvents: function() {
        // Login form
        var form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                var email = document.getElementById('loginEmail').value.trim();
                var pw = document.getElementById('loginPw').value;
                Auth.login(email, pw);
            });
        }

        // Navigation delegation
        document.addEventListener('click', function(e) {
            var link = e.target.closest('.nav-item[data-page]');
            if (link) {
                e.preventDefault();
                App.navigateTo(link.dataset.page);
            }
        });
    },

    // Initialize dashboard with role-based menu
    initDashboard: function() {
        var sidebar = document.getElementById('sidebarNav');
        var mainApp = document.getElementById('main-app');

        if (!mainApp) return;

        var role = Auth.getRole();
        var user = JSON.parse(localStorage.getItem(Config.STORAGE_KEYS.USER) || {});

        // Update user info
        var userName = document.getElementById('userName');
        var userRole = document.getElementById('userRoleBadge');
        var userAvatar = document.getElementById('userAvatar');
        var roleLabel = document.getElementById('userRoleLabel');

        if (userName) userName.textContent = user.name || role;
        if (userRole) userRole.textContent = role === 'manager' ? 'Manager' : 'Admin Operasional';
        if (userAvatar) userAvatar.textContent = role === 'manager' ? 'M' : 'A';
        if (roleLabel) roleLabel.textContent = role === 'manager' ? 'Manager' : 'Admin';

        // Generate menu based on role
        if (sidebar) {
            sidebar.innerHTML = this.getMenuHTML(role);
        }

        // Navigate to dashboard by default
        this.navigateTo('dashboard');
    },

    // Get menu HTML based on role
    getMenuHTML: function(role) {
        var html = '';

        if (role === 'manager') {
            // Manager Menu - Full access
            html += '<div class="nav-section">' +
                '<div class="nav-section-label">Utama</div>' +
                '<a href="#" class="nav-item" data-page="dashboard"><i class="ti ti-layout-dashboard"></i> Dashboard</a>' +
                '<a href="#" class="nav-item" data-page="manajemen"><i class="ti ti-route"></i> Manajemen Trip</a>' +
                '</div>' +
                '<div class="nav-section">' +
                '<div class="nav-section-label">Keuangan</div>' +
                '<a href="#" class="nav-item" data-page="laporan"><i class="ti ti-report-money"></i> Laporan Keuangan</a>' +
                '</div>' +
                '<div class="nav-section">' +
                '<div class="nav-section-label">Analitik</div>' +
                '<a href="#" class="nav-item" data-page="analisis"><i class="ti ti-chart-dots"></i> Analisis Permintaan</a>' +
                '<a href="#" class="nav-item" data-page="notifikasi"><i class="ti ti-bell"></i> Notifikasi <span class="nav-badge" id="notifBadge">0</span></a>' +
                '</div>' +
                '<div class="nav-section">' +
                '<div class="nav-section-label">Akun</div>' +
                '<a href="#" class="nav-item" data-page="pengaturan"><i class="ti ti-settings"></i> Pengaturan</a>' +
                '<a href="#" class="nav-item text-danger" onclick="Auth.logout()"><i class="ti ti-logout"></i> Logout</a>' +
                '</div>';
        } else {
            // Admin Menu - Operational only
            html += '<div class="nav-section">' +
                '<div class="nav-section-label">Operasional</div>' +
                '<a href="#" class="nav-item" data-page="dashboard"><i class="ti ti-layout-dashboard"></i> Dashboard</a>' +
                '<a href="#" class="nav-item" data-page="manajemen"><i class="ti ti-route"></i> Manajemen Trip</a>' +
                '<a href="#" class="nav-item" data-page="notifikasi"><i class="ti ti-bell"></i> Notifikasi <span class="nav-badge" id="notifBadge">0</span></a>' +
                '</div>' +
                '<div class="nav-section">' +
                '<div class="nav-section-label">Akun</div>' +
                '<a href="#" class="nav-item text-danger" onclick="Auth.logout()"><i class="ti ti-logout"></i> Logout</a>' +
                '</div>';
        }

        return html;
    },

    navigateTo: function(page) {
        var role = Auth.getRole();

        // Admin can only access: dashboard, manajemen, notifikasi
        if (role === 'admin') {
            var allowedPages = ['dashboard', 'manajemen', 'notifikasi'];
            if (allowedPages.indexOf(page) === -1) {
                page = 'dashboard';
            }
        }

        // Update active nav
        var navItems = document.querySelectorAll('.nav-item');
        for (var i = 0; i < navItems.length; i++) {
            navItems[i].classList.remove('active');
        }
        var activeLink = document.querySelector('.nav-item[data-page="' + page + '"]');
        if (activeLink) activeLink.classList.add('active');

        // Show/hide pages
        var pages = document.querySelectorAll('.page');
        for (var j = 0; j < pages.length; j++) {
            pages[j].classList.remove('active');
        }
        var targetPage = document.getElementById('page-' + page);
        if (targetPage) targetPage.classList.add('active');

        // Render page content
        if (page === 'dashboard') Dashboard.render();
        else if (page === 'manajemen') {
            Trip.renderTable(Trip.trips);
            Laporan.init();
        }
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

    render: function() {
        this.renderTrenPeserta();
        this.renderPerfTerbaik();
    },

    renderTrenPeserta: function() {
        var ctx = document.getElementById('chartTrenPeserta');
        if (!ctx) return;
        if (this.charts.tren) this.charts.tren.destroy();

        var trips = Trip.trips || [];
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        var trenData = [];
        for (var mi = 0; mi < months.length; mi++) {
            var count = 0;
            for (var ti = 0; ti < trips.length; ti++) {
                if (new Date(trips[ti].tanggal).getMonth() === mi) {
                    count += parseInt(trips[ti].peserta) || 0;
                }
            }
            trenData.push(count);
        }

        this.charts.tren = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{ label: 'Peserta', data: trenData, borderColor: '#185FA5', backgroundColor: 'rgba(24,95,165,0.1)', fill: true, tension: 0.4 }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
    },

    renderPerfTerbaik: function() {
        var ctx = document.getElementById('chartPerfTerbaik');
        if (!ctx) return;
        if (this.charts.perf) this.charts.perf.destroy();

        var trips = Trip.trips || [];
        var sortedTrips = trips.slice().sort(function(a, b) { return Utils.calcProfit(b) - Utils.calcProfit(a); }).slice(0, 5);

        var labels = sortedTrips.map(function(t) { return t.nama; });
        var data = sortedTrips.map(function(t) { return Utils.calcProfit(t) / 1000000; });
        var colors = data.map(function(v) { return v >= 0 ? '#1D9E75' : '#E24B4A'; });

        this.charts.perf = new Chart(ctx, {
            type: 'bar',
            data: { labels: labels, datasets: [{ label: 'Profit (jt)', data: data, backgroundColor: colors }] },
            options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } } }
        });
    }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    App.init();

    if (document.getElementById('login-page')) {
        Auth.checkLogin();
    }
});
