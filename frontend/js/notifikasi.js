/**
 * Notifikasi Module - Working Version
 */
const Notifikasi = {
    render: function() {
        var list = document.getElementById('notifList');
        if (!list) return;

        Trip.loadNotifications();

        if (!Trip.notifs || Trip.notifs.length === 0) {
            list.innerHTML = '<div style="text-align:center;padding:40px;color:#888;"><i class="ti ti-bell-off" style="font-size:48px;margin-bottom:10px;display:block;"></i><p>Tidak ada notifikasi</p></div>';
            return;
        }

        var html = '';
        for (var i = 0; i < Trip.notifs.length; i++) {
            var n = Trip.notifs[i];
            var unreadClass = n.read ? '' : 'notif-unread';
            var pendingBadge = n.isPending ? '<span class="pending-badge">&#9203; Pending Action</span>' : '';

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
        list.innerHTML = html;

        this.updateBadge();
    },

    updateBadge: function() {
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

        var badge = document.getElementById('notifBadge');
        var countEl = document.getElementById('notifCount');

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

        if (countEl) {
            countEl.textContent = unreadCount + ' notifikasi belum dibaca';
        }
    },

    markRead: function(id) {
        for (var i = 0; i < Trip.notifs.length; i++) {
            if (Trip.notifs[i].id === id) {
                Trip.notifs[i].read = true;
                Trip.notifs[i].isPending = false;
                break;
            }
        }
        api.markNotifRead(id).then(function() {
            Notifikasi.render();
            Toast.show('Notifikasi ditandai sudah dibaca', 'success');
        }).catch(function() {
            Notifikasi.render();
            Toast.show('Notifikasi ditandai sudah dibaca (offline)', 'info');
        });
    },

    markAllRead: function() {
        for (var i = 0; i < Trip.notifs.length; i++) {
            Trip.notifs[i].read = true;
            Trip.notifs[i].isPending = false;
        }
        api.markAllRead().then(function() {
            Notifikasi.render();
            Toast.show('Semua notifikasi ditandai sudah dibaca!', 'success');
        }).catch(function() {
            Notifikasi.render();
            Toast.show('Semua notifikasi ditandai sudah dibaca (offline)', 'info');
        });
    }
};
