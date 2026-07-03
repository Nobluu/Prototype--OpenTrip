/**
 * Auth Routes (MySQL + Sequelize) - tourism_db
 */
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { sequelize } = require('../_lib/models');

// Simple query helper for manager table
const queryManager = (sql, params) => sequelize.query(sql, { replacements: params, type: sequelize.QueryTypes.SELECT });

const generateToken = (manager) => jwt.sign(
    { id: manager.email || manager.id_manager },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email dan password harus diisi' });
        }

        // Check manager table
        const managers = await queryManager(
            'SELECT * FROM manager WHERE email = ? AND password = ?',
            [email, password]
        );

        if (managers.length > 0) {
            const manager = managers[0];
            const token = generateToken(manager);
            return res.json({
                success: true,
                user: {
                    id: manager.id_manager,
                    name: manager.nama,
                    email: manager.email,
                    role: manager.role || 'manager'
                },
                token
            });
        }

        // Check users table
        const users = await queryManager(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length > 0) {
            const user = users[0];
            if (user.password === password) {
                const token = generateToken(user);
                return res.json({
                    success: true,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    },
                    token
                });
            }
        }

        return res.status(401).json({ success: false, message: 'Email atau password salah' });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get current user
router.get('/me', async (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check manager
        const managers = await queryManager('SELECT * FROM manager WHERE email = ?', [decoded.id]);
        if (managers.length > 0) {
            const m = managers[0];
            return res.json({
                success: true,
                user: { id: m.id_manager, name: m.nama, email: m.email, role: m.role || 'manager' }
            });
        }

        // Check users
        const users = await queryManager('SELECT * FROM users WHERE email = ?', [decoded.id]);
        if (users.length > 0) {
            const u = users[0];
            return res.json({
                success: true,
                user: { id: u.id, name: u.name, email: u.email, role: u.role }
            });
        }

        res.status(404).json({ success: false, message: 'User not found' });
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

module.exports = router;
