/**
 * Trip Routes (MySQL + Sequelize)
 * With Approval Workflow
 */
const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Trip = require('../_lib/models/Trip');

// ============================================
// GET ROUTES - Public for now
// ============================================

// Get all trips
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 100, status, lokasi, search, approval_status } = req.query;
        const where = {};
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Auto-update past trips to 'selesai'
        await Trip.update(
            { status: 'selesai' },
            { where: { tanggal: { [Op.lt]: today }, status: { [Op.ne]: 'selesai' } } }
        );

        if (approval_status) where.approval_status = approval_status;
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

// Get pending approvals
router.get('/pending/list', async (req, res) => {
    try {
        const trips = await Trip.findAll({
            where: { approval_status: 'pending' },
            order: [['submitted_at', 'DESC']]
        });

        res.json({ success: true, data: trips, count: trips.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Create trip
router.post('/', async (req, res) => {
    try {
        const { peserta, kuota } = req.body;

        if (peserta !== undefined && kuota !== undefined && Number(peserta) > Number(kuota)) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah peserta melebihi kapasitas trip.'
            });
        }

        // Set to pending by default - requires manager approval
        const tripData = {
            ...req.body,
            approval_status: 'pending',
            submitted_at: new Date()
        };

        const trip = await Trip.create(tripData);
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

        if (peserta !== undefined && kuota !== undefined && Number(peserta) > Number(kuota)) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah peserta melebihi kapasitas trip.'
            });
        }

        await trip.update(req.body);
        res.json({ success: true, data: trip });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// Approve trip
router.put('/:id/approve', async (req, res) => {
    try {
        const trip = await Trip.findByPk(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

        await trip.update({
            approval_status: 'approved',
            approved_at: new Date()
        });

        res.json({ success: true, message: 'Trip berhasil di-approve', data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Reject trip
router.put('/:id/reject', async (req, res) => {
    try {
        const { reason } = req.body;
        const trip = await Trip.findByPk(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

        await trip.update({
            approval_status: 'rejected',
            approved_at: new Date(),
            rejection_reason: reason || 'Tidak ada alasan'
        });

        res.json({ success: true, message: 'Trip ditolak', data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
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
