/**
 * Dashboard Module
 */
const Dashboard = {
    charts: {},

    async init() {
        await Trip.init();
        this.render();
    },

    render() {
        // Reload trips from localStorage to get latest data
        if (Trip.reload) Trip.reload();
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
        const totalPemasukan = Trip.trips.reduce((s, t) => s + t.pendapatan, 0);
        const totalProfit = Trip.trips.reduce((s, t) => s + Utils.calcProfit(t), 0);
        const totalPeserta = Trip.trips.reduce((s, t) => s + t.peserta, 0);

        container.innerHTML = `
            <div class="stat-card stat-blue"><div class="stat-header"><div class="stat-label">Total Trip</div><div class="stat-icon si-blue"><i class="ti ti-route"></i></div></div><div class="stat-value">${Trip.trips.length}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +8 dari bulan lalu</div></div>
            <div class="stat-card stat-teal"><div class="stat-header"><div class="stat-label">Total Peserta</div><div class="stat-icon si-teal"><i class="ti ti-users"></i></div></div><div class="stat-value">${totalPeserta.toLocaleString('id-ID')}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +143 dari bulan lalu</div></div>
            <div class="stat-card stat-amber"><div class="stat-header"><div class="stat-label">Total Pemasukan</div><div class="stat-icon si-amber"><i class="ti ti-coin"></i></div></div><div class="stat-value">${Utils.formatRupiah(totalPemasukan)}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +12.4% dari bulan lalu</div></div>
            <div class="stat-card stat-green"><div class="stat-header"><div class="stat-label">Total Profit</div><div class="stat-icon si-green"><i class="ti ti-chart-line"></i></div></div><div class="stat-value">${Utils.formatRupiah(totalProfit)}</div><div class="stat-change up"><i class="ti ti-trending-up"></i> +9.1% dari bulan lalu</div></div>
        `;

        document.getElementById('dashDate').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    },

    renderTable() {
        const tbody = document.getElementById('dashTableBody');
        if (!tbody) return;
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
        if (!container) return;
        const dests = [...new Set(Trip.trips.map(t => t.lokasi.split(',')[0]))].map(l => ({
            name: l,
            peserta: Trip.trips.filter(t => t.lokasi.includes(l)).reduce((s, t) => s + t.peserta, 0)
        })).sort((a, b) => b.peserta - a.peserta).slice(0, 5);
        const max = Math.max(...dests.map(d => d.peserta), 1);
        container.innerHTML = dests.map(d => `<div class="dest-item"><div class="dest-meta"><span class="dest-name">${d.name}</span><span class="dest-num">${d.peserta} peserta</span></div><div class="progress-wrap"><div class="progress-bar-bg"><div class="progress-bar" style="width:${d.peserta / max * 100}%;background:var(--blue-mid)"></div></div></div></div>`).join('');
    },

    renderNotifs() {
        const container = document.getElementById('dashNotifList');
        if (!container) return;
        container.innerHTML = Trip.notifs.slice(0, 3).map(n => `<div class="notif-item ${n.read ? '' : 'notif-unread'}"><div class="notif-icon" style="background:var(--${n.type}-light);color:var(--${n.type})"><i class="ti ${n.icon}"></i></div><div class="notif-body"><div class="notif-title">${n.title}</div><div class="notif-desc">${n.desc}</div><div class="notif-time">${n.time}</div></div></div>`).join('');
    },

    updateNotifBadge() {
        const badge = document.getElementById('notifBadge');
        const count = Trip.notifs.filter(n => !n.read).length;
        if (badge) badge.textContent = count;
        const countEl = document.getElementById('notifCount');
        if (countEl) countEl.textContent = `${count} notifikasi belum dibaca`;
    },

    renderChart() {
        const ctx = document.getElementById('chartBar');
        if (!ctx) return;
        if (this.charts.main) this.charts.main.destroy();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
        const dataPemasukan = [45, 52, 48, 61, 55, 58];
        const dataBiaya = [28, 32, 29, 38, 34, 36];
        this.charts.main = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [
                    { label: 'Pemasukan', data: dataPemasukan, backgroundColor: '#185FA5' },
                    { label: 'Biaya', data: dataBiaya, backgroundColor: '#1D9E75' },
                    { label: 'Profit', data: dataPemasukan.map((p, i) => p - dataBiaya[i]), backgroundColor: '#E24B4A' }
                ]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: v => 'Rp' + v + 'jt' } } } }
        });
    }
};
