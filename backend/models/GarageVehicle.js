const mongoose = require('mongoose');

const garageVehicleSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        nickname: {
            type: String,
            required: [true, 'Please add a vehicle nickname'],
            trim: true,
            maxlength: [60, 'Nickname cannot exceed 60 characters']
        },
        plateNumber: {
            type: String,
            required: [true, 'Please add a plate number'],
            trim: true,
            uppercase: true
        },
        make: {
            type: String,
            required: [true, 'Please add a make'],
            trim: true
        },
        model: {
            type: String,
            required: [true, 'Please add a model'],
            trim: true
        },
        year: {
            type: Number,
            required: [true, 'Please add a year'],
            min: [1980, 'Year must be >= 1980'],
            max: [2100, 'Year must be <= 2100']
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    { versionKey: false }
);

garageVehicleSchema.index({ user: 1, plateNumber: 1 }, { unique: true });

module.exports = mongoose.model('GarageVehicle', garageVehicleSchema);
