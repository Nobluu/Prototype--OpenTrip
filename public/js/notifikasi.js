/**
 * Notifikasi Module
 */
const Notifikasi = {
    render() {
        const list = document.getElementById('notifList');
        if (!list) return;
        list.innerHTML = Trip.notifs.map(n => `
            <div class="notif-item ${n.read ? '' : 'notif-unread'}" onclick="Notifikasi.markRead(${n.id})">
                <div class="notif-icon" style="background:var(--${n.type}-light);color:var(--${n.type})">
                    <i class="ti ${n.icon}"></i>
                </div>
                <div class="notif-body">
                    <div class="notif-title">${n.title}</div>
                    <div class="notif-desc">${n.desc || n.description}</div>
                    <div class="notif-time">${n.time || ''}</div>
                </div>
            </div>
        `).join('');
        if (typeof Dashboard !== 'undefined' && Dashboard.updateNotifBadge) {
            Dashboard.updateNotifBadge();
        }
    },

    async markRead(id) {
        try {
            await fetch(`${Config.API_BASE_URL}/notifications/${id}/read`, { method: 'PUT' });
            const n = Trip.notifs.find(n => n.id === id);
            if (n) n.read = true;
            this.render();
        } catch (error) {
            console.log('Failed to mark read:', error);
        }
    },

    async markAllRead() {
        try {
            await fetch(`${Config.API_BASE_URL}/notifications/read-all`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({})
            });
            Trip.notifs.forEach(n => n.read = true);
            this.render();
            if (typeof Toast !== 'undefined') {
                Toast.show('Semua notifikasi ditandai sudah dibaca!', 'success');
            }
        } catch (error) {
            console.log('Failed to mark all read:', error);
        }
    }
};
