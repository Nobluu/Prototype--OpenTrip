/**
 * Authentication & Authorization Middleware
 * OpenTrip MIS
 */

const jwt = require('jsonwebtoken');
const { User } = require('../_lib/models');

/**
 * Verify JWT token from Authorization header
 */
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        console.log('Auth header:', authHeader ? 'present' : 'missing');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.log('Auth failed: no bearer token');
            return res.status(401).json({
                success: false,
                message: 'Token autentikasi tidak ditemukan'
            });
        }

        const token = authHeader.split(' ')[1];
        console.log('Token:', token ? token.substring(0, 20) + '...' : 'empty');

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('Decoded:', decoded);

            // Get user from database to ensure they still exist and are active
            const user = await User.findOne({
                where: { email: decoded.email }
            });

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'User tidak ditemukan'
                });
            }

            if (!user.isActive) {
                return res.status(401).json({
                    success: false,
                    message: 'Akun tidak aktif'
                });
            }

            // Attach user to request
            req.user = {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            };

            next();
        } catch (jwtError) {
            if (jwtError.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Token sudah expired, silakan login ulang'
                });
            }
            return res.status(401).json({
                success: false,
                message: 'Token tidak valid'
            });
        }
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error pada autentikasi'
        });
    }
};

/**
 * Role-based access control middleware
 * @param {...string} allowedRoles - Roles allowed to access the route
 */
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Silakan login terlebih dahulu'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Akses ditolak. Role '${req.user.role}' tidak diizinkan untuk mengakses fitur ini.`
            });
        }

        next();
    };
};

/**
 * Admin-only middleware (shorthand)
 */
const adminOnly = requireRole('admin');

/**
 * Manager-only middleware (shorthand)
 */
const managerOnly = requireRole('manager');

/**
 * Admin or Manager middleware (shorthand)
 */
const adminOrManager = requireRole('admin', 'manager');

module.exports = {
    verifyToken,
    requireRole,
    adminOnly,
    managerOnly,
    adminOrManager
};
