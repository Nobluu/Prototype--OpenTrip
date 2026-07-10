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

    DEFAULT_TRIPS: [
        {id:1,nama:'Raja Ampat Snorkeling',tanggal:'2026-06-20',lokasi:'Raja Ampat, Papua',kuota:25,peserta:22,pendapatan:22000000,biaya:{transport:7000000,akomodasi:5000000,konsumsi:3000000,guide:2000000,lainnya:800000},status:'tersedia'},
        {id:2,nama:'Labuan Bajo Komodo',tanggal:'2026-06-25',lokasi:'Labuan Bajo, NTT',kuota:30,peserta:30,pendapatan:36000000,biaya:{transport:10000000,akomodasi:9000000,konsumsi:5000000,guide:3500000,lainnya:1700000},status:'penuh'},
        {id:3,nama:'Bromo Sunrise Trek',tanggal:'2026-06-28',lokasi:'Probolinggo, Jawa Timur',kuota:20,peserta:15,pendapatan:15000000,biaya:{transport:4000000,akomodasi:3500000,konsumsi:2500000,guide:2000000,lainnya:900000},status:'tersedia'},
        {id:4,nama:'Wakatobi Diving',tanggal:'2026-07-05',lokasi:'Wakatobi, Sulawesi Tenggara',kuota:20,peserta:8,pendapatan:9600000,biaya:{transport:3500000,akomodasi:2800000,konsumsi:1800000,guide:1500000,lainnya:800000},status:'tersedia'},
        {id:5,nama:'Lombok Sasak Culture',tanggal:'2026-07-02',lokasi:'Lombok, NTB',kuota:18,peserta:18,pendapatan:18000000,biaya:{transport:5000000,akomodasi:4000000,konsumsi:2500000,guide:2000000,lainnya:1000000},status:'selesai'},
        {id:6,nama:'Bunaken Dive Expedition',tanggal:'2026-07-10',lokasi:'Bunaken, Sulawesi Utara',kuota:15,peserta:5,pendapatan:7500000,biaya:{transport:2000000,akomodasi:1800000,konsumsi:1200000,guide:800000,lainnya:400000},status:'tersedia'},
        {id:7,nama:'Tana Toraja Heritage',tanggal:'2026-07-15',lokasi:'Tana Toraja, Sulawesi Selatan',kuota:20,peserta:12,pendapatan:16000000,biaya:{transport:4500000,akomodasi:4000000,konsumsi:2200000,guide:1700000,lainnya:800000},status:'tersedia'},
        {id:8,nama:'Derawan Island Hopping',tanggal:'2026-07-20',lokasi:'Derawan, Kalimantan Timur',kuota:16,peserta:14,pendapatan:19200000,biaya:{transport:5500000,akomodasi:4500000,konsumsi:2500000,guide:1500000,lainnya:800000},status:'hampir_penuh'},
    ],

    async init() {
        // Always try API first, fallback to localStorage
        await this.loadFromAPI();
        await this.loadNotifications();
        this.checkPastTrips();
        this.bindEvents();
    },

    async loadFromAPI() {
        try {
            this.isLoading = true;
            const response = await api.getTrips();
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
                    status: t.status
                }));
                this.saveLocal();
            } else {
                this.loadFromLocalStorage();
            }
        } catch (error) {
            console.log('API failed, trying localStorage:', error);
            this.loadFromLocalStorage();
        }
        this.isLoading = false;
    },

    loadFromLocalStorage() {
        const stored = localStorage.getItem(Config.STORAGE_KEYS.TRIPS);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (parsed.length > 0) {
                    this.trips = parsed;
                    return;
                }
            } catch {}
        }
        this.trips = [...this.DEFAULT_TRIPS];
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
                    read: n.is_read,
                    tripId: n.trip_id
                }));
            } else {
                this.loadNotifsFromLocalStorage();
            }
        } catch (error) {
            console.log('Failed to load notifications from API:', error);
            this.loadNotifsFromLocalStorage();
        }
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
        if (titleEl) titleEl.textContent = mode === 'edit' ? 'Edit Trip' : 'Tambah Trip Baru';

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

    async save_() {
        if (!this.validate()) return;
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
                const response = await api.updateTrip(this.currentEditId, tripData);
                if (response.success) {
                    const idx = this.trips.findIndex(t => t.id === this.currentEditId);
                    if (idx !== -1) this.trips[idx] = { ...this.trips[idx], ...tripData };
                    Toast.show('Trip berhasil diperbarui!', 'success');
                    await this.checkCapacityNotification(this.trips[idx]);
                }
            } else {
                const response = await api.createTrip(tripData);
                if (response.success) {
                    const newTrip = { ...tripData, id: response.data.id };
                    this.trips.unshift(newTrip);
                    Toast.show('Trip baru berhasil ditambahkan!', 'success');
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

    save() { return this.save_(); },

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
        const status = document.getElementById('filterStatus')?.value || '';
        const lokasi = document.getElementById('filterLokasi')?.value || '';
        const filtered = this.trips.filter(t => {
            const matchSearch = t.nama.toLowerCase().includes(search) || t.lokasi.toLowerCase().includes(search);
            const matchStatus = !status || t.status === status;
            const matchLokasi = !lokasi || t.lokasi.includes(lokasi);
            return matchSearch && matchStatus && matchLokasi;
        });
        this.renderTable(filtered);
    },

    renderTable(data) {
        const tbody = document.getElementById('tripTableBody');
        const emptyEl = document.getElementById('emptyTrip');
        if (!data.length) { if (tbody) tbody.innerHTML = ''; if (emptyEl) emptyEl.style.display = 'block'; return; }
        if (emptyEl) emptyEl.style.display = 'none';
        if (!tbody) return;
        tbody.innerHTML = data.map((t, i) => {
            const fillPercent = t.peserta / t.kuota * 100;
            const fillColor = fillPercent > 90 ? 'var(--red)' : fillPercent > 70 ? 'var(--orange)' : 'var(--teal)';
            return '<tr><td>' + (i + 1) + '</td><td class="td-bold">' + t.nama + '</td><td>' + Utils.formatDate(t.tanggal) + '</td><td>' + t.lokasi + '</td><td>' + t.kuota + '</td><td>' + t.peserta + '</td><td><div class="progress-wrap"><div class="progress-bar-bg"><div class="progress-bar" style="width:' + fillPercent + '%;background:' + fillColor + '"></div></div></div></td><td>' + Utils.getStatusBadge(t.status) + '</td><td style="text-align:center"><button class="btn btn-sm" onclick="Trip.openModal(\'edit\', Trip.trips.find(x=>x.id===' + t.id + '))"><i class="ti ti-edit"></i></button> <button class="btn btn-sm btn-danger" onclick="Trip.openDeleteModal(' + t.id + ')"><i class="ti ti-trash"></i></button></td></tr>';
        }).join('');
    }
};
