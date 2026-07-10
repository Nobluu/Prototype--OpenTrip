/**
 * Notifikasi Module - Full API Integration
 */
const Notifikasi = {
    async render() {
        const list = document.getElementById('notifList');
        if (!list) return;

        await Trip.loadNotifications();

        if (Trip.notifs.length === 0) {
            list.innerHTML = `
                <div style="text-align:center;padding:40px;color:#888;">
                    <i class="ti ti-bell-off" style="font-size:48px;margin-bottom:10px;display:block;"></i>
                    <p>Tidak ada notifikasi</p>
                </div>
            `;
            return;
        }

        list.innerHTML = Trip.notifs.map(n => `
            <div class="notif-item ${n.read ? '' : 'notif-unread'}" onclick="Notifikasi.markRead(${n.id})">
                <div class="notif-icon" style="background:var(--${n.type}-light);color:var(--${n.type})">
                    <i class="ti ${n.icon}"></i>
                </div>
                <div class="notif-body">
                    <div class="notif-title">${n.title}</div>
                    <div class="notif-desc">${n.desc}</div>
                    <div class="notif-time">${n.time}</div>
                </div>
            </div>
        `).join('');

        this.updateBadge();
    },

    updateBadge() {
        const unreadCount = Trip.notifs.filter(n => !n.read).length;
        const badge = document.getElementById('notifBadge');
        const countEl = document.getElementById('notifCount');

        if (badge) badge.textContent = unreadCount;
        if (countEl) countEl.textContent = `${unreadCount} notifikasi belum dibaca`;
    },

    async markRead(id) {
        try {
            await api.markNotifRead(id);
            // Update local state
            const n = Trip.notifs.find(n => n.id === id);
            if (n) {
                n.read = true;
            }
            this.render();
            Toast.show('Notifikasi ditandai sudah dibaca', 'success');
        } catch (error) {
            Toast.show('Gagal menandai notifikasi', 'error');
        }
    },

    async markAllRead() {
        try {
            await api.markAllRead();
            // Update local state
            Trip.notifs.forEach(n => n.read = true);
            this.render();
            Toast.show('Semua notifikasi ditandai sudah dibaca!', 'success');
        } catch (error) {
            Toast.show('Gagal menandai semua notifikasi', 'error');
        }
    }
};
