/**
 * Lap Model (MySQL + Sequelize) - tourism_db
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../database');

const Lap = sequelize.define('Lap', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    trip_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        field: 'trip_id'
    },
    total_pemasukan: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'total_pemasukan'
    },
    total_biaya: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'total_biaya'
    },
    profit_loss: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0,
        field: 'profit_loss'
    },
    status_laporan: {
        type: DataTypes.ENUM('draft', 'final', 'archived'),
        defaultValue: 'draft',
        field: 'status_laporan'
    },
    generated_at: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'generated_at'
    }
}, {
    tableName: 'laps',
    timestamps: false
});

module.exports = Lap;
