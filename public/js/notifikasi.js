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
                    <div class="notif-desc">${n.desc}</div>
                    <div class="notif-time">${n.time}</div>
                </div>
            </div>
        `).join('');
        Dashboard.updateNotifBadge();
    },

    markRead(id) {
        const n = Trip.notifs.find(n => n.id === id);
        if (n) { n.read = true; Trip.save(); this.render(); }
    },

    markAllRead() {
        Trip.notifs.forEach(n => n.read = true);
        Trip.save();
        this.render();
        Toast.show('Semua notifikasi ditandai sudah dibaca!', 'success');
    }
};
