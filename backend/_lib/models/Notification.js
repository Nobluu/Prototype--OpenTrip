/**
 * Notification Model (MySQL + Sequelize) - tourism_db
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../database');

const Notification = sequelize.define('Notification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'user_id'
    },
    trip_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'trip_id'
    },
    type: {
        type: DataTypes.ENUM('red', 'orange', 'green', 'blue'),
        defaultValue: 'blue'
    },
    icon: {
        type: DataTypes.STRING(50),
        defaultValue: 'ti-info-circle'
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    is_read: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_read'
    },
    action_required: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'action_required'
    }
}, {
    tableName: 'notifications',
    timestamps: false
});

module.exports = Notification;
