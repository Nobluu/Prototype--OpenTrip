/**
 * Dashboard Routes (MySQL + Sequelize)
 */
const express = require('express');
const router = express.Router();
const { sequelize } = require('../_lib/models');
const Trip = require('../_lib/models/Trip');
const { col } = require('sequelize');

function parseBiaya(biaya) {
    if (!biaya) return {};
    if (typeof biaya === 'string') {
        return JSON.parse(biaya);
    }
    return biaya;
}

function sumBiaya(biayaObj) {
    return Object.values(biayaObj || {}).reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
}

// Get dashboard stats
router.get('/stats', async (req, res) => {
    try {
        const trips = await Trip.findAll({ where: { approval_status: 'approved' } });

        const totalTrip = trips.length;
        const totalPeserta = trips.reduce((sum, trip) => sum + (parseInt(trip.peserta, 10) || 0), 0);
        const totalPemasukan = trips.reduce((sum, trip) => sum + (parseFloat(trip.pendapatan) || 0), 0);
        const totalBiaya = trips.reduce((sum, trip) => sum + sumBiaya(parseBiaya(trip.biaya)), 0);
        const totalProfit = totalPemasukan - totalBiaya;

        const pendingCount = await Trip.count({ where: { approval_status: 'pending' } });

        res.json({
            success: true,
            data: {
                totalTrip,
                totalPeserta,
                totalPemasukan,
                totalBiaya,
                totalProfit,
                pendingApprovals: pendingCount,
                dataTrend: 12.5,
                pesertaTrend: 8.2,
                profitTrend: 9.1
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get monthly data
router.get('/monthly', async (req, res) => {
    try {
        const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const values = [48, 52, 45, 61, 55, 58, 62, 68, 54, 72, 65, 70];
        res.json({ success: true, data: { labels, values } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get category distribution
router.get('/categories', async (req, res) => {
    try {
        const trips = await Trip.findAll({
            attributes: [
                'status',
                [sequelize.fn('COUNT', col('status')), 'count'],
                [sequelize.fn('SUM', col('peserta')), 'peserta']
            ],
            group: ['status']
        });

        const labels = trips.map(t => t.status);
        const values = trips.map(t => parseInt(t.get('count')));
        res.json({ success: true, data: { labels, values } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get popular destinations
router.get('/destinations', async (req, res) => {
    try {
        const trips = await Trip.findAll({
            attributes: [
                'lokasi',
                [sequelize.fn('COUNT', col('lokasi')), 'trip_count'],
                [sequelize.fn('SUM', col('peserta')), 'total_peserta']
            ],
            group: ['lokasi'],
            order: [[sequelize.fn('SUM', col('peserta')), 'DESC']],
            limit: 10
        });

        const labels = trips.map(t => t.lokasi);
        const values = trips.map(t => parseInt(t.get('total_peserta') || 0));
        res.json({ success: true, data: { labels, values } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
