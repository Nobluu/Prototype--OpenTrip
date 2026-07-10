/**
 * Notification Routes (MySQL + Sequelize)
 */
const express = require('express');
const router = express.Router();
const { Notification, Trip, User } = require('../_lib/models');

// Get all notifications
router.get('/', async (req, res) => {
    try {
        const { user_id, trip_id, is_read } = req.query;
        const where = {};

        if (user_id) where.user_id = user_id;
        if (trip_id) where.trip_id = trip_id;
        if (is_read !== undefined) where.is_read = is_read === 'true';

        const notifications = await Notification.findAll({
            where,
            order: [['created_at', 'DESC']]
        });

        // Get trip info
        const tripIds = [...new Set(notifications.filter(n => n.trip_id).map(n => n.trip_id))];
        const trips = tripIds.length ? await Trip.findAll({ where: { id: tripIds } }) : [];
        const tripMap = {};
        trips.forEach(t => tripMap[t.id] = t);

        const data = notifications.map(n => ({
            ...n.toJSON(),
            trip: n.trip_id ? tripMap[n.trip_id] : null
        }));

        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get unread notifications count
router.get('/unread/count', async (req, res) => {
    try {
        const { user_id } = req.query;
        const where = { is_read: false };

        if (user_id) where.user_id = user_id;

        const count = await Notification.count({ where });
        res.json({ success: true, data: { count } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Create notification (with duplicate check)
router.post('/', async (req, res) => {
    try {
        const { user_id, trip_id, type, icon, title, description, action_required } = req.body;

        if (!title) {
            return res.status(400).json({ success: false, message: 'Title harus diisi' });
        }

        // Check for duplicate notification for this trip (same title)
        if (trip_id && title) {
            const existing = await Notification.findOne({
                where: {
                    trip_id: trip_id,
                    title: title
                }
            });

            if (existing) {
                // Already exists, return existing notification
                return res.status(200).json({
                    success: true,
                    message: 'Notifikasi sudah ada',
                    data: existing,
                    duplicate: true
                });
            }
        }

        const notification = await Notification.create({
            user_id: user_id || null,
            trip_id: trip_id || null,
            type: type || 'blue',
            icon: icon || 'ti-info-circle',
            title,
            description: description || null,
            action_required: action_required || false
        });

        res.status(201).json({ success: true, message: 'Notifikasi berhasil dibuat', data: notification });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Check if notification exists
router.get('/check', async (req, res) => {
    try {
        const { trip_id, title } = req.query;

        if (!trip_id || !title) {
            return res.status(400).json({ success: false, message: 'trip_id dan title diperlukan' });
        }

        const existing = await Notification.findOne({
            where: { trip_id, title }
        });

        res.json({ success: true, exists: !!existing, data: existing });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);
        if (!notification) return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan' });

        await notification.update({ is_read: true });
        res.json({ success: true, message: 'Notifikasi ditandai sudah dibaca' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Mark all as read
router.put('/read-all', async (req, res) => {
    try {
        const { user_id } = req.body;
        const where = { is_read: false };
        if (user_id) where.user_id = user_id;

        await Notification.update({ is_read: true }, { where });
        res.json({ success: true, message: 'Semua notifikasi ditandai sudah dibaca' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete notification
router.delete('/:id', async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);
        if (!notification) return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan' });

        await notification.destroy();
        res.json({ success: true, message: 'Notifikasi berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete all read notifications
router.delete('/clean/read', async (req, res) => {
    try {
        const { user_id } = req.body;
        const where = { is_read: true };
        if (user_id) where.user_id = user_id;

        await Notification.destroy({ where });
        res.json({ success: true, message: 'Notifikasi yang sudah dibaca berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
