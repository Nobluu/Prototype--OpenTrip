/**
 * Toast Notifications
 */
const Toast = {
    show(msg, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const icons = { success: 'ti-check', error: 'ti-alert-circle', info: 'ti-info-circle' };
        const toast = document.createElement('div');
        toast.className = 'toast ' + type;
        toast.innerHTML = `<i class="ti ${icons[type] || 'ti-info-circle'}"></i> ${msg}<button class="toast-close" onclick="this.parentElement.remove()"><i class="ti ti-x"></i></button>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), Config.TOAST_DURATION);
    }
};
