/**
 * Laporan Module
 */
const Laporan = {
    charts: {},

    applyFilter() {
        const from = document.getElementById('lapFrom')?.value || '';
        const to = document.getElementById('lapTo')?.value || '';
        const lokasi = document.getElementById('lapLokasi')?.value || '';

        const filtered = Trip.trips.filter(t => {
            const matchFrom = !from || t.tanggal >= from;
            const matchTo = !to || t.tanggal <= to;
            const matchLokasi = !lokasi || t.lokasi.includes(lokasi);
            return matchFrom && matchTo && matchLokasi;
        });

        this.renderStats(filtered);
        this.renderTable(filtered);
        this.renderChart(filtered);
    },

    renderStats(data) {
        const container = document.getElementById('laporanStats');
        if (!container) return;
        const totalPemasukan = data.reduce((s, t) => s + t.pendapatan, 0);
        const totalBiaya = data.reduce((s, t) => s + Utils.calcTotalBiaya(t), 0);
        const totalProfit = totalPemasukan - totalBiaya;
        const margin = totalPemasukan > 0 ? (totalProfit / totalPemasukan * 100).toFixed(1) : 0;

        container.innerHTML = `
            <div class="stat-card stat-blue"><div class="stat-header"><div class="stat-label">Total Pemasukan</div></div><div class="stat-value" style="font-size:20px">${Utils.formatRupiah(totalPemasukan)}</div></div>
            <div class="stat-card stat-teal"><div class="stat-header"><div class="stat-label">Total Pengeluaran</div></div><div class="stat-value" style="font-size:20px">${Utils.formatRupiah(totalBiaya)}</div></div>
            <div class="stat-card stat-green"><div class="stat-header"><div class="stat-label">Total Profit</div></div><div class="stat-value" style="font-size:20px;color:var(--teal)">${Utils.formatRupiah(totalProfit)}</div></div>
            <div class="stat-card stat-amber"><div class="stat-header"><div class="stat-label">Margin Rata-rata</div></div><div class="stat-value" style="font-size:20px">${margin}%</div></div>
        `;
    },

    renderTable(data) {
        const tbody = document.getElementById('lapTableBody');
        if (!tbody) return;
        tbody.innerHTML = data.map(t => {
            const biaya = Utils.calcTotalBiaya(t);
            const profit = t.pendapatan - biaya;
            const marginTrip = t.pendapatan > 0 ? (profit / t.pendapatan * 100).toFixed(1) : 0;
            return `<tr>
                <td class="td-bold">${t.nama}</td>
                <td>${Utils.formatDate(t.tanggal)}</td>
                <td class="pos">${Utils.formatRupiah(t.pendapatan)}</td>
                <td class="neg">${Utils.formatRupiah(biaya)}</td>
                <td class="${profit >= 0 ? 'pos' : 'neg'}">${Utils.formatRupiah(profit)}</td>
                <td>${marginTrip}%</td>
            </tr>`;
        }).join('');
    },

    renderChart(data) {
        const ctxProfit = document.getElementById('chartLapProfit');
        const ctxDist = document.getElementById('chartLapDist');
        if (!ctxProfit || !ctxDist) return;

        // Monthly profit
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        if (this.charts.profit) this.charts.profit.destroy();

        const profitData = months.map((m, i) => {
            const monthTrips = data.filter(t => new Date(t.tanggal).getMonth() === i);
            return monthTrips.reduce((s, t) => s + Utils.calcProfit(t), 0) / 1000000;
        });

        this.charts.profit = new Chart(ctxProfit, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{ label: 'Profit (jt)', data: profitData, borderColor: '#1D9E75', backgroundColor: 'rgba(29,158,117,0.1)', fill: true, tension: 0.4 }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
        });

        // Distribution
        const top5 = [...data].sort((a, b) => b.pendapatan - a.pendapatan).slice(0, 5);
        if (this.charts.dist) this.charts.dist.destroy();
        this.charts.dist = new Chart(ctxDist, {
            type: 'doughnut',
            data: {
                labels: top5.map(t => t.nama),
                datasets: [{ data: top5.map(t => t.pendapatan / 1000000), backgroundColor: ['#185FA5', '#1D9E75', '#BA7517', '#E24B4A', '#888780'] }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    },

    init() {
        // Update lokasi filter
        if (typeof Trip !== 'undefined' && Trip.trips) {
            const locations = [...new Set(Trip.trips.map(t => t.lokasi.split(',')[0]))];
            const lapLokasi = document.getElementById('lapLokasi');
            if (lapLokasi) lapLokasi.innerHTML = '<option value="">Semua Lokasi</option>' + locations.map(l => `<option value="${l}">${l}</option>`).join('');

            // Update manajemen lokasi filter
            const filterLokasi = document.getElementById('filterLokasi');
            if (filterLokasi) filterLokasi.innerHTML = '<option value="">Semua Lokasi</option>' + locations.map(l => `<option value="${l}">${l}</option>`).join('');
        }

        this.applyFilter();
    }
};
