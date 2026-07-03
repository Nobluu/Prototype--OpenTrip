/**
 * Dashboard Routes (MySQL + Sequelize)
 */
const express = require('express');
const router = express.Router();
const { sequelize } = require('../_lib/models');
const Trip = require('../_lib/models/Trip');
const Lap = require('../_lib/models/Lap');
const { fn, col, literal } = require('sequelize');

// Get dashboard stats
router.get('/stats', async (req, res) => {
    try {
        const trips = await Trip.findAll();
        const laps = await Lap.findAll();

        const totalTrip = trips.length;
        const totalPeserta = trips.reduce((s, t) => s + (t.peserta || 0), 0);
        const totalPemasukan = laps.reduce((s, l) => s + parseFloat(l.total_pemasukan || 0), 0);
        const totalBiaya = laps.reduce((s, l) => s + parseFloat(l.total_biaya || 0), 0);
        const totalProfit = totalPemasukan - totalBiaya;

        res.json({
            success: true,
            data: {
                totalTrip,
                totalPeserta,
                totalPemasukan,
                totalBiaya,
                totalProfit,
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

module.exports = router;
