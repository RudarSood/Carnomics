const mongoose = require('mongoose');

const serviceRecordSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    // Align with frontend: sv-vehicle → vehicleNumber (required)
    vehicleNumber: {
        type: String,
        required: [true, 'Please add a vehicle name or number']
    },
    serviceType: {
        type: String,
        required: [true, 'Please add a service type']
    },
    // Align with frontend: sv-date → serviceDate
    serviceDate: {
        type: Date,
        default: Date.now
    },
    // Optional: next service reminder date
    nextServiceDate: {
        type: Date
    },
    cost: Number,
    odometer: Number,
    notes: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('ServiceRecord', serviceRecordSchema);
