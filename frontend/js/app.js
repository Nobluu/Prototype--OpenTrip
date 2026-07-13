/**
 * Main App Module
 */
var App = {
    init: function() {
        this.bindEvents();
        this.loadLoginStats();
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


    loadLoginStats: async function() {
        var totalTripEl = document.getElementById('loginStatTrip');
        var totalPesertaEl = document.getElementById('loginStatPeserta');
        var totalPemasukanEl = document.getElementById('loginStatPemasukan');

        if (!totalTripEl || !totalPesertaEl || !totalPemasukanEl) return;

        try {
            var response = await api.getDashboardStats();
            var stats = response && response.data ? response.data : {};

            totalTripEl.textContent = Number(stats.totalTrip || 0).toLocaleString('id-ID');
            totalPesertaEl.textContent = Number(stats.totalPeserta || 0).toLocaleString('id-ID');
            totalPemasukanEl.textContent = 'Rp ' + Math.round(Number(stats.totalPemasukan || 0)).toLocaleString('id-ID');
        } catch (error) {
            console.error('Gagal memuat statistik login:', error);
        }
    },
    // Initialize dashboard with role-based menu
    initDashboard: function() {
        var sidebar = document.getElementById('sidebarNav');
        var mainApp = document.getElementById('main-app');

        if (!mainApp) return;

        var role = Auth.getRole();
        var user = Auth.getUser() || {};

        // Update user info
        var userName = document.getElementById('userName');
        var userRole = document.getElementById('userRoleBadge');
        var userAvatar = document.getElementById('userAvatar');

        if (userName) userName.textContent = user.name || role;
        if (userRole) userRole.textContent = role === 'manager' ? 'Manager' : 'Admin Operasional';
        if (userAvatar) userAvatar.textContent = role === 'manager' ? 'M' : 'A';

        // Generate menu based on role
        if (sidebar) {
            sidebar.innerHTML = this.getMenuHTML(role);
        }

        // Show/hide admin-only elements
        this.toggleAdminElements(role);

        if (role === 'manager' && typeof Approval !== 'undefined') {
            Approval.refreshPendingBadge();
        }

        // Navigate to dashboard by default
        this.navigateTo('dashboard');
    },

    // Toggle admin-only elements visibility
    toggleAdminElements: function(role) {
        // Hide admin-only buttons for managers
        var adminBtns = document.querySelectorAll('.admin-only-btn');
        for (var i = 0; i < adminBtns.length; i++) {
            if (role === 'manager') {
                adminBtns[i].style.display = 'none';
            } else {
                adminBtns[i].style.display = '';
            }
        }
    },

    // Get menu HTML based on role
    getMenuHTML: function(role) {
        var html = '';

        if (role === 'manager') {
            // Manager Menu - Full access + Approval
            html += '<div class="nav-section">' +
                '<div class="nav-section-label">Utama</div>' +
                '<a href="#" class="nav-item" data-page="dashboard"><i class="ti ti-layout-dashboard"></i> Dashboard</a>' +
                '<a href="#" class="nav-item" data-page="approval"><i class="ti ti-checks"></i> Approval Trip <span class="nav-badge" id="pendingBadge" style="display:none">0</span></a>' +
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
        this.currentPage = page;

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
            pages[j].style.display = 'none';
        }
        var targetPage = document.getElementById('page-' + page);
        if (targetPage) {
            targetPage.classList.add('active');
            targetPage.style.display = 'block';
        }

        // Initialize and render page content
        if (page === 'dashboard') {
            if (typeof Dashboard !== 'undefined') Dashboard.init();
        }
        else if (page === 'manajemen') {
            if (typeof Trip !== 'undefined') {
                Trip.init().then(function() {
                    Trip.renderTable(Trip.trips);
                });
            }
            if (typeof Laporan !== 'undefined') Laporan.init();
        }
        else if (page === 'approval' && typeof Approval !== 'undefined') {
            Approval.loadPending();
            // Also reload Trip data for Manager to see updated status
            if (typeof Trip !== 'undefined') {
                Trip.init().then(function() {
                    Trip.renderTable(Trip.trips);
                });
            }
        }
        else if (page === 'laporan' && typeof Laporan !== 'undefined') Laporan.init();
        else if (page === 'analisis' && typeof Analisis !== 'undefined') Analisis.render();
        else if (page === 'notifikasi' && typeof Notifikasi !== 'undefined') Notifikasi.render();
    }
};

/**
 * Approval Module (Manager Only)
 */
var Approval = {
    currentTripId: null,
    pendingTrips: [],
    approvedTrips: [],

    setPendingBadge: function(count) {
        var badge = document.getElementById('pendingBadge');
        if (!badge) return;

        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'inline';
        } else {
            badge.style.display = 'none';
        }
    },

    refreshPendingBadge: async function() {
        try {
            var response = await api.getPendingApprovals();
            var count = typeof response.count === 'number'
                ? response.count
                : ((response.data && response.data.length) || 0);
            this.setPendingBadge(count);
        } catch (error) {
            console.error('Gagal memuat jumlah pending approval:', error);
        }
    },

    loadPending: async function() {
        try {
            // Get pending trips
            var pendingRes = await api.getPendingApprovals();
            this.pendingTrips = pendingRes.data || [];

            // Get all approved trips
            var allRes = await api.getTrips();
            this.approvedTrips = (allRes.data || []).filter(function(t) { return t.approval_status === 'approved'; });

            this.setPendingBadge(this.pendingTrips.length);

            // Render stats
            this.renderStats();

            // Render lists
            this.renderPendingList();
            this.renderApprovedList();
        } catch (error) {
            Toast.show('Gagal memuat approval: ' + error.message, 'error');
        }
    },

    renderStats: function() {
        var container = document.getElementById('approvalStats');
        if (!container) return;

        container.innerHTML =
            '<div class="stat-card">' +
                '<div class="stat-icon" style="background:rgba(186,117,23,.15);color:#BA7517"><i class="ti ti-clock"></i></div>' +
                '<div class="stat-content">' +
                    '<div class="stat-value">' + this.pendingTrips.length + '</div>' +
                    '<div class="stat-label">Menunggu Approval</div>' +
                '</div>' +
            '</div>' +
            '<div class="stat-card">' +
                '<div class="stat-icon" style="background:rgba(29,158,117,.15);color:#1D9E75"><i class="ti ti-check"></i></div>' +
                '<div class="stat-content">' +
                    '<div class="stat-value">' + this.approvedTrips.length + '</div>' +
                    '<div class="stat-label">Sudah Di-approve</div>' +
                '</div>' +
            '</div>';
    },

    renderPendingList: function() {
        var container = document.getElementById('approvalList');
        if (!container) return;

        if (this.pendingTrips.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="ti ti-checks"></i><p>Tidak ada trip yang menunggu approval</p></div>';
            return;
        }

        var html = '<div class="table-responsive"><table><thead><tr><th>Nama Trip</th><th>Tanggal</th><th>Lokasi</th><th>Kuota</th><th>Pendapatan</th><th>Aksi</th></tr></thead><tbody>';
        for (var i = 0; i < this.pendingTrips.length; i++) {
            var trip = this.pendingTrips[i];
            html += '<tr>' +
                '<td><strong>' + trip.nama + '</strong></td>' +
                '<td>' + Utils.formatDate(trip.tanggal) + '</td>' +
                '<td>' + trip.lokasi + '</td>' +
                '<td>' + trip.kuota + ' orang</td>' +
                '<td>' + Utils.formatRupiah(trip.pendapatan) + '</td>' +
                '<td>' +
                    '<button class="btn btn-sm btn-success" onclick="Approval.approve(' + trip.id + ')"><i class="ti ti-check"></i> Approve</button>' +
                    '<button class="btn btn-sm btn-danger" onclick="Approval.openReject(' + trip.id + ')"><i class="ti ti-x"></i> Tolak</button>' +
                '</td>' +
            '</tr>';
        }
        html += '</tbody></table></div>';
        container.innerHTML = html;
    },

    renderApprovedList: function() {
        var container = document.getElementById('approvedList');
        if (!container) return;

        if (this.approvedTrips.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="ti ti-list"></i><p>Belum ada trip yang di-approve</p></div>';
            return;
        }

        var html = '<div class="table-responsive"><table><thead><tr><th>Nama Trip</th><th>Tanggal</th><th>Lokasi</th><th>Peserta</th><th>Approved</th></tr></thead><tbody>';
        for (var i = 0; i < this.approvedTrips.length; i++) {
            var trip = this.approvedTrips[i];
            html += '<tr>' +
                '<td><strong>' + trip.nama + '</strong></td>' +
                '<td>' + Utils.formatDate(trip.tanggal) + '</td>' +
                '<td>' + trip.lokasi + '</td>' +
                '<td>' + trip.peserta + '/' + trip.kuota + '</td>' +
                '<td><span class="badge badge-success">Approved</span></td>' +
            '</tr>';
        }
        html += '</tbody></table></div>';
        container.innerHTML = html;
    },

    approve: async function(tripId) {
        if (!confirm('Approve trip ini? Trip akan muncul di dashboard.')) return;

        try {
            await api.approveTrip(tripId);
            Toast.show('Trip berhasil di-approve!', 'success');
            await this.loadPending();
        } catch (error) {
            Toast.show('Gagal approve: ' + error.message, 'error');
        }
    },

    openReject: function(tripId) {
        this.currentTripId = tripId;
        document.getElementById('rejectReason').value = '';
        Modal.open('modalReject');
    },

    confirmReject: async function() {
        var reason = document.getElementById('rejectReason').value;
        try {
            await api.rejectTrip(this.currentTripId, reason);
            Toast.show('Trip ditolak', 'warning');
            Modal.close('modalReject');
            await this.loadPending();
        } catch (error) {
            Toast.show('Gagal menolak: ' + error.message, 'error');
        }
    }
};

/**
 * Analisis Module
 */
var Analisis = {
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


