/**
 * Export Module
 */
const Export = {
    pdf() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Laporan Keuangan OpenTrip MIS', 14, 20);
        doc.setFontSize(10);
        doc.text('Generated: ' + new Date().toLocaleDateString('id-ID'), 14, 28);

        let y = 40;
        doc.setFontSize(12);
        Trip.trips.forEach(t => {
            const profit = Utils.calcProfit(t);
            doc.text(t.nama + ' - ' + Utils.formatRupiah(profit), 14, y);
            y += 8;
            if (y > 270) { doc.addPage(); y = 20; }
        });
        doc.save('laporan-keuangan.pdf');
        Toast.show('PDF berhasil di-export!', 'success');
    },

    csv() {
        let csv = 'Nama Trip,Tanggal,Lokasi,Peserta,Kuota,Pendapatan,Biaya,Profit\n';
        Trip.trips.forEach(t => {
            const biaya = Utils.calcTotalBiaya(t);
            csv += '"' + t.nama + '","' + t.tanggal + '","' + t.lokasi + '",' + t.peserta + ',' + t.kuota + ',' + t.pendapatan + ',' + biaya + ',' + Utils.calcProfit(t) + '\n';
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'laporan-keuangan.csv';
        a.click();
        Toast.show('CSV berhasil di-export!', 'success');
    }
};
