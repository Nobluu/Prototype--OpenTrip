/**
 * Database Models Index
 */
const { sequelize } = require('../database');
const User = require('./User');
const Trip = require('./Trip');
const Biaya = require('./Biaya');
const Lap = require('./Lap');
const Notification = require('./Notification');

// Sync database (create tables if they don't exist)
const syncDatabase = async (force = false) => {
    try {
        await sequelize.sync({ force: force });
        console.log('✅ Database tables synchronized.');
    } catch (error) {
        console.error('❌ Error syncing database:', error.message);
    }
};

module.exports = {
    sequelize,
    User,
    Trip,
    Biaya,
    Lap,
    Notification,
    syncDatabase
};
