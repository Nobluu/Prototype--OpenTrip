/**
 * Trip Model (MySQL + Sequelize) - tourism_db
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../database');

const Trip = sequelize.define('Trip', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nama: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    tanggal: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    lokasi: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    kuota: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    peserta: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    pendapatan: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0
    },
    biaya: {
        type: DataTypes.JSON,
        defaultValue: {
            transport: 0,
            akomodasi: 0,
            konsumsi: 0,
            guide: 0,
            lainnya: 0
        }
    },
    status: {
        type: DataTypes.ENUM('tersedia', 'hampir_penuh', 'penuh', 'selesai'),
        defaultValue: 'tersedia'
    },
    // Approval workflow fields
    approval_status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'approved' // Default approved for backward compatibility
    },
    submitted_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'User ID who submitted this trip for approval'
    },
    approved_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'User ID who approved this trip'
    },
    approved_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Timestamp when trip was approved/rejected'
    },
    submitted_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Timestamp when trip was submitted for approval'
    },
    rejection_reason: {
        type: DataTypes.STRING(500),
        allowNull: true,
        comment: 'Reason for rejection (if rejected)'
    }
}, {
    tableName: 'trips',
    timestamps: true,
    indexes: [
        { fields: ['status'] },
        { fields: ['lokasi'] },
        { fields: ['approval_status'] }
    ]
});

module.exports = Trip;
