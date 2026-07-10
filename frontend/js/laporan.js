/**
 * Laporan Module - Fixed Chart Rendering
 */
const Laporan = {
    charts: {},
    error: null,
    initialized: false,

    applyFilter() {
        const from = document.getElementById('lapFrom')?.value || '';
        const to = document.getElementById('lapTo')?.value || '';
        const lokasi = document.getElementById('lapLokasi')?.value || '';

        // Filter all trips (including selesai) for laporan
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

        // Calculate totals
        let totalPemasukan = 0;
        let totalBiaya = 0;

        data.forEach(t => {
            totalPemasukan += (parseFloat(t.pendapatan) || 0);
            const biaya = t.biaya || {};
            Object.values(biaya).forEach(val => {
                totalBiaya += (parseFloat(val) || 0);
            });
        });

        const totalProfit = totalPemasukan - totalBiaya;
        const margin = totalPemasukan > 0 ? (totalProfit / totalPemasukan * 100).toFixed(1) : 0;

        const profitWarning = totalProfit < 0 ? '<i class="ti ti-alert-triangle" style="font-size:16px;color:var(--red);margin-right:6px;"></i>' : '';
        const profitClass = totalProfit < 0 ? 'neg' : 'pos';

        container.innerHTML = `
            <div class="stat-card stat-blue"><div class="stat-header"><div class="stat-label">Total Pemasukan</div></div><div class="stat-value" style="font-size:20px">${Utils.formatRupiah(totalPemasukan)}</div></div>
            <div class="stat-card stat-teal"><div class="stat-header"><div class="stat-label">Total Pengeluaran</div></div><div class="stat-value" style="font-size:20px">${Utils.formatRupiah(totalBiaya)}</div></div>
            <div class="stat-card ${totalProfit < 0 ? 'stat-red' : 'stat-green'}"><div class="stat-header"><div class="stat-label">Total Profit</div></div><div class="stat-value ${profitClass}" style="font-size:20px">${profitWarning}${Utils.formatRupiah(totalProfit)}</div></div>
            <div class="stat-card stat-amber"><div class="stat-header"><div class="stat-label">Margin Rata-rata</div></div><div class="stat-value" style="font-size:20px">${margin}%</div></div>
        `;
    },

    renderTable(data) {
        const tbody = document.getElementById('lapTableBody');
        if (!tbody) return;

        if (!data || data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#888;padding:20px;">Tidak ada data trip</td></tr>';
            return;
        }

        tbody.innerHTML = data.map(t => {
            const biaya = t.biaya || {};
            let biayaTotal = 0;
            Object.values(biaya).forEach(val => { biayaTotal += (parseFloat(val) || 0); });

            const pendapatan = parseFloat(t.pendapatan) || 0;
            const profit = pendapatan - biayaTotal;
            const marginTrip = pendapatan > 0 ? (profit / pendapatan * 100).toFixed(1) : 0;

            return `<tr onclick="Trip.openDetail(${t.id})" style="cursor:pointer;">
                <td class="td-bold" style="color:var(--blue-mid);">${t.nama} <i class="ti ti-external-link" style="font-size:11px;opacity:0.5;"></i></td>
                <td>${Utils.formatDate(t.tanggal)}</td>
                <td class="pos">${Utils.formatRupiah(pendapatan)}</td>
                <td class="neg">${Utils.formatRupiah(biayaTotal)}</td>
                <td>${Utils.formatProfit(profit)}</td>
                <td>${marginTrip}%</td>
            </tr>`;
        }).join('');
    },

    renderChart(data) {
        // Wait for DOM
        const ctxProfit = document.getElementById('chartLapProfit');
        const ctxDist = document.getElementById('chartLapDist');

        if (!ctxProfit || !ctxDist) {
            console.log('Chart canvas not found yet, retrying...');
            setTimeout(() => this.renderChart(data), 100);
            return;
        }

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        // Destroy old charts
        if (this.charts.profit) {
            this.charts.profit.destroy();
            this.charts.profit = null;
        }
        if (this.charts.dist) {
            this.charts.dist.destroy();
            this.charts.dist = null;
        }

        // Calculate profit per month
        const profitData = months.map((m, i) => {
            const monthTrips = data.filter(t => new Date(t.tanggal).getMonth() === i);
            return monthTrips.reduce((s, t) => {
                const pendapatan = parseFloat(t.pendapatan) || 0;
                const biaya = t.biaya || {};
                let biayaTotal = 0;
                Object.values(biaya).forEach(val => { biayaTotal += (parseFloat(val) || 0); });
                return s + (pendapatan - biayaTotal) / 1000000;
            }, 0);
        });

        // Chart 1: Trend Profit Bulanan
        this.charts.profit = new Chart(ctxProfit, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Profit (jt Rp)',
                    data: profitData,
                    borderColor: '#1D9E75',
                    backgroundColor: 'rgba(29,158,117,0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#1D9E75'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const val = context.raw;
                                return 'Profit: Rp ' + val.toFixed(1) + ' jt';
                            }
                        }
                    }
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

        // Chart 2: Distribusi Pendapatan (Top 5)
        const top5 = [...data].sort((a, b) => (parseFloat(b.pendapatan) || 0) - (parseFloat(a.pendapatan) || 0)).slice(0, 5);
        const colors = ['#185FA5', '#1D9E75', '#BA7517', '#E24B4A', '#888780', '#7C3AED'];

        this.charts.dist = new Chart(ctxDist, {
            type: 'doughnut',
            data: {
                labels: top5.map(t => t.nama),
                datasets: [{
                    data: top5.map(t => (parseFloat(t.pendapatan) || 0) / 1000000),
                    backgroundColor: colors.slice(0, Math.max(top5.length, 1))
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { boxWidth: 12, padding: 15 }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                                return context.label + ': Rp ' + context.raw.toFixed(1) + ' jt (' + percentage + '%)';
                            }
                        }
                    }
                }
            }
        });
    },

    init() {
        // Ensure trips are loaded
        if (!Trip.trips || Trip.trips.length === 0) {
            // Wait for Trip to be ready
            setTimeout(() => this.init(), 100);
            return;
        }

        // Update location filter
        const locations = [...new Set(Trip.trips.map(t => t.lokasi.split(',')[0]))];
        const lapLokasi = document.getElementById('lapLokasi');
        if (lapLokasi) lapLokasi.innerHTML = '<option value="">Semua Lokasi</option>' + locations.map(l => `<option value="${l}">${l}</option>`).join('');

        const filterLokasi = document.getElementById('filterLokasi');
        if (filterLokasi) filterLokasi.innerHTML = '<option value="">Semua Lokasi</option>' + locations.map(l => `<option value="${l}">${l}</option>`).join('');

        this.applyFilter();
        this.initialized = true;
    }
};
