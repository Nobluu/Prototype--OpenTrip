require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();

// Database
const { testConnection } = require('./_lib/database');
const { syncDatabase } = require('./_lib/models');

// Security
app.use(helmet({
    contentSecurityPolicy: false // Allow loading from CDN
}));
app.use(cors({ origin: '*', credentials: true }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, message: { success: false, message: 'Terlalu banyak request' } }));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.get('/api/health', (req, res) => res.json({ success: true, message: 'API Running', timestamp: new Date().toISOString() }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/trips', require('./routes/trip.routes'));
app.use('/api/biaya', require('./routes/biaya.routes'));
app.use('/api/laporan', require('./routes/laporan.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

// Serve frontend for root - redirect to dashboard
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dashboard.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dashboard.html'));
});

// Error handling
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 3000;

// Start server
const startServer = async () => {
    try {
        // Test database connection
        await testConnection();

        // Sync database tables (create if not exist)
        await syncDatabase();

        console.log('\n' + '='.repeat(50));
        console.log('🚀 OpenTrip MIS Server');
        console.log('='.repeat(50));
        console.log(`📱 Frontend: http://localhost:${PORT}`);
        console.log(`🔌 API Base: http://localhost:${PORT}/api`);
        console.log('='.repeat(50) + '\n');

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log(`Open http://localhost:${PORT} in your browser to use the app!\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();

module.exports = app;
