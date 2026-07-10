/**
 * Utility Functions
 */
const Utils = {
    formatRupiah(n) {
        n = parseFloat(n) || 0;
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
    /**
     * Calculate profit from trip data
     * Fix: Ensure all values are parsed as numbers
     */
    calcProfit(t) {
        const pendapatan = parseFloat(t.pendapatan) || 0;
        const biayaTotal = this.calcTotalBiaya(t);
        return pendapatan - biayaTotal;
    },
    /**
     * Calculate total biaya from trip data
     * Fix: Ensure all biaya values are parsed as numbers
     */
    calcTotalBiaya(t) {
        const biaya = t.biaya || {};
        return Object.values(biaya).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
    },
    /**
     * Format profit/loss with warning icon for negative values
     * PRD requirement: highlight warna merah dan ikon peringatan untuk trip rugi
     */
    formatProfit(n, showIcon = true) {
        const num = parseFloat(n) || 0;
        const isNegative = num < 0;
        const icon = showIcon && isNegative ? '<i class="ti ti-alert-triangle" style="font-size:12px;margin-right:4px;color:var(--red);" title="Trip Rugi"></i>' : '';
        const className = isNegative ? 'neg profit-neg' : 'pos';
        return `<span class="${className}">${icon}${this.formatRupiah(num)}</span>`;
    },
    debounce(fn, delay) {
        let timeout;
        return (...args) => { clearTimeout(timeout); timeout = setTimeout(() => fn(...args), delay); };
    }
};
