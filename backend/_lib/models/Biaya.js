/**
 * Biaya Model (MySQL + Sequelize) - tourism_db
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../database');

const Biaya = sequelize.define('Biaya', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    trip_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'trip_id'
    },
    jenis_biaya: {
        type: DataTypes.ENUM('transport', 'akomodasi', 'konsumsi', 'guide', 'lainnya'),
        allowNull: false,
        field: 'jenis_biaya'
    },
    nominal: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0
    },
    keterangan: {
        type: DataTypes.STRING(255),
        allowNull: true
    }
}, {
    tableName: 'biayas',
    timestamps: false
});

module.exports = Biaya;
