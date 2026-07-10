/**
 * Trip Management Module
 */
const Trip = {
    trips: [],
    notifs: [],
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
    DEFAULT_NOTIFS: [
        {id:1,type:'red',icon:'ti-users',title:'Kuota Penuh - Labuan Bajo Komodo',desc:'30/30 peserta terdaftar. Trip ini tidak dapat menerima pendaftaran baru.',time:'10 menit lalu',read:false,tripId:2},
        {id:2,type:'orange',icon:'ti-alert-circle',title:'Hampir Penuh - Raja Ampat Snorkeling',desc:'22/25 peserta (88%). Sisa 3 kursi tersedia.',time:'1 jam lalu',read:false,tripId:1},
        {id:3,type:'green',icon:'ti-check',title:'Laporan Selesai - Lombok Sasak Culture',desc:'Laporan keuangan trip berhasil dibuat. Profit: Rp 3.5 juta.',time:'3 jam lalu',read:false,tripId:5},
        {id:4,type:'blue',icon:'ti-calendar-plus',title:'Trip Baru Ditambahkan - Derawan Island Hopping',desc:'Trip ke Derawan, Kalimantan Timur dijadwalkan 20 Juli 2026.',time:'1 hari lalu',read:true,tripId:8},
    ],

    async init() {
        // Always try to load from API/database first
        await this.loadFromAPI();

        // Load notifications from API
        await this.loadNotifications();

        this.bindEvents();
    },

    async loadNotifications() {
        try {
            const response = await fetch(`${Config.API_BASE_URL}/notifications`);
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data && data.data.length > 0) {
                    this.notifs = data.data.map(n => ({
                        id: n.id,
                        type: n.type,
                        icon: n.icon,
                        title: n.title,
                        desc: n.description || n.desc,
                        time: 'Baru saja',
                        read: n.is_read || n.read,
                        tripId: n.trip_id || n.tripId
                    }));
                    return;
                }
            }
        } catch (error) {
            console.log('API not available, using local notifications');
        }

        // Fallback to localStorage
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
        // Use defaults only if nothing exists
        this.notifs = [...this.DEFAULT_NOTIFS];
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

        // Call API to create notification (backend handles duplicates)
        try {
            const response = await fetch(`${Config.API_BASE_URL}/notifications`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            if (result.success && !result.duplicate) {
                // New notification created, add to local array
                this.notifs.unshift({
                    id: result.data.id,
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

    async loadFromAPI() {
        try {
            const response = await fetch(`${Config.API_BASE_URL}/trips`);
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data && data.data.length > 0) {
                    this.trips = data.data.map(t => ({
                        ...t,
                        id: t._id || t.id
                    }));
                    // Save to localStorage for offline
                    this.saveLocal();
                    return true; // API success
                }
            }
            // API empty, fallback to localStorage
            console.log('API empty, trying localStorage...');
        } catch (error) {
            console.log('API failed, trying localStorage:', error);
        }

        // Fallback to localStorage
        const savedTrips = localStorage.getItem(Config.STORAGE_KEYS.TRIPS);
        if (savedTrips) {
            try {
                const parsed = JSON.parse(savedTrips);
                if (parsed.length > 0) {
                    this.trips = parsed;
                    return true;
                }
            } catch {}
        }

        // Last resort: use defaults
        this.trips = [...this.DEFAULT_TRIPS];
        return false;
    },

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
            }
        }
        // Also reload notifications from API
        this.loadNotifications();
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
        // Fallback to defaults only if nothing saved
        if (!this.notifs || this.notifs.length === 0) {
            this.notifs = [...this.DEFAULT_NOTIFS];
        }
    },

    bindEvents() {
        ['f_biaya_transport','f_biaya_akomodasi','f_biaya_konsumsi','f_biaya_guide','f_biaya_lainnya'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', () => this.updateBiayaPreview());
        });
        // Auto-update status dropdown based on capacity
        document.getElementById('f_peserta')?.addEventListener('input', () => this.updateStatusPreview());
        document.getElementById('f_kuota')?.addEventListener('input', () => this.updateStatusPreview());
    },

    updateBiayaPreview() {
        const total = ['f_biaya_transport','f_biaya_akomodasi','f_biaya_konsumsi','f_biaya_guide','f_biaya_lainnya']
            .reduce((sum, id) => sum + (parseInt(document.getElementById(id)?.value) || 0), 0);
        document.getElementById('f_total_biaya_preview').textContent = 'Rp ' + total.toLocaleString('id-ID');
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

    openModal(mode, data = null) {
        Modal.open('modalTrip');
        document.getElementById('modalTripTitle').textContent = mode === 'edit' ? 'Edit Trip' : 'Tambah Trip Baru';
        if (mode === 'edit' && data) {
            document.getElementById('f_id').value = data._id || data.id;
            document.getElementById('f_nama').value = data.nama;
            document.getElementById('f_lokasi').value = data.lokasi;
            document.getElementById('f_tanggal').value = data.tanggal;
            document.getElementById('f_kuota').value = data.kuota;
            document.getElementById('f_peserta').value = data.peserta;
            document.getElementById('f_pendapatan').value = data.pendapatan;
            document.getElementById('f_biaya_transport').value = data.biaya?.transport || 0;
            document.getElementById('f_biaya_akomodasi').value = data.biaya?.akomodasi || 0;
            document.getElementById('f_biaya_konsumsi').value = data.biaya?.konsumsi || 0;
            document.getElementById('f_biaya_guide').value = data.biaya?.guide || 0;
            document.getElementById('f_biaya_lainnya').value = data.biaya?.lainnya || 0;
            document.getElementById('f_status').value = data.status;
            this.currentEditId = data._id || data.id;
        } else {
            ['f_nama','f_lokasi','f_tanggal','f_kuota','f_peserta','f_pendapatan','f_biaya_transport','f_biaya_akomodasi','f_biaya_konsumsi','f_biaya_guide','f_biaya_lainnya'].forEach(id => document.getElementById(id).value = '');
            document.getElementById('f_status').value = 'tersedia';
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
        [{id:'f_nama',err:'e_nama'},{id:'f_lokasi',err:'e_lokasi'},{id:'f_tanggal',err:'e_tanggal'}].forEach(f => {
            const input = document.getElementById(f.id);
            const errEl = document.getElementById(f.err);
            if (!input.value.trim()) { input.classList.add('input-error'); errEl.classList.add('show'); ok = false; }
            else { input.classList.remove('input-error'); errEl.classList.remove('show'); }
        });
        const kuota = parseInt(document.getElementById('f_kuota').value);
        if (!kuota || kuota <= 0) { document.getElementById('f_kuota').classList.add('input-error'); document.getElementById('e_kuota').classList.add('show'); ok = false; }
        return ok;
    },

    async save() {
        if (!this.validate()) return;

        const biaya = {
            transport: parseInt(document.getElementById('f_biaya_transport').value) || 0,
            akomodasi: parseInt(document.getElementById('f_biaya_akomodasi').value) || 0,
            konsumsi: parseInt(document.getElementById('f_biaya_konsumsi').value) || 0,
            guide: parseInt(document.getElementById('f_biaya_guide').value) || 0,
            lainnya: parseInt(document.getElementById('f_biaya_lainnya').value) || 0
        };

        const peserta = parseInt(document.getElementById('f_peserta').value) || 0;
        const kuota = parseInt(document.getElementById('f_kuota').value);

        // Auto-calculate status based on capacity
        let status = 'tersedia';
        if (kuota > 0) {
            const fillPercent = peserta / kuota;
            if (fillPercent >= 1) status = 'penuh';
            else if (fillPercent >= 0.9) status = 'hampir_penuh';
        }

        const tripData = {
            nama: document.getElementById('f_nama').value.trim(),
            lokasi: document.getElementById('f_lokasi').value.trim(),
            tanggal: document.getElementById('f_tanggal').value,
            kuota: kuota,
            peserta: peserta,
            pendapatan: parseInt(document.getElementById('f_pendapatan').value) || 0,
            biaya: biaya,
            status: status
        };

        try {
            if (this.currentEditId) {
                // Update via API
                const response = await fetch(`${Config.API_BASE_URL}/trips/${this.currentEditId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(tripData)
                });
                const result = await response.json();
                if (result.success) {
                    // Update local data
                    const idx = this.trips.findIndex(t => (t._id || t.id) === this.currentEditId);
                    if (idx !== -1) {
                        this.trips[idx] = { ...this.trips[idx], ...result.data };
                    }
                    Toast.show('Trip berhasil diperbarui!', 'success');
                }
            } else {
                // Create via API
                const response = await fetch(`${Config.API_BASE_URL}/trips`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(tripData)
                });
                const result = await response.json();
                if (result.success) {
                    this.trips.unshift(result.data);
                    // Add notification only if not already exists for this trip
                    const tripId = result.data._id || result.data.id;
                    const alreadyNotified = this.notifs.some(n => n.tripId === tripId && n.title.includes('Trip Baru'));
                    if (!alreadyNotified) {
                        this.notifs.unshift({
                            id: Date.now(),
                            type: 'blue',
                            icon: 'ti-calendar-plus',
                            title: 'Trip Baru Ditambahkan - ' + tripData.nama,
                            desc: `Trip ke ${tripData.lokasi} dijadwalkan ${tripData.tanggal}.`,
                            time: 'Baru saja',
                            read: false,
                            tripId: tripId
                        });
                    }
                    Toast.show('Trip baru berhasil ditambahkan!', 'success');
                }
            }
            this.saveLocal();
            Modal.close('modalTrip');
            if (typeof Dashboard !== 'undefined') Dashboard.render();
        } catch (error) {
            console.error('Save error:', error);
            // Fallback to localStorage
            this.saveLocal();
            Toast.show('Data disimpan secara lokal', 'success');
            Modal.close('modalTrip');
        }
    },

    openDeleteModal(id) {
        this.deleteTargetId = id;
        const trip = this.trips.find(t => (t._id || t.id) === id);
        document.getElementById('hapusNama').textContent = trip.nama;
        Modal.open('modalHapus');
    },

    async confirmDelete() {
        if (!this.deleteTargetId) return;

        const deleteId = this.deleteTargetId;

        // Try to delete from API/database first
        let apiSuccess = false;
        try {
            const response = await fetch(`${Config.API_BASE_URL}/trips/${deleteId}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            apiSuccess = result.success;
        } catch (error) {
            console.log('API delete failed:', error);
        }

        // Always remove from local array
        this.trips = this.trips.filter(t => (t._id || t.id) !== deleteId);
        this.saveLocal();

        // Re-render Manajemen Trip table
        if (typeof Trip !== 'undefined' && Trip.renderTable) {
            Trip.renderTable(this.trips);
        }

        if (apiSuccess) {
            Toast.show('Trip berhasil dihapus!', 'success');
        } else {
            Toast.show('Trip dihapus secara lokal (API gagal)', 'warning');
        }

        this.deleteTargetId = null;
        Modal.close('modalHapus');
    },

    filter() {
        const search = document.getElementById('searchTrip')?.value.toLowerCase() || '';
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
        if (!data.length) { tbody.innerHTML = ''; emptyEl.style.display = 'block'; return; }
        emptyEl.style.display = 'none';
        tbody.innerHTML = data.map((t, i) => {
            const fillPercent = (t.peserta / t.kuota) * 100;
            const fillColor = fillPercent > 90 ? 'var(--red)' : fillPercent > 70 ? 'var(--orange)' : 'var(--teal)';
            const tripId = t._id || t.id;
            return `<tr>
                <td>${i + 1}</td>
                <td class="td-bold">${t.nama}</td>
                <td>${Utils.formatDate(t.tanggal)}</td>
                <td>${t.lokasi}</td>
                <td>${t.kuota}</td>
                <td>${t.peserta}</td>
                <td><div class="progress-wrap"><div class="progress-bar-bg"><div class="progress-bar" style="width:${fillPercent}%;background:${fillColor}"></div></div></div></td>
                <td>${Utils.getStatusBadge(t.status)}</td>
                <td style="text-align:center">
                    <button class="btn btn-sm" onclick="Trip.openModal('edit', Trip.trips.find(x=>(x._id||x.id)==='${tripId}'))"><i class="ti ti-edit"></i></button>
                    <button class="btn btn-sm btn-danger" onclick="Trip.openDeleteModal('${tripId}')"><i class="ti ti-trash"></i></button>
                </td>
            </tr>`;
        }).join('');
    },

    reset() {
        if (confirm('Yakin reset semua data?')) {
            this.trips = [...this.DEFAULT_TRIPS];
            this.notifs = [...this.DEFAULT_NOTIFS];
            this.nextId = 9;
            this.saveLocal();
            if (typeof Dashboard !== 'undefined') Dashboard.render();
            Toast.show('Data berhasil di-reset!', 'success');
        }
    }
};
