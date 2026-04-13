const mongoose = require('mongoose');

const vehicleTelemetrySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        vehicle: {
            type: mongoose.Schema.ObjectId,
            ref: 'GarageVehicle',
            required: true,
            index: true
        },
        odometerKm: {
            type: Number,
            default: 0,
            min: 0
        },
        speedKmph: {
            type: Number,
            default: 0,
            min: 0
        },
        fuelOrBatteryPct: {
            type: Number,
            default: 100,
            min: 0,
            max: 100
        },
        engineTempC: {
            type: Number,
            default: 85
        },
        signal: {
            type: String,
            enum: ['Excellent', 'Good', 'Weak'],
            default: 'Good'
        },
        generatedAt: {
            type: Date,
            default: Date.now
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    { versionKey: false }
);

vehicleTelemetrySchema.index({ vehicle: 1, generatedAt: -1 });

module.exports = mongoose.model('VehicleTelemetry', vehicleTelemetrySchema);
