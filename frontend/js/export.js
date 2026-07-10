/**
 * Export Module - PDF & CSV Export (FR-006)
 */
const Export = {
    /**
     * Export laporan to CSV
     */
    exportCSV(data, filename = 'laporan') {
        if (!data || data.length === 0) {
            Toast.show('Tidak ada data untuk di-export', 'error');
            return;
        }

        // CSV Headers
        const headers = [
            'No',
            'Nama Trip',
            'Tanggal',
            'Lokasi',
            'Kuota',
            'Peserta',
            'Pemasukan',
            'Total Biaya',
            'Profit/Loss',
            'Status'
        ];

        // CSV Rows
        const rows = data.map((t, i) => {
            const totalBiaya = Utils.calcTotalBiaya(t);
            const profit = t.pendapatan - totalBiaya;
            return [
                i + 1,
                `"${t.nama}"`,
                t.tanggal,
                `"${t.lokasi}"`,
                t.kuota,
                t.peserta,
                t.pendapatan,
                totalBiaya,
                profit,
                t.status
            ].join(',');
        });

        // Combine headers and rows
        const csv = [headers.join(','), ...rows].join('\n');

        // Download file
        this.downloadFile(csv, `${filename}_${this.getDateString()}.csv`, 'text/csv');
        Toast.show('Export CSV berhasil!', 'success');
    },

    /**
     * Export laporan to PDF
     */
    async exportPDF(data, filename = 'laporan') {
        if (!data || data.length === 0) {
            Toast.show('Tidak ada data untuk di-export', 'error');
            return;
        }

        // Calculate totals
        const totalPemasukan = data.reduce((s, t) => s + t.pendapatan, 0);
        const totalBiaya = data.reduce((s, t) => s + Utils.calcTotalBiaya(t), 0);
        const totalProfit = totalPemasukan - totalBiaya;

        // Build HTML for PDF
        const html = this.buildPDFHTML({
            title: 'Laporan Keuangan OpenTrip',
            date: this.getDateString(),
            data: data,
            totals: {
                pemasuk: totalPemasukan,
                biaya: totalBiaya,
                profit: totalProfit
            }
        });

        // Open print dialog (browser's native PDF export)
        const printWindow = window.open('', '_blank');
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();

        // Trigger print (which allows Save as PDF)
        setTimeout(() => {
            printWindow.print();
        }, 500);

        Toast.show('PDF siap di-print/simpan', 'success');
    },

    /**
     * Build HTML template for PDF
     */
    buildPDFHTML({ title, date, data, totals }) {
        const rows = data.map((t, i) => {
            const totalBiaya = Utils.calcTotalBiaya(t);
            const profit = t.pendapatan - totalBiaya;
            const profitClass = profit >= 0 ? 'profit-positive' : 'profit-negative';
            const profitIcon = profit < 0 ? '<i class="ti ti-alert-triangle" style="font-size:12px;margin-right:4px;"></i>' : '';
            const profitValue = Utils.formatRupiah(profit);

            return `
                <tr>
                    <td>${i + 1}</td>
                    <td>${t.nama}</td>
                    <td>${t.tanggal}</td>
                    <td>${t.lokasi}</td>
                    <td style="text-align:right">${Utils.formatRupiah(t.pendapatan)}</td>
                    <td style="text-align:right">${Utils.formatRupiah(totalBiaya)}</td>
                    <td style="text-align:right;font-weight:bold;${profit < 0 ? 'color:#E24B4A;' : 'color:#1D9E75;'}">${profitIcon}${profitValue}</td>
                    <td>${Utils.getStatusBadge(t.status)}</td>
                </tr>
            `;
        }).join('');

        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20px; font-size: 12px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #185FA5; padding-bottom: 20px; }
        .header h1 { color: #185FA5; font-size: 24px; margin-bottom: 5px; }
        .header p { color: #666; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px 8px; text-align: left; }
        th { background: #185FA5; color: white; font-weight: 600; }
        tr:nth-child(even) { background: #f9f9f9; }
        .totals { margin-top: 30px; display: flex; justify-content: flex-end; }
        .totals-box { background: #f5f5f5; padding: 20px; border-radius: 8px; min-width: 300px; }
        .totals-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ddd; }
        .totals-row:last-child { border-bottom: none; font-weight: bold; font-size: 14px; }
        .totals-label { color: #666; }
        .totals-value { text-align: right; }
        .profit-positive { color: #1D9E75; }
        .profit-negative { color: #E24B4A; }
        .footer { margin-top: 40px; text-align: center; color: #888; font-size: 10px; }
        @media print { body { padding: 0; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>${title}</h1>
        <p>Dicetak pada: ${date}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>Nama Trip</th>
                <th>Tanggal</th>
                <th>Lokasi</th>
                <th style="text-align:right">Pemasukan</th>
                <th style="text-align:right">Total Biaya</th>
                <th style="text-align:right">Profit/Loss</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            ${rows}
        </tbody>
    </table>

    <div class="totals">
        <div class="totals-box">
            <div class="totals-row">
                <span class="totals-label">Total Pemasukan</span>
                <span class="totals-value">${Utils.formatRupiah(totals.pemasukan)}</span>
            </div>
            <div class="totals-row">
                <span class="totals-label">Total Biaya</span>
                <span class="totals-value">${Utils.formatRupiah(totals.biaya)}</span>
            </div>
            <div class="totals-row">
                <span class="totals-label">Total Profit/Loss</span>
                <span class="totals-value ${totals.profit >= 0 ? 'profit-positive' : 'profit-negative'}">${Utils.formatRupiah(totals.profit)}</span>
            </div>
        </div>
    </div>

    <div class="footer">
        <p>OpenTrip MIS - Generated by System</p>
    </div>
</body>
</html>
        `;
    },

    /**
     * Download helper
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    /**
     * Get formatted date string
     */
    getDateString() {
        const now = new Date();
        return now.toLocaleDateString('id-ID').replace(/\//g, '-');
    },

    /**
     * Export single trip laporan
     */
    async exportTripPDF(trip) {
        if (!trip) return;

        const totalBiaya = Utils.calcTotalBiaya(trip);
        const profit = trip.pendapatan - totalBiaya;
        const biaya = trip.biaya || {};

        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Laporan Trip - ${trip.nama}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; font-size: 12px; }
        .header { border-bottom: 2px solid #185FA5; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #185FA5; font-size: 22px; margin-bottom: 10px; }
        .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 30px; }
        .info-item { background: #f5f5f5; padding: 12px; border-radius: 6px; }
        .info-label { color: #666; font-size: 10px; text-transform: uppercase; }
        .info-value { font-size: 14px; font-weight: 600; color: #333; }
        .biaya-section { margin-top: 30px; }
        .biaya-section h2 { color: #185FA5; margin-bottom: 15px; }
        .biaya-table { width: 100%; border-collapse: collapse; }
        .biaya-table th, .biaya-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        .biaya-table th { background: #185FA5; color: white; }
        .biaya-table tr:nth-child(even) { background: #f9f9f9; }
        .summary { margin-top: 30px; background: #f5f5f5; padding: 20px; border-radius: 8px; }
        .summary-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ddd; }
        .summary-row:last-child { border-bottom: none; font-weight: bold; font-size: 16px; }
        .profit-positive { color: #1D9E75; }
        .profit-negative { color: #E24B4A; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Laporan Trip: ${trip.nama}</h1>
        <p>Tanggal Trip: ${trip.tanggal} | Lokasi: ${trip.lokasi}</p>
    </div>

    <div class="info-grid">
        <div class="info-item">
            <div class="info-label">Kuota</div>
            <div class="info-value">${trip.kuota} orang</div>
        </div>
        <div class="info-item">
            <div class="info-label">Peserta</div>
            <div class="info-value">${trip.peserta} orang</div>
        </div>
        <div class="info-item">
            <div class="info-label">Harga per Orang</div>
            <div class="info-value">${Utils.formatRupiah(trip.pendapatan / trip.peserta)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Total Pemasukan</div>
            <div class="info-value">${Utils.formatRupiah(trip.pendapatan)}</div>
        </div>
    </div>

    <div class="biaya-section">
        <h2>Rincian Biaya</h2>
        <table class="biaya-table">
            <thead>
                <tr>
                    <th>Jenis Biaya</th>
                    <th style="text-align:right">Nominal</th>
                </tr>
            </thead>
            <tbody>
                <tr><td>Transport</td><td style="text-align:right">${Utils.formatRupiah(biaya.transport || 0)}</td></tr>
                <tr><td>Akomodasi</td><td style="text-align:right">${Utils.formatRupiah(biaya.akomodasi || 0)}</td></tr>
                <tr><td>Konsumsi</td><td style="text-align:right">${Utils.formatRupiah(biaya.konsumsi || 0)}</td></tr>
                <tr><td>Guide</td><td style="text-align:right">${Utils.formatRupiah(biaya.guide || 0)}</td></tr>
                <tr><td>Lainnya</td><td style="text-align:right">${Utils.formatRupiah(biaya.lainnya || 0)}</td></tr>
            </tbody>
            <tfoot>
                <tr style="background:#185FA5;color:white;font-weight:bold">
                    <td>Total Biaya</td>
                    <td style="text-align:right">${Utils.formatRupiah(totalBiaya)}</td>
                </tr>
            </tfoot>
        </table>
    </div>

    <div class="summary">
        <div class="summary-row">
            <span>Total Pemasukan</span>
            <span>${Utils.formatRupiah(trip.pendapatan)}</span>
        </div>
        <div class="summary-row">
            <span>Total Biaya</span>
            <span>${Utils.formatRupiah(totalBiaya)}</span>
        </div>
        <div class="summary-row">
            <span>Profit/Loss</span>
            <span class="${profit >= 0 ? 'profit-positive' : 'profit-negative'}">${profit < 0 ? '<span style="font-size:16px;">⚠️ </span>' : ''}${Utils.formatRupiah(profit)}</span>
        </div>
    </div>
</body>
</html>
        `;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 500);
    },

    // Legacy methods for compatibility
    csv() {
        this.exportCSV(Trip.trips, 'laporan-keuangan');
    },

    pdf() {
        this.exportPDF(Trip.trips, 'laporan-keuangan');
    }
};
