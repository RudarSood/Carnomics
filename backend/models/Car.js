const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    brand: {
        type: String,
        required: [true, 'Please add a brand']
    },
    model: {
        type: String,
        required: [true, 'Please add a model']
    },
    type: String,
    image: String,
    price: Number,
    mileage: Number,
    fuelType: String,
    power: Number,
    torque: Number,
    safetyRating: Number,
    features: [String],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Car', carSchema);
