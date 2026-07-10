/**
 * Dashboard Module - Full API Integration
 */
const Dashboard = {
    charts: {},
    stats: {},
    monthlyData: [],
    categoriesData: [],

    async init() {
        try {
            await Trip.init();
            await this.loadData();
            this.render();
        } catch (error) {
            console.error('Dashboard init error:', error);
        }
    },

    async loadData() {
        try {
            // Load dashboard stats
            const statsRes = await api.getDashboardStats();
            if (statsRes.success) {
                this.stats = statsRes.data;
            }

            // Load monthly data
            const monthlyRes = await api.getDashboardMonthly();
            if (monthlyRes.success) {
                this.monthlyData = monthlyRes.data;
            }

            // Load categories
            const catRes = await api.getDashboardCategories();
            if (catRes.success) {
                this.categoriesData = catRes.data;
            }
        } catch (error) {
            console.log('Failed to load dashboard data:', error);
        }
    },

    render() {
        // Reload data from localStorage to get latest
        if (typeof Trip !== 'undefined' && Trip.reload) Trip.reload();
        this.renderStats();
        this.renderTable();
        this.renderDestinations();
        this.renderNotifs();
        this.renderChart();
        this.updateNotifBadge();
    },

    renderStats() {
        const container = document.getElementById('statsGrid');
        if (!container) return;

        const totalPemasukan = this.stats.totalPemasukan || (Trip.trips ? Trip.trips.reduce((s, t) => s + t.pendapatan, 0) : 0);
        const totalProfit = this.stats.totalProfit || (Trip.trips ? Trip.trips.reduce((s, t) => s + Utils.calcProfit(t), 0) : 0);
        const totalPeserta = this.stats.totalPeserta || (Trip.trips ? Trip.trips.reduce((s, t) => s + t.peserta, 0) : 0);
        const totalTrip = this.stats.totalTrip || (Trip.trips ? Trip.trips.length : 0);

        container.innerHTML = `
            <div class="stat-card stat-blue"><div class="stat-header"><div class="stat-label">Total Trip</div><div class="stat-icon si-blue"><i class="ti ti-route"></i></div></div><div class="stat-value">${totalTrip}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +8 dari bulan lalu</div></div>
            <div class="stat-card stat-teal"><div class="stat-header"><div class="stat-label">Total Peserta</div><div class="stat-icon si-teal"><i class="ti ti-users"></i></div></div><div class="stat-value">${totalPeserta.toLocaleString('id-ID')}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +143 dari bulan lalu</div></div>
            <div class="stat-card stat-amber"><div class="stat-header"><div class="stat-label">Total Pemasukan</div><div class="stat-icon si-amber"><i class="ti ti-coin"></i></div></div><div class="stat-value">${Utils.formatRupiah(totalPemasukan)}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +12.4% dari bulan lalu</div></div>
            <div class="stat-card stat-green"><div class="stat-header"><div class="stat-label">Total Profit</div><div class="stat-icon si-green"><i class="ti ti-chart-line"></i></div></div><div class="stat-value">${Utils.formatRupiah(totalProfit)}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +9.1% dari bulan lalu</div></div>
        `;

        const dateEl = document.getElementById('dashDate');
        if (dateEl) dateEl.textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    },

    renderTable() {
        const tbody = document.getElementById('dashTableBody');
        if (!tbody || !Trip.trips) return;
        tbody.innerHTML = Trip.trips.slice(0, 5).map(t => {
            const profit = Utils.calcProfit(t);
            return `<tr>
                <td class="td-bold">${t.nama}</td>
                <td>${Utils.formatDate(t.tanggal)}</td>
                <td>${t.lokasi}</td>
                <td>${t.peserta}/${t.kuota}</td>
                <td class="${profit >= 0 ? 'pos' : 'neg'}">${Utils.formatRupiah(profit)}</td>
                <td>${Utils.getStatusBadge(t.status)}</td>
            </tr>`;
        }).join('');
    },

    renderDestinations() {
        const container = document.getElementById('destBars');
        if (!container || !Trip.trips) return;
        const dests = [...new Set(Trip.trips.map(t => t.lokasi.split(',')[0]))].map(l => ({
            name: l,
            peserta: Trip.trips.filter(t => t.lokasi.includes(l)).reduce((s, t) => s + t.peserta, 0)
        })).sort((a, b) => b.peserta - a.peserta).slice(0, 5);
        const max = Math.max(...dests.map(d => d.peserta), 1);
        container.innerHTML = dests.map(d => `<div class="dest-item"><div class="dest-meta"><span class="dest-name">${d.name}</span><span class="dest-num">${d.peserta} peserta</span></div><div class="progress-wrap"><div class="progress-bar-bg"><div class="progress-bar" style="width:${d.peserta / max * 100}%;background:var(--blue-mid)"></div></div></div></div>`).join('');
    },

    async renderNotifs() {
        const container = document.getElementById('dashNotifList');
        if (!container) return;

        await Trip.loadNotifications();

        if (Trip.notifs.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:#888;padding:20px;">Belum ada notifikasi</p>';
            return;
        }

        container.innerHTML = Trip.notifs.slice(0, 3).map(n => `<div class="notif-item ${n.read ? '' : 'notif-unread'}"><div class="notif-icon" style="background:var(--${n.type}-light);color:var(--${n.type})"><i class="ti ${n.icon}"></i></div><div class="notif-body"><div class="notif-title">${n.title}</div><div class="notif-desc">${n.desc}</div><div class="notif-time">${n.time}</div></div></div>`).join('');
    },

    updateNotifBadge() {
        const badge = document.getElementById('notifBadge');
        const unreadCount = Trip.notifs ? Trip.notifs.filter(n => !n.read).length : 0;
        if (badge) badge.textContent = unreadCount;
        const countEl = document.getElementById('notifCount');
        if (countEl) countEl.textContent = `${unreadCount} notifikasi belum dibaca`;
    },

    renderChart() {
        const ctx = document.getElementById('chartBar');
        if (!ctx) return;
        if (this.charts.main) this.charts.main.destroy();

        // Use monthly data from API if available
        const labels = this.monthlyData.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
        const values = this.monthlyData.values || [45, 52, 48, 61, 55, 58];

        // For now use mock data for income/expense/profit
        const dataPemasukan = labels.map(() => Math.floor(Math.random() * 20) + 40);
        const dataBiaya = dataPemasukan.map(p => Math.floor(p * 0.6));
        const dataProfit = dataPemasukan.map((p, i) => p - dataBiaya[i]);

        this.charts.main = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    { label: 'Pemasukan', data: dataPemasukan, backgroundColor: '#185FA5' },
                    { label: 'Biaya', data: dataBiaya, backgroundColor: '#1D9E75' },
                    { label: 'Profit', data: dataProfit, backgroundColor: '#E24B4A' }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: v => 'Rp' + v + 'jt'
                        }
                    }
                }
            }
        });
    }
};
