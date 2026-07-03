/**
 * Utility Functions
 */
const Utils = {
    formatRupiah(n) {
        if (n >= 1000000000) return 'Rp ' + (n / 1000000000).toFixed(1) + 'M';
        if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(0) + 'jt';
        if (n >= 1000) return 'Rp ' + (n / 1000).toFixed(0) + 'rb';
        return 'Rp ' + n.toLocaleString('id-ID');
    },
    formatDate(d) {
        const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
        const date = new Date(d);
        return date.getDate() + ' ' + months[date.getMonth()] + ' ' + date.getFullYear();
    },
    getStatusBadge(s) {
        const map = { 'tersedia': 'badge-green', 'hampir_penuh': 'badge-orange', 'penuh': 'badge-red', 'selesai': 'badge-gray' };
        const labels = { 'tersedia': 'Tersedia', 'hampir_penuh': 'Hampir Penuh', 'penuh': 'Penuh', 'selesai': 'Selesai' };
        return '<span class="badge ' + (map[s] || 'badge-gray') + '">' + (labels[s] || s) + '</span>';
    },
    calcProfit(t) {
        const biayaTotal = Object.values(t.biaya || {}).reduce((a, b) => a + b, 0);
        return t.pendapatan - biayaTotal;
    },
    calcTotalBiaya(t) {
        return Object.values(t.biaya || {}).reduce((a, b) => a + b, 0);
    },
    debounce(fn, delay) {
        let timeout;
        return (...args) => { clearTimeout(timeout); timeout = setTimeout(() => fn(...args), delay); };
    }
};
