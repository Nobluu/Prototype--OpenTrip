/**
 * Trip Management Module - Full API Integration
 */
const Trip = {
    trips: [],
    notifs: [],
    biayas: {},
    nextId: 9,
    currentEditId: null,
    deleteTargetId: null,
    isLoading: false,
    loadError: null, // Track if last load failed

    DEFAULT_TRIPS: [
        {id:1,nama:'Raja Ampat Snorkeling',tanggal:'2026-06-20',lokasi:'Raja Ampat, Papua',kuota:25,peserta:22,pendapatan:27500000,biaya:{transport:8000000,akomodasi:6000000,konsumsi:3500000,guide:2500000,lainnya:1000000},status:'tersedia',approval_status:'approved'},
        {id:2,nama:'Labuan Bajo Komodo',tanggal:'2026-06-25',lokasi:'Labuan Bajo, NTT',kuota:30,peserta:28,pendapatan:42000000,biaya:{transport:12000000,akomodasi:10000000,konsumsi:6000000,guide:4000000,lainnya:2000000},status:'tersedia',approval_status:'approved'},
        {id:3,nama:'Bromo Sunrise Trek',tanggal:'2026-06-28',lokasi:'Probolinggo, Jawa Timur',kuota:20,peserta:18,pendapatan:18000000,biaya:{transport:4000000,akomodasi:3500000,konsumsi:2500000,guide:2000000,lainnya:900000},status:'tersedia',approval_status:'approved'},
        {id:4,nama:'Wakatobi Diving',tanggal:'2026-07-05',lokasi:'Wakatobi, Sulawesi Tenggara',kuota:20,peserta:15,pendapatan:18000000,biaya:{transport:4000000,akomodasi:3500000,konsumsi:2500000,guide:2000000,lainnya:1200000},status:'tersedia',approval_status:'approved'},
        {id:5,nama:'Lombok Sasak Culture',tanggal:'2026-07-02',lokasi:'Lombok, NTB',kuota:18,peserta:16,pendapatan:19200000,biaya:{transport:5000000,akomodasi:4000000,konsumsi:2500000,guide:2000000,lainnya:1000000},status:'selesai',approval_status:'approved'},
        {id:6,nama:'Bunaken Dive Expedition',tanggal:'2026-07-10',lokasi:'Bunaken, Sulawesi Utara',kuota:15,peserta:12,pendapatan:14400000,biaya:{transport:3000000,akomodasi:2800000,konsumsi:1800000,guide:1500000,lainnya:800000},status:'tersedia',approval_status:'approved'},
        {id:7,nama:'Tana Toraja Heritage',tanggal:'2026-07-15',lokasi:'Tana Toraja, Sulawesi Selatan',kuota:20,peserta:17,pendapatan:20400000,biaya:{transport:5000000,akomodasi:4000000,konsumsi:2500000,guide:2000000,lainnya:1100000},status:'tersedia',approval_status:'approved'},
        {id:8,nama:'Derawan Island Hopping',tanggal:'2026-07-20',lokasi:'Derawan, Kalimantan Timur',kuota:16,peserta:14,pendapatan:19600000,biaya:{transport:5500000,akomodasi:4500000,konsumsi:2500000,guide:1500000,lainnya:800000},status:'hampir_penuh',approval_status:'approved'},
    ],

    async init() {
        // Load data
        await this.loadFromAPI();
        await this.loadNotifications();
        this.checkPastTrips();
        this.bindEvents();
        this.updateArchiveCount();
        // Start checking for pending actions (24 hr reminder)
        this.startPendingChecker();
    },

    // Update archive count badge in header
    updateArchiveCount() {
        const archivedTrips = this.trips.filter(t => t.status === 'selesai').length;
        const badge = document.getElementById('archiveCount');
        const countNum = document.getElementById('archiveCountNum');

        if (badge && countNum) {
            if (archivedTrips > 0) {
                badge.style.display = 'inline-flex';
                countNum.textContent = archivedTrips;
            } else {
                badge.style.display = 'none';
            }
        }
    },

    async loadFromAPI() {
        try {
            this.isLoading = true;
            const role = Auth.getRole();
            const tripParams = role === 'manager' ? { approval_status: 'approved' } : {};
            const response = await api.getTrips(tripParams);
            if (response.success && response.data && response.data.length > 0) {
                this.trips = response.data.map(t => ({
                    id: t.id,
                    nama: t.nama,
                    tanggal: t.tanggal,
                    lokasi: t.lokasi,
                    kuota: t.kuota,
                    peserta: t.peserta,
                    pendapatan: parseFloat(t.pendapatan) || 0,
                    biaya: typeof t.biaya === 'string' ? JSON.parse(t.biaya) : (t.biaya || {}),
                    status: t.status,
                    approval_status: t.approval_status || 'approved'
                }));
                this.saveLocal();
                this.loadError = null;
            } else {
                // API returned empty, use localStorage or default
                this.loadFromLocalStorage();
            }
        } catch (error) {
            console.log('API failed, using localStorage/default:', error.message);
            // API failed, use localStorage or default
            this.loadFromLocalStorage();
            this.loadError = error;
        }
        this.isLoading = false;
    },

    loadFromLocalStorage() {
        const stored = localStorage.getItem(Config.STORAGE_KEYS.TRIPS);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.length > 0) {
                    this.trips = parsed;
                    return;
                }
            } catch (e) {
                console.log('Failed to parse localStorage');
            }
        }
        // Use default data
        this.trips = [...this.DEFAULT_TRIPS];
        this.saveLocal();
    },

    async retryLoad() {
        try {
            this.loadError = null;
            await this.loadFromAPI();
            this.updateArchiveCount();

            // Re-render current page
            if (typeof App !== 'undefined' && App.currentPage) {
                App.navigateTo(App.currentPage);
            } else {
                // Force dashboard render
                if (typeof Dashboard !== 'undefined') Dashboard.render();
                if (typeof Laporan !== 'undefined') Laporan.init();
            }

            Toast.show('Data berhasil dimuat ulang!', 'success');
        } catch (error) {
            this.loadError = error;
            Toast.show('Gagal memuat data. Periksa koneksi Anda.', 'error');
        }
    },

    async loadNotifications() {
        try {
            const response = await api.getNotifications();
            if (response.success && response.data && response.data.length > 0) {
                this.notifs = response.data.map(n => ({
                    id: n.id,
                    type: n.type,
                    icon: n.icon,
                    title: n.title,
                    desc: n.description,
                    time: this.formatNotifTime(n.createdAt),
                    createdAt: n.createdAt,
                    read: n.is_read,
                    tripId: n.trip_id,
                    isPending: false // Will be set by checkPendingActions
                }));
                this.checkPendingActions();
            } else {
                this.loadNotifsFromLocalStorage();
            }
        } catch (error) {
            console.log('Failed to load notifications from API:', error);
            this.loadNotifsFromLocalStorage();
        }
    },

    // Check for pending actions (notifikasi > 24 jam belum dibaca)
    checkPendingActions() {
        if (!this.notifs || this.notifs.length === 0) return;

        const now = new Date();
        const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000; // 24 hours in ms

        let pendingCount = 0;

        this.notifs.forEach(n => {
            if (n.read) {
                n.isPending = false;
                return;
            }

            // Check if notification is older than 24 hours
            const createdAt = new Date(n.createdAt);
            const age = now - createdAt;

            if (age >= TWENTY_FOUR_HOURS) {
                n.isPending = true;
                pendingCount++;
            } else {
                n.isPending = false;
            }
        });

        // Update badge with pending count
        this.updatePendingBadge(pendingCount);
    },

    // Update pending action badge
    updatePendingBadge(count) {
        const sidebarBadge = document.getElementById('notifBadge');
        if (sidebarBadge) {
            const totalUnread = this.notifs.filter(n => !n.read).length;
            if (count > 0) {
                sidebarBadge.textContent = totalUnread;
                sidebarBadge.style.background = 'var(--orange)';
                sidebarBadge.title = count + ' notifikasi Pending Action';
            } else {
                sidebarBadge.textContent = totalUnread;
                sidebarBadge.style.background = '';
                sidebarBadge.title = '';
            }
        }
    },

    // Get all pending action notifications
    getPendingActions() {
        return this.notifs.filter(n => n.isPending);
    },

    // Check for pending actions periodically (every minute)
    startPendingChecker: function() {
        var self = this;
        // Check immediately
        self.checkPendingActions();

        // Then check every minute
        setInterval(function() {
            self.checkPendingActions();
            // Re-render notifications page if visible
            if (typeof Notifikasi !== 'undefined') {
                Notifikasi.render();
            }
        }, 60000); // 1 minute
    },

    loadNotifsFromLocalStorage() {
        const stored = localStorage.getItem(Config.STORAGE_KEYS.NOTIFS);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (parsed.length > 0) {
                    this.notifs = parsed;
                    return;
                }
            } catch {}
        }
        this.notifs = [];
    },

    checkPastTrips() {
        // Skip checkPastTrips entirely - let backend handle auto-updating status
        // This prevents duplicate notifications from being created
        // The backend (/api/trips) already auto-updates past trips to 'selesai'
        return;

        /* Old logic - disabled to prevent duplicate notifications
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        this.trips.forEach(async (trip) => {
            // Skip if already marked as 'selesai' in database
            if (trip.status === 'selesai') return;

            const tripDate = new Date(trip.tanggal);
            tripDate.setHours(0, 0, 0, 0);

            // Only mark as selesai if trip date has passed
            if (tripDate < today) {
                // Backend handles duplicate check, so we can safely call
                await this.createNotification({
                    type: 'green',
                    icon: 'ti-check',
                    title: 'Trip Selesai - ' + trip.nama,
                    description: 'Trip ke ' + trip.lokasi + ' telah selesai.',
                    trip_id: trip.id
                });
            }
        });
        */
    },

    formatNotifTime(dateStr) {
        if (!dateStr) return 'Baru saja';
        const date = new Date(dateStr);
        const now = new Date();
        const diff = Math.floor((now - date) / 1000);
        if (diff < 60) return 'Baru saja';
        if (diff < 3600) return Math.floor(diff / 60) + ' menit lalu';
        if (diff < 86400) return Math.floor(diff / 3600) + ' jam lalu';
        return Math.floor(diff / 86400) + ' hari lalu';
    },

    // Save trips and notifications to localStorage
    saveLocal() {
        localStorage.setItem(Config.STORAGE_KEYS.TRIPS, JSON.stringify(this.trips));
        localStorage.setItem(Config.STORAGE_KEYS.NOTIFS, JSON.stringify(this.notifs));
        localStorage.setItem(Config.STORAGE_KEYS.NEXT_ID, this.nextId.toString());
    },

    // Reload trips from localStorage (useful after navigating between pages)
    reload() {
        const savedTrips = localStorage.getItem(Config.STORAGE_KEYS.TRIPS);
        if (savedTrips) {
            const parsed = JSON.parse(savedTrips);
            if (parsed.length > 0) {
                this.trips = parsed;
                return true;
            }
        }
        return false;
    },

    // Reload notifications from localStorage
    reloadNotifications() {
        const savedNotifs = localStorage.getItem(Config.STORAGE_KEYS.NOTIFS);
        if (savedNotifs) {
            try {
                const parsed = JSON.parse(savedNotifs);
                if (parsed.length > 0) {
                    this.notifs = parsed;
                    return;
                }
            } catch {}
        }
    },

    bindEvents() {
        ['f_biaya_transport','f_biaya_akomodasi','f_biaya_konsumsi','f_biaya_guide','f_biaya_lainnya'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', () => this.updateBiayaPreview());
        });
        // Auto-update status dropdown based on capacity
        const pesertaEl = document.getElementById('f_peserta');
        const kuotaEl = document.getElementById('f_kuota');
        if (pesertaEl) pesertaEl.addEventListener('input', () => this.updateStatusPreview());
        if (kuotaEl) kuotaEl.addEventListener('input', () => this.updateStatusPreview());
    },

    updateBiayaPreview() {
        const total = ['f_biaya_transport','f_biaya_akomodasi','f_biaya_konsumsi','f_biaya_guide','f_biaya_lainnya']
            .reduce((sum, id) => sum + (parseInt(document.getElementById(id)?.value) || 0), 0);
        const preview = document.getElementById('f_total_biaya_preview');
        if (preview) preview.textContent = 'Rp ' + total.toLocaleString('id-ID');
    },

    updateStatusPreview() {
        // Preview what the auto-calculated status will be
        const peserta = parseInt(document.getElementById('f_peserta')?.value) || 0;
        const kuota = parseInt(document.getElementById('f_kuota')?.value) || 1;
        const fillPercent = kuota > 0 ? peserta / kuota : 0;
        let status = 'tersedia';
        if (fillPercent >= 1) status = 'penuh';
        else if (fillPercent >= 0.9) status = 'hampir_penuh';

        const statusSelect = document.getElementById('f_status');
        if (statusSelect) {
            statusSelect.value = status;
        }
    },

    openModal(mode, data) {
        Modal.open('modalTrip');
        const titleEl = document.getElementById('modalTripTitle');
        const btnTextEl = document.getElementById('tripSaveBtnText');
        const role = Auth.getRole();

        // Update title and button based on role and mode
        if (titleEl) {
            if (role === 'admin') {
                titleEl.textContent = mode === 'edit' ? 'Edit Trip' : 'Ajukan Trip Baru';
            } else {
                titleEl.textContent = mode === 'edit' ? 'Edit Trip' : 'Tambah Trip Baru';
            }
        }

        if (btnTextEl) {
            if (role === 'admin') {
                btnTextEl.textContent = mode === 'edit' ? 'Update & Ajukan' : 'Ajukan';
            } else {
                btnTextEl.textContent = 'Simpan';
            }
        }

        if (mode === 'edit' && data) {
            document.getElementById('f_id').value = data.id;
            document.getElementById('f_nama').value = data.nama;
            document.getElementById('f_lokasi').value = data.lokasi;
            document.getElementById('f_tanggal').value = data.tanggal;
            document.getElementById('f_kuota').value = data.kuota;
            document.getElementById('f_peserta').value = data.peserta;
            document.getElementById('f_pendapatan').value = data.pendapatan;
            const biaya = data.biaya || {};
            document.getElementById('f_biaya_transport').value = biaya.transport || 0;
            document.getElementById('f_biaya_akomodasi').value = biaya.akomodasi || 0;
            document.getElementById('f_biaya_konsumsi').value = biaya.konsumsi || 0;
            document.getElementById('f_biaya_guide').value = biaya.guide || 0;
            document.getElementById('f_biaya_lainnya').value = biaya.lainnya || 0;
            document.getElementById('f_status').value = data.status;
            this.currentEditId = data.id;
        } else {
            ['f_nama','f_lokasi','f_tanggal','f_kuota','f_peserta','f_pendapatan'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
            ['f_biaya_transport','f_biaya_akomodasi','f_biaya_konsumsi','f_biaya_guide','f_biaya_lainnya'].forEach(id => { const el = document.getElementById(id); if (el) el.value = '0'; });
            const statusEl = document.getElementById('f_status');
            if (statusEl) statusEl.value = 'tersedia';
            this.currentEditId = null;
        }
        this.updateBiayaPreview();
        // Only auto-update status for new trips (add mode), not for edit
        if (!this.currentEditId) {
            this.updateStatusPreview();
        }
    },

    validate() {
        let ok = true;
        [{id:'f_nama',err:'e_nama',msg:'Nama trip harus diisi'},{id:'f_lokasi',err:'e_lokasi',msg:'Lokasi harus diisi'},{id:'f_tanggal',err:'e_tanggal',msg:'Tanggal harus diisi'}].forEach(f => {
            const input = document.getElementById(f.id);
            const errEl = document.getElementById(f.err);
            if (!input?.value.trim()) { input?.classList.add('input-error'); errEl?.classList.add('show'); if (errEl) errEl.textContent = f.msg; ok = false; }
            else { input?.classList.remove('input-error'); errEl?.classList.remove('show'); }
        });
        const kuota = parseInt(document.getElementById('f_kuota')?.value);
        if (!kuota || kuota <= 0) { document.getElementById('f_kuota')?.classList.add('input-error'); document.getElementById('e_kuota')?.classList.add('show'); ok = false; }
        const peserta = parseInt(document.getElementById('f_peserta')?.value) || 0;
        if (peserta > kuota) { document.getElementById('f_peserta')?.classList.add('input-error'); document.getElementById('e_peserta')?.classList.add('show'); document.getElementById('e_peserta').textContent = 'Jumlah peserta tidak boleh melebihi kuota'; ok = false; }
        return ok;
    },

    async save() {
        if (!this.validate()) return;
        const role = Auth.getRole();
        const biaya = { transport: parseInt(document.getElementById('f_biaya_transport')?.value) || 0, akomodasi: parseInt(document.getElementById('f_biaya_akomodasi')?.value) || 0, konsumsi: parseInt(document.getElementById('f_biaya_konsumsi')?.value) || 0, guide: parseInt(document.getElementById('f_biaya_guide')?.value) || 0, lainnya: parseInt(document.getElementById('f_biaya_lainnya')?.value) || 0 };
        const peserta = parseInt(document.getElementById('f_peserta')?.value) || 0;
        const kuota = parseInt(document.getElementById('f_kuota')?.value) || 1;

        // Auto-calculate status based on capacity
        let status = 'tersedia';
        const fillPercent = peserta / kuota;
        if (fillPercent >= 1) status = 'penuh';
        else if (fillPercent >= 0.9) status = 'hampir_penuh';

        const tripData = { nama: document.getElementById('f_nama').value.trim(), lokasi: document.getElementById('f_lokasi').value.trim(), tanggal: document.getElementById('f_tanggal').value, kuota: parseInt(document.getElementById('f_kuota').value), peserta: peserta, pendapatan: parseInt(document.getElementById('f_pendapatan').value) || 0, biaya: biaya, status: status };
        try {
            if (this.currentEditId) {
                var updatePayload = { ...tripData };
                if (role === 'admin') {
                    updatePayload.approval_status = 'pending';
                    updatePayload.submitted_at = new Date().toISOString();
                }
                const response = await api.updateTrip(this.currentEditId, updatePayload);
                if (response.success) {
                    const idx = this.trips.findIndex(t => t.id === this.currentEditId);
                    if (idx !== -1) this.trips[idx] = { ...this.trips[idx], ...updatePayload };
                    if (role === 'admin') {
                        Toast.show('Trip berhasil diupdate dan menunggu approval manager!', 'success');
                    } else {
                        Toast.show('Trip berhasil diperbarui!', 'success');
                    }
                    await this.checkCapacityNotification(this.trips[idx]);
                }
            } else {
                const response = await api.createTrip(tripData);
                if (response.success) {
                    const newTrip = { ...tripData, id: response.data.id, approval_status: 'pending' };
                    this.trips.unshift(newTrip);
                    if (role === 'admin') {
                        Toast.show('Trip berhasil diajukan untuk approval manager!', 'success');
                    } else {
                        Toast.show('Trip baru berhasil ditambahkan!', 'success');
                    }
                    await this.createNotification({ type: 'blue', icon: 'ti-calendar-plus', title: 'Trip Baru Ditambahkan - ' + newTrip.nama, description: 'Trip ke ' + newTrip.lokasi + ' dijadwalkan ' + newTrip.tanggal + '.', trip_id: newTrip.id });
                }
            }
            Modal.close('modalTrip');
            if (typeof Dashboard !== 'undefined') Dashboard.render();
            if (typeof Laporan !== 'undefined') Laporan.init();
        } catch (error) {
            Toast.show('Gagal menyimpan trip: ' + error.message, 'error');
        }
    },

    async checkCapacityNotification(trip) {
        // Backend handles duplicate check
        const fillPercent = trip.peserta / trip.kuota;
        if (fillPercent >= 1) {
            await this.createNotification({ type: 'red', icon: 'ti-users', title: 'Kuota Penuh - ' + trip.nama, description: trip.peserta + '/' + trip.kuota + ' peserta terdaftar. Trip ini tidak dapat menerima pendaftaran baru.', trip_id: trip.id });
        } else if (fillPercent >= 0.9) {
            await this.createNotification({ type: 'orange', icon: 'ti-alert-circle', title: 'Hampir Penuh - ' + trip.nama, description: trip.peserta + '/' + trip.kuota + ' peserta (' + Math.round(fillPercent * 100) + '%). Sisa ' + (trip.kuota - trip.peserta) + ' kursi tersedia.', trip_id: trip.id });
        }
    },

    async createNotification(data) {
        // Safety check: don't create if too many notifications already exist
        if (this.notifs.length > 50) {
            console.log('Too many notifications, skipping...');
            return;
        }

        // Check if already exists locally
        const existsLocally = this.notifs.some(n => n.tripId === data.trip_id && n.title === data.title);
        if (existsLocally) {
            return;
        }

        // Call API to create notification (backend handles duplicates too)
        try {
            const response = await api.createNotification(data);
            if (response.success && !response.duplicate) {
                // New notification created, add to local array
                this.notifs.unshift({
                    id: response.data.id,
                    type: data.type,
                    icon: data.icon,
                    title: data.title,
                    desc: data.description,
                    time: 'Baru saja',
                    read: false,
                    tripId: data.trip_id
                });
            }
        } catch (error) {
            console.log('Failed to create notification:', error);
        }
    },

    openDeleteModal(id) {
        this.deleteTargetId = id;
        const trip = this.trips.find(t => t.id === id);
        const namaEl = document.getElementById('hapusNama');
        if (namaEl) namaEl.textContent = trip.nama;
        Modal.open('modalHapus');
    },

    async confirmDelete() {
        if (!this.deleteTargetId) return;

        const deleteId = this.deleteTargetId;

        // Try to delete from API/database first
        let apiSuccess = false;
        try {
            const response = await api.deleteTrip(deleteId);
            apiSuccess = response.success;
        } catch (error) {
            console.log('API delete failed:', error);
        }

        // Always remove from local array
        this.trips = this.trips.filter(t => t.id !== deleteId);
        this.saveLocal();

        // Re-render table if on Manajemen page
        if (typeof Trip !== 'undefined' && Trip.renderTable) {
            Trip.renderTable(this.trips);
        }

        if (typeof Dashboard !== 'undefined') Dashboard.render();
        if (typeof Laporan !== 'undefined') Laporan.init();

        if (apiSuccess) {
            Toast.show('Trip berhasil dihapus!', 'success');
        } else {
            Toast.show('Trip dihapus secara lokal (API gagal)', 'warning');
        }

        this.deleteTargetId = null;
        Modal.close('modalHapus');
    },

    filter() {
        const search = (document.getElementById('searchTrip')?.value || '').toLowerCase();
        const status = document.getElementById('filterStatus')?.value || 'aktif';
        const lokasi = document.getElementById('filterLokasi')?.value || '';
        const filtered = this.trips.filter(t => {
            const matchSearch = t.nama.toLowerCase().includes(search) || t.lokasi.toLowerCase().includes(search);
            const matchLokasi = !lokasi || t.lokasi.includes(lokasi);

            // Handle "aktif" - show all non-completed trips
            if (status === 'aktif') {
                return matchSearch && matchLokasi && t.status !== 'selesai';
            }
            // Handle "arsip" - show only completed trips
            if (status === 'arsip') {
                return matchSearch && matchLokasi && t.status === 'selesai';
            }
            // Handle specific status filters
            const matchStatus = t.status === status;
            return matchSearch && matchStatus && matchLokasi;
        });
        this.renderTable(filtered);

        // Update page title based on filter
        this.updatePageTitle(status);
    },

    // Update page title/breadcrumb based on selected filter
    updatePageTitle(status) {
        const breadcrumb = document.querySelector('#page-manajemen .page-breadcrumb');
        if (!breadcrumb) return;

        const titles = {
            'aktif': 'Kelola semua jadwal dan data trip',
            'tersedia': 'Trip yang masih tersedia',
            'hampir_penuh': 'Trip hampir penuh',
            'penuh': 'Trip yang sudah penuh',
            'arsip': 'Trip yang sudah selesai'
        };
        breadcrumb.textContent = titles[status] || titles['aktif'];
    },

    // Open detail laporan modal for a trip
    openDetail(tripId) {
        const trip = this.trips.find(t => t.id === tripId);
        if (!trip) {
            Toast.show('Trip tidak ditemukan', 'error');
            return;
        }

        const biaya = trip.biaya || {};
        const totalBiaya = Utils.calcTotalBiaya(trip);
        const profit = trip.pendapatan - totalBiaya;
        const margin = trip.pendapatan > 0 ? (profit / trip.pendapatan * 100).toFixed(1) : 0;
        const isLoss = profit < 0;
        const kapasitasPercent = trip.kuota > 0 ? (trip.peserta / trip.kuota * 100).toFixed(0) : 0;

        // Update title
        document.getElementById('detailTitle').textContent = 'Detail Laporan: ' + trip.nama;

        // Render detail content
        const detailBody = document.getElementById('detailBody');
        detailBody.innerHTML = `
            <!-- Header -->
            <div class="detail-header">
                <div class="detail-trip-name">${trip.nama}</div>
                <div class="detail-meta">
                    <span><i class="ti ti-calendar"></i> ${Utils.formatDate(trip.tanggal)}</span>
                    <span><i class="ti ti-map-pin"></i> ${trip.lokasi}</span>
                    <span><i class="ti ti-users"></i> ${trip.peserta}/${trip.kuota} peserta (${kapasitasPercent}%)</span>
                </div>
            </div>

            <!-- Quick Stats -->
            <div class="detail-stats">
                <div class="detail-stat-card">
                    <div class="detail-stat-label">Total Pemasukan</div>
                    <div class="detail-stat-value pos">${Utils.formatRupiah(trip.pendapatan)}</div>
                </div>
                <div class="detail-stat-card">
                    <div class="detail-stat-label">Total Biaya</div>
                    <div class="detail-stat-value neg">${Utils.formatRupiah(totalBiaya)}</div>
                </div>
                <div class="detail-stat-card">
                    <div class="detail-stat-label">Profit/Loss</div>
                    <div class="detail-stat-value ${isLoss ? 'neg' : 'pos'}">${Utils.formatRupiah(profit)}</div>
                </div>
            </div>

            <!-- Rincian Biaya -->
            <div class="detail-section-title"><i class="ti ti-wallet"></i> Rincian Biaya Operasional</div>
            <table class="detail-cost-table">
                <thead>
                    <tr>
                        <th>Jenis Biaya</th>
                        <th style="text-align:right">Nominal</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Transportasi</td>
                        <td>${Utils.formatRupiah(biaya.transport || 0)}</td>
                    </tr>
                    <tr>
                        <td>Akomodasi</td>
                        <td>${Utils.formatRupiah(biaya.akomodasi || 0)}</td>
                    </tr>
                    <tr>
                        <td>Konsumsi</td>
                        <td>${Utils.formatRupiah(biaya.konsumsi || 0)}</td>
                    </tr>
                    <tr>
                        <td>Guide</td>
                        <td>${Utils.formatRupiah(biaya.guide || 0)}</td>
                    </tr>
                    <tr>
                        <td>Lainnya</td>
                        <td>${Utils.formatRupiah(biaya.lainnya || 0)}</td>
                    </tr>
                    <tr class="detail-total-row">
                        <td>Total Biaya</td>
                        <td>${Utils.formatRupiah(totalBiaya)}</td>
                    </tr>
                </tbody>
            </table>

            <!-- Summary -->
            <div class="detail-summary">
                <div class="detail-summary-row">
                    <span>Total Pendapatan</span>
                    <span>${Utils.formatRupiah(trip.pendapatan)}</span>
                </div>
                <div class="detail-summary-row">
                    <span>Total Biaya Operasional</span>
                    <span style="color:var(--red)">-${Utils.formatRupiah(totalBiaya)}</span>
                </div>
                <div class="detail-summary-row ${isLoss ? 'profit-neg' : 'profit-pos'}">
                    <span>Profit/Loss</span>
                    <span>
                        ${isLoss ? '<i class="ti ti-alert-triangle" style="margin-right:6px;"></i>' : '<i class="ti ti-check" style="margin-right:6px;"></i>'}
                        ${Utils.formatRupiah(profit)} (${margin}%)
                    </span>
                </div>
            </div>

            ${isLoss ? `
            <div class="detail-warning">
                <i class="ti ti-alert-triangle"></i>
                Trip ini mengalami kerugian. Segera evaluasi biaya operasional atau pertimbangkan penyesuaian harga.
            </div>
            ` : ''}
        `;

        // Set up export button
        const exportBtn = document.getElementById('detailExportBtn');
        exportBtn.onclick = () => Export.exportTripPDF(trip);

        // Open modal
        Modal.open('modalDetail');
    },

    renderTable(data) {
        const tbody = document.getElementById('tripTableBody');
        const emptyEl = document.getElementById('emptyTrip');
        const errorEl = document.getElementById('manajemenTableError');
        const containerEl = document.getElementById('manajemenTableContainer');
        const role = Auth.getRole();

        // Show error state if load failed and no data
        if (this.loadError && (!this.trips || this.trips.length === 0)) {
            if (errorEl) errorEl.style.display = 'block';
            if (containerEl) containerEl.style.display = 'none';
            if (emptyEl) emptyEl.style.display = 'none';
            return;
        }

        // Hide error state
        if (errorEl) errorEl.style.display = 'none';
        if (containerEl) containerEl.style.display = 'block';

        if (!data || !data.length) { if (tbody) tbody.innerHTML = ''; if (emptyEl) emptyEl.style.display = 'block'; return; }
        if (emptyEl) emptyEl.style.display = 'none';
        if (!tbody) return;

        // Filter based on role
        if (role === 'manager') {
            // Manager hanya lihat approved trips di manajemen
            data = data.filter(t => t.approval_status === 'approved');
        }

        tbody.innerHTML = data.map((t, i) => {
            const fillPercent = t.peserta / t.kuota * 100;
            const fillColor = fillPercent > 90 ? 'var(--red)' : fillPercent > 70 ? 'var(--orange)' : 'var(--teal)';

            // Approval status badge
            let approvalBadge = '';
            if (role === 'admin') {
                const statusClass = t.approval_status === 'approved' ? 'badge-success' :
                                   t.approval_status === 'rejected' ? 'badge-danger' : 'badge-warning';
                const statusText = t.approval_status === 'approved' ? 'Approved' :
                                  t.approval_status === 'rejected' ? 'Ditolak' : 'Pending';
                approvalBadge = '<span class="badge ' + statusClass + '">' + statusText + '</span>';
            }

            // Action buttons based on role
            let actions = '';
            if (role === 'admin' && t.approval_status !== 'approved') {
                actions = '<button class="btn btn-sm" onclick="Trip.openDetail(' + t.id + ')" title="Detail"><i class="ti ti-file-search"></i></button>' +
                          '<button class="btn btn-sm" onclick="Trip.openModal(\'edit\', Trip.trips.find(x=>x.id===' + t.id + '))" title="Edit"><i class="ti ti-edit"></i></button>' +
                          '<button class="btn btn-sm btn-danger" onclick="Trip.openDeleteModal(' + t.id + ')" title="Hapus"><i class="ti ti-trash"></i></button>';
            } else if (role === 'manager') {
                actions = '<button class="btn btn-sm" onclick="Trip.openDetail(' + t.id + ')" title="Detail"><i class="ti ti-file-search"></i></button>';
            } else {
                actions = '<button class="btn btn-sm" onclick="Trip.openDetail(' + t.id + ')" title="Detail"><i class="ti ti-file-search"></i></button>' +
                          '<button class="btn btn-sm" onclick="Trip.openModal(\'edit\', Trip.trips.find(x=>x.id===' + t.id + '))" title="Edit"><i class="ti ti-edit"></i></button>' +
                          '<button class="btn btn-sm btn-danger" onclick="Trip.openDeleteModal(' + t.id + ')" title="Hapus"><i class="ti ti-trash"></i></button>';
            }

            return '<tr><td>' + (i + 1) + '</td><td class="td-bold" style="cursor:pointer;color:var(--blue-mid);" onclick="Trip.openDetail(' + t.id + ')">' + t.nama + ' <i class="ti ti-file-search" style="font-size:12px;opacity:0.6;" title="Lihat Detail Laporan"></i></td><td>' + Utils.formatDate(t.tanggal) + '</td><td>' + t.lokasi + '</td><td>' + t.kuota + '</td><td>' + t.peserta + '</td><td><div class="progress-wrap"><div class="progress-bar-bg"><div class="progress-bar" style="width:' + fillPercent + '%;background:' + fillColor + '"></div></div></div></td><td>' + Utils.getStatusBadge(t.status) + '</td><td>' + approvalBadge + '</td><td style="text-align:center">' + actions + '</td></tr>';
        }).join('');
    }
};
