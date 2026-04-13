const mongoose = require('mongoose');

const vehicleReminderSchema = new mongoose.Schema(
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
        reminderType: {
            type: String,
            required: [true, 'Please add a reminder type'],
            trim: true
        },
        dueDate: {
            type: Date,
            required: [true, 'Please add a due date']
        },
        note: {
            type: String,
            trim: true,
            maxlength: [240, 'Note cannot exceed 240 characters']
        },
        status: {
            type: String,
            enum: ['Pending', 'Done'],
            default: 'Pending'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    { versionKey: false }
);

vehicleReminderSchema.index({ vehicle: 1, dueDate: 1 });

module.exports = mongoose.model('VehicleReminder', vehicleReminderSchema);
