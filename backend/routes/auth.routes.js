/**
 * Auth Routes (MySQL + Sequelize) - tourism_db
 * Simple plain text password comparison
 */
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { sequelize } = require('../_lib/models');

// Simple query helper
const query = (sql, params) => sequelize.query(sql, { replacements: params, type: sequelize.QueryTypes.SELECT });

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        { id: user.id || user.email, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email dan password harus diisi' });
        }

        // Find user by email from users table
        const users = await query('SELECT * FROM users WHERE email = ?', [email]);

        if (users.length > 0) {
            const user = users[0];

            // Compare plain text password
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
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ success: false, message: 'Token tidak ditemukan' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user by email
        const users = await query('SELECT * FROM users WHERE email = ?', [decoded.email]);

        if (users.length > 0) {
            const user = users[0];
            return res.json({
                success: true,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        }

        res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token sudah expired' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Token tidak valid' });
        }
        res.status(500).json({ success: false, message: 'Error pada server' });
    }
});

module.exports = router;
