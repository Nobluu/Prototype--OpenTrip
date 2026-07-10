/**
 * Trip Routes (MySQL + Sequelize)
 */
const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Trip = require('../_lib/models/Trip');

// Get all trips
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 10, status, lokasi, search } = req.query;
        const where = {};
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Auto-update past trips to 'selesai'
        await Trip.update(
            { status: 'selesai' },
            { where: { tanggal: { [Op.lt]: today }, status: { [Op.ne]: 'selesai' } } }
        );

        if (status) where.status = status;
        if (lokasi) where.lokasi = { [Op.like]: `%${lokasi}%` };
        if (search) {
            where[Op.or] = [
                { nama: { [Op.like]: `%${search}%` } },
                { lokasi: { [Op.like]: `%${search}%` } }
            ];
        }

        const total = await Trip.count({ where });
        const trips = await Trip.findAll({
            where,
            order: [['tanggal', 'DESC']],
            offset: (page - 1) * limit,
            limit: parseInt(limit)
        });

        res.json({ success: true, data: trips, pagination: { page: parseInt(page), limit: parseInt(limit), total } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get single trip
router.get('/:id', async (req, res) => {
    try {
        const trip = await Trip.findByPk(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
        res.json({ success: true, data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Create trip
router.post('/', async (req, res) => {
    try {
        const { peserta, kuota } = req.body;

        // Validasi: peserta tidak boleh melebihi kuota
        if (peserta !== undefined && kuota !== undefined && Number(peserta) > Number(kuota)) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah peserta melebihi kapasitas trip. Tidak dapat menyimpan.'
            });
        }

        const trip = await Trip.create(req.body);
        res.status(201).json({ success: true, data: trip });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// Update trip
router.put('/:id', async (req, res) => {
    try {
        const trip = await Trip.findByPk(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

        const { peserta, kuota } = req.body;

        // Validasi: peserta tidak boleh melebihi kuota
        if (peserta !== undefined && kuota !== undefined && Number(peserta) > Number(kuota)) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah peserta melebihi kapasitas trip. Tidak dapat menyimpan.'
            });
        }

        // Validasi juga saat hanya update peserta saja (ambil kuota dari data existing)
        if (peserta !== undefined && !kuota && Number(peserta) > trip.kuota) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah peserta melebihi kapasitas trip. Tidak dapat menyimpan.'
            });
        }

        await trip.update(req.body);
        res.json({ success: true, data: trip });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// Delete trip
router.delete('/:id', async (req, res) => {
    try {
        const trip = await Trip.findByPk(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
        await trip.destroy();
        res.json({ success: true, message: 'Trip deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
