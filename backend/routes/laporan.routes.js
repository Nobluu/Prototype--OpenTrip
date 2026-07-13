/**
 * Laporan Routes (MySQL + Sequelize)
 */
const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Trip, Biaya, Lap } = require('../_lib/models');

// Get all laporan with trip info
router.get('/', async (req, res) => {
    try {
        const laps = await Lap.findAll({ order: [['created_at', 'DESC']] });

        const tripIds = laps.map(l => l.trip_id);
        const trips = await Trip.findAll({ where: { id: tripIds } });
        const tripMap = {};
        trips.forEach(t => tripMap[t.id] = t);

        const biayas = await Biaya.findAll({ where: { trip_id: { [Op.in]: tripIds } } });
        const biayaMap = {};
        biayas.forEach(b => {
            if (!biayaMap[b.trip_id]) biayaMap[b.trip_id] = [];
            biayaMap[b.trip_id].push(b);
        });

        const data = laps.map(lap => ({
            ...lap.toJSON(),
            trip: tripMap[lap.trip_id] || null,
            biaya_breakdown: biayaMap[lap.trip_id] || []
        }));

        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get laporan by trip_id
router.get('/trip/:tripId', async (req, res) => {
    try {
        const tripId = req.params.tripId;
        const lap = await Lap.findOne({ where: { trip_id: tripId } });

        if (!lap) return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' });

        const trip = await Trip.findByPk(tripId);
        const biayas = await Biaya.findAll({ where: { trip_id: tripId } });

        const breakdown = {};
        let totalBiaya = 0;
        biayas.forEach(b => {
            breakdown[b.jenis_biaya] = parseFloat(b.nominal || 0);
            totalBiaya += parseFloat(b.nominal || 0);
        });

        const totalPemasukan = parseFloat(trip.pendapatan || 0);
        const profit = totalPemasukan - totalBiaya;
        const profitPerPeserta = trip.peserta > 0 ? profit / trip.peserta : 0;
        const marginPercentage = totalPemasukan > 0 ? (profit / totalPemasukan) * 100 : 0;

        res.json({
            success: true,
            data: {
                ...lap.toJSON(),
                trip,
                biayas,
                breakdown,
                metrics: {
                    totalPemasukan,
                    totalBiaya,
                    profit,
                    profitPerPeserta,
                    marginPercentage: marginPercentage.toFixed(2),
                    jumlahPeserta: trip.peserta,
                    hargaPerPeserta: trip.peserta > 0 ? totalPemasukan / trip.peserta : 0
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Generate laporan for a trip
router.post('/generate/:tripId', async (req, res) => {
    try {
        const tripId = req.params.tripId;
        const trip = await Trip.findByPk(tripId);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip tidak ditemukan' });

        const biayas = await Biaya.findAll({ where: { trip_id: tripId } });
        const totalBiaya = biayas.reduce((sum, b) => sum + parseFloat(b.nominal || 0), 0);
        const totalPemasukan = parseFloat(trip.pendapatan || 0);
        const profitLoss = totalPemasukan - totalBiaya;

        const existing = await Lap.findOne({ where: { trip_id: tripId } });
        let lap;
        if (existing) {
            await existing.update({
                total_pemasukan: totalPemasukan,
                total_biaya: totalBiaya,
                profit_loss: profitLoss,
                status_laporan: 'final',
                generated_at: new Date()
            });
            lap = existing;
        } else {
            lap = await Lap.create({
                trip_id: tripId,
                total_pemasukan: totalPemasukan,
                total_biaya: totalBiaya,
                profit_loss: profitLoss,
                status_laporan: 'final',
                generated_at: new Date()
            });
        }

        res.status(existing ? 200 : 201).json({
            success: true,
            message: existing ? 'Laporan berhasil diperbarui' : 'Laporan berhasil dibuat',
            data: lap
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get summary semua laporan
router.get('/summary', async (req, res) => {
    try {
        const laps = await Lap.findAll();
        const totalPemasukan = laps.reduce((sum, l) => sum + parseFloat(l.total_pemasukan || 0), 0);
        const totalBiaya = laps.reduce((sum, l) => sum + parseFloat(l.total_biaya || 0), 0);
        const totalProfitLoss = laps.reduce((sum, l) => sum + parseFloat(l.profit_loss || 0), 0);

        res.json({
            success: true,
            data: {
                totalPemasukan,
                totalBiaya,
                totalProfitLoss,
                jumlahLaporan: laps.length
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
