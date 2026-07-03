/**
 * Biaya Routes (MySQL + Sequelize)
 */
const express = require('express');
const router = express.Router();
const { Biaya, Trip } = require('../_lib/models');

// Get all biaya for a trip
router.get('/trip/:tripId', async (req, res) => {
    try {
        const tripId = req.params.tripId;
        const biayas = await Biaya.findAll({
            where: { trip_id: tripId },
            order: [['jenis_biaya', 'ASC']]
        });

        res.json({ success: true, data: biayas });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Add biaya to a trip
router.post('/', async (req, res) => {
    try {
        const { trip_id, jenis_biaya, nominal, keterangan } = req.body;

        if (!trip_id || !jenis_biaya || nominal === undefined) {
            return res.status(400).json({ success: false, message: 'trip_id, jenis_biaya, dan nominal harus diisi' });
        }

        const trip = await Trip.findByPk(trip_id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip tidak ditemukan' });

        const biaya = await Biaya.create({
            trip_id,
            jenis_biaya,
            nominal,
            keterangan
        });

        res.status(201).json({ success: true, message: 'Biaya berhasil ditambahkan', data: biaya });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Bulk add biaya for a trip
router.post('/bulk/:tripId', async (req, res) => {
    try {
        const tripId = req.params.tripId;
        const { biayas } = req.body; // Array of { jenis_biaya, nominal, keterangan }

        const trip = await Trip.findByPk(tripId);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip tidak ditemukan' });

        // Delete existing biayas
        await Biaya.destroy({ where: { trip_id: tripId } });

        // Create new biayas with trip_id
        const newBiayas = biayas.map(b => ({
            trip_id: parseInt(tripId),
            jenis_biaya: b.jenis_biaya,
            nominal: b.nominal || 0,
            keterangan: b.keterangan || null
        }));

        await Biaya.bulkCreate(newBiayas);

        // Get all biayas for this trip
        const allBiayas = await Biaya.findAll({ where: { trip_id: tripId } });

        res.status(201).json({ success: true, message: 'Biaya berhasil diperbarui', data: allBiayas });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update biaya
router.put('/:id', async (req, res) => {
    try {
        const { jenis_biaya, nominal, keterangan } = req.body;
        const biaya = await Biaya.findByPk(req.params.id);

        if (!biaya) return res.status(404).json({ success: false, message: 'Biaya tidak ditemukan' });

        await biaya.update({
            jenis_biaya: jenis_biaya || biaya.jenis_biaya,
            nominal: nominal !== undefined ? nominal : biaya.nominal,
            keterangan: keterangan !== undefined ? keterangan : biaya.keterangan
        });

        res.json({ success: true, message: 'Biaya berhasil diperbarui', data: biaya });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete biaya
router.delete('/:id', async (req, res) => {
    try {
        const biaya = await Biaya.findByPk(req.params.id);
        if (!biaya) return res.status(404).json({ success: false, message: 'Biaya tidak ditemukan' });

        await biaya.destroy();
        res.json({ success: true, message: 'Biaya berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
