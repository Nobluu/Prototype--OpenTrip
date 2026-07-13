/**
 * Dashboard Module - Working Version
 */
var Dashboard = {
    charts: {},
    init: async function() {
        try {
            await Trip.init();
            this.render();
        } catch (error) {
            console.error('Dashboard init error:', error);
            this.render();
        }
    },

    render: function() {
        if (typeof Trip !== 'undefined' && Trip.reload) Trip.reload();
        this.renderStats();
        this.renderTable();
        this.renderDestinations();
        this.renderNotifs();
        this.renderCharts();
        this.updateNotifBadge();
    },

    renderStats: function() {
        var container = document.getElementById('statsGrid');
        if (!container) return;

        var allTrips = Trip.trips || [];
        var totalPemasukan = 0;
        var totalBiaya = 0;
        var totalPeserta = 0;

        for (var i = 0; i < allTrips.length; i++) {
            var t = allTrips[i];
            totalPemasukan += parseFloat(t.pendapatan) || 0;
            var biaya = t.biaya || {};
            var biayaVals = Object.values(biaya);
            for (var j = 0; j < biayaVals.length; j++) {
                totalBiaya += parseFloat(biayaVals[j]) || 0;
            }
            totalPeserta += parseInt(t.peserta) || 0;
        }

        var totalProfit = totalPemasukan - totalBiaya;
        var totalTrip = allTrips.length;
        var activeTrip = 0;
        for (var k = 0; k < allTrips.length; k++) {
            if (allTrips[k].status !== 'selesai') activeTrip++;
        }

        var profitWarning = totalProfit < 0 ? '<i class="ti ti-alert-triangle" style="font-size:14px;color:var(--red);margin-right:6px;"></i>' : '';
        var profitClass = totalProfit < 0 ? 'neg' : 'pos';
        var statRed = totalProfit < 0 ? 'stat-red' : 'stat-green';
        var siRed = totalProfit < 0 ? 'si-red' : 'si-green';
        var trendDown = totalProfit < 0 ? 'down' : 'up';
        var profitLabel = totalProfit < 0 ? 'Rugi' : 'Untung';

        container.innerHTML =
            '<div class="stat-card stat-blue"><div class="stat-header"><div class="stat-label">Total Trip</div><div class="stat-icon si-blue"><i class="ti ti-route"></i></div></div><div class="stat-value">' + totalTrip + '</div><div class="stat-change up"><i class="ti ti-route"></i> ' + activeTrip + ' aktif</div></div>' +
            '<div class="stat-card stat-teal"><div class="stat-header"><div class="stat-label">Total Peserta</div><div class="stat-icon si-teal"><i class="ti ti-users"></i></div></div><div class="stat-value">' + totalPeserta + '</div><div class="stat-change up"><i class="ti ti-users"></i> Total</div></div>' +
            '<div class="stat-card stat-amber"><div class="stat-header"><div class="stat-label">Total Pemasukan</div><div class="stat-icon si-amber"><i class="ti ti-coin"></i></div></div><div class="stat-value">' + Utils.formatRupiah(totalPemasukan) + '</div><div class="stat-change up"><i class="ti ti-trending-up"></i> ' + allTrips.length + ' trip</div></div>' +
            '<div class="stat-card ' + statRed + '"><div class="stat-header"><div class="stat-label">Total Profit</div><div class="stat-icon ' + siRed + '"><i class="ti ti-chart-line"></i></div></div><div class="stat-value ' + profitClass + '">' + profitWarning + Utils.formatRupiah(totalProfit) + '</div><div class="stat-change ' + trendDown + '"><i class="ti ti-trending-' + trendDown + '"></i> ' + profitLabel + '</div></div>';

        var dateEl = document.getElementById('dashDate');
        if (dateEl) dateEl.textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    },

    renderTable: function() {
        var tbody = document.getElementById('dashTableBody');
        var errorEl = document.getElementById('dashTableError');
        var containerEl = document.getElementById('dashTableContainer');

        if (Trip.loadError && (!Trip.trips || Trip.trips.length === 0)) {
            if (errorEl) errorEl.style.display = 'block';
            if (containerEl) containerEl.style.display = 'none';
            return;
        }

        if (errorEl) errorEl.style.display = 'none';
        if (containerEl) containerEl.style.display = 'block';

        if (!tbody || !Trip.trips) return;

        var activeTrips = [];
        for (var i = 0; i < Trip.trips.length; i++) {
            if (Trip.trips[i].status !== 'selesai') activeTrips.push(Trip.trips[i]);
        }

        if (activeTrips.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#888;padding:20px;">Tidak ada trip aktif saat ini</td></tr>';
            return;
        }

        var html = '';
        for (var i = 0; i < Math.min(5, activeTrips.length); i++) {
            var t = activeTrips[i];
            var profit = Utils.calcProfit(t);
            html += '<tr onclick="Trip.openDetail(' + t.id + ')" style="cursor:pointer;">' +
                '<td class="td-bold" style="color:var(--blue-mid);">' + t.nama + ' <i class="ti ti-external-link" style="font-size:11px;opacity:0.5;"></i></td>' +
                '<td>' + Utils.formatDate(t.tanggal) + '</td>' +
                '<td>' + t.lokasi + '</td>' +
                '<td>' + t.peserta + '/' + t.kuota + '</td>' +
                '<td>' + Utils.formatProfit(profit) + '</td>' +
                '<td>' + Utils.getStatusBadge(t.status) + '</td>' +
                '</tr>';
        }
        tbody.innerHTML = html;
    },

    renderDestinations: function() {
        var container = document.getElementById('destBars');
        var allTrips = Trip.trips || [];
        if (!container || allTrips.length === 0) return;

        var destMap = {};
        for (var i = 0; i < allTrips.length; i++) {
            var loc = allTrips[i].lokasi.split(',')[0];
            if (!destMap[loc]) destMap[loc] = 0;
            destMap[loc] += parseInt(allTrips[i].peserta) || 0;
        }

        var dests = [];
        for (var loc in destMap) {
            dests.push({ name: loc, peserta: destMap[loc] });
        }
        dests.sort(function(a, b) { return b.peserta - a.peserta; });
        dests = dests.slice(0, 5);

        var max = 1;
        for (var i = 0; i < dests.length; i++) {
            if (dests[i].peserta > max) max = dests[i].peserta;
        }

        var html = '';
        for (var i = 0; i < dests.length; i++) {
            var d = dests[i];
            var width = (d.peserta / max * 100).toFixed(1);
            html += '<div class="dest-item">' +
                '<div class="dest-meta"><span class="dest-name">' + d.name + '</span><span class="dest-num">' + d.peserta + ' peserta</span></div>' +
                '<div class="progress-wrap"><div class="progress-bar-bg"><div class="progress-bar" style="width:' + width + '%;background:var(--blue-mid);"></div></div></div>' +
                '</div>';
        }
        container.innerHTML = html;
    },

    renderNotifs: function() {
        var container = document.getElementById('dashNotifList');
        if (!container) return;

        Trip.loadNotifications();

        if (!Trip.notifs || Trip.notifs.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:#888;padding:20px;">Belum ada notifikasi</p>';
            return;
        }

        var html = '';
        var count = Math.min(3, Trip.notifs.length);
        for (var i = 0; i < count; i++) {
            var n = Trip.notifs[i];
            var unreadClass = n.read ? '' : 'notif-unread';
            var pendingBadge = n.isPending ? '<span class="pending-badge">&#9203; Pending</span>' : '';

            html += '<div class="notif-item ' + unreadClass + '">' +
                '<div class="notif-icon" style="background:var(--' + n.type + '-light);color:var(--' + n.type + ')">' +
                '<i class="ti ' + n.icon + '"></i>' +
                '</div>' +
                '<div class="notif-body">' +
                '<div class="notif-title">' + n.title + ' ' + pendingBadge + '</div>' +
                '<div class="notif-desc">' + n.desc + '</div>' +
                '<div class="notif-time">' + n.time + '</div>' +
                '</div>' +
                '</div>';
        }
        container.innerHTML = html;
    },

    updateNotifBadge: function() {
        var badge = document.getElementById('notifBadge');
        var unreadCount = 0;
        var pendingCount = 0;

        if (Trip.notifs) {
            for (var i = 0; i < Trip.notifs.length; i++) {
                if (!Trip.notifs[i].read) {
                    unreadCount++;
                    if (Trip.notifs[i].isPending) pendingCount++;
                }
            }
        }

        if (badge) {
            badge.textContent = unreadCount;
            if (pendingCount > 0) {
                badge.style.background = 'var(--orange)';
                badge.title = pendingCount + ' Pending Action';
            } else {
                badge.style.background = '';
                badge.title = '';
            }
        }
    },

    renderCharts: function() {
        var allTrips = Trip.trips || [];
        if (allTrips.length === 0) return;

        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        // Chart 1: Bar Chart
        var ctxBar = document.getElementById('chartBar');
        if (ctxBar) {
            if (this.charts.bar) this.charts.bar.destroy();

            var dataPemasukan = [];
            var dataBiaya = [];
            for (var mi = 0; mi < months.length; mi++) {
                var monthTrips = allTrips.filter(function(t) { return new Date(t.tanggal).getMonth() === mi; });
                var totP = 0, totB = 0;
                for (var ti = 0; ti < monthTrips.length; ti++) {
                    totP += parseFloat(monthTrips[ti].pendapatan) || 0;
                    var biaya = monthTrips[ti].biaya || {};
                    var biayaVals = Object.values(biaya);
                    for (var bi = 0; bi < biayaVals.length; bi++) {
                        totB += parseFloat(biayaVals[bi]) || 0;
                    }
                }
                dataPemasukan.push(totP / 1000000);
                dataBiaya.push(totB / 1000000);
            }
            var dataProfit = dataPemasukan.map(function(p, i) { return p - dataBiaya[i]; });

            this.charts.bar = new Chart(ctxBar, {
                type: 'bar',
                data: {
                    labels: months,
                    datasets: [
                        { label: 'Pemasukan', data: dataPemasukan, backgroundColor: '#185FA5' },
                        { label: 'Biaya', data: dataBiaya, backgroundColor: '#1D9E75' },
                        { label: 'Profit', data: dataProfit, backgroundColor: '#E24B4A' }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } }
                }
            });
        }

        // Chart 2: Line Chart
        var ctxTren = document.getElementById('chartTrenProfit');
        if (ctxTren) {
            if (this.charts.tren) this.charts.tren.destroy();

            var profitData = [];
            for (var mi = 0; mi < months.length; mi++) {
                var monthTrips = allTrips.filter(function(t) { return new Date(t.tanggal).getMonth() === mi; });
                var totP = 0;
                for (var ti = 0; ti < monthTrips.length; ti++) {
                    totP += Utils.calcProfit(monthTrips[ti]) / 1000000;
                }
                profitData.push(totP);
            }

            this.charts.tren = new Chart(ctxTren, {
                type: 'line',
                data: {
                    labels: months,
                    datasets: [{
                        label: 'Profit (jt)',
                        data: profitData,
                        borderColor: '#1D9E75',
                        backgroundColor: 'rgba(29,158,117,0.1)',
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
        }

        // Chart 3: Doughnut
        var ctxDist = document.getElementById('chartDistribusi');
        if (ctxDist) {
            if (this.charts.dist) this.charts.dist.destroy();

            var sortedTrips = allTrips.slice().sort(function(a, b) {
                return (parseFloat(b.pendapatan) || 0) - (parseFloat(a.pendapatan) || 0);
            }).slice(0, 5);

            this.charts.dist = new Chart(ctxDist, {
                type: 'doughnut',
                data: {
                    labels: sortedTrips.map(function(t) { return t.nama; }),
                    datasets: [{
                        data: sortedTrips.map(function(t) { return (parseFloat(t.pendapatan) || 0) / 1000000; }),
                        backgroundColor: ['#185FA5', '#1D9E75', '#BA7517', '#E24B4A', '#888780']
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } }
                }
            });
        }
    }
};
