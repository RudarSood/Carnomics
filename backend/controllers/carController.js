const Car = require('../models/Car');

const REQUIRED_CARS = [
    {
        brand: 'Maruti Suzuki',
        model: 'Baleno',
        type: 'Hatchback',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/2019_Suzuki_Baleno_SZ5_Boosterjet_SHVS_1.0_Front.jpg/1280px-2019_Suzuki_Baleno_SZ5_Boosterjet_SHVS_1.0_Front.jpg',
        price: 6.61,
        mileage: 22.35,
        fuelType: 'Petrol',
        power: 89,
        torque: 113,
        safetyRating: 4,
        features: ['Heads-up Display', '360 Camera', 'Cruise Control']
    },
    {
        brand: 'Mahindra',
        model: 'XUV700',
        type: 'SUV',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Mahindra_XUV700_front.jpg/1280px-Mahindra_XUV700_front.jpg',
        price: 13.45,
        mileage: 17.19,
        fuelType: 'Diesel',
        power: 197,
        torque: 380,
        safetyRating: 5,
        features: ['ADAS', 'Panoramic Sunroof', 'Dual Zone AC']
    }
];

async function ensureRequiredCarsInDb() {
    for (const requiredCar of REQUIRED_CARS) {
        const exists = await Car.findOne({
            brand: { $regex: `^${requiredCar.brand}$`, $options: 'i' },
            model: { $regex: `^${requiredCar.model}$`, $options: 'i' }
        }).select('_id');
        if (!exists) {
            await Car.create(requiredCar);
        }
    }
}

// @desc    Get all cars
// @route   GET /api/cars
// @access  Public
exports.getCars = async (req, res) => {
    try {
        await ensureRequiredCarsInDb();
        const cars = await Car.find();
        res.status(200).json({ success: true, count: cars.length, data: cars });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get single car
// @route   GET /api/cars/:id
// @access  Public
exports.getCar = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) {
            return res.status(404).json({ success: false, message: 'Car not found' });
        }
        res.status(200).json({ success: true, data: car });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Add car
// @route   POST /api/cars
// @access  Private (Admin only in real app)
exports.addCar = async (req, res) => {
    try {
        const car = await Car.create(req.body);
        res.status(201).json({ success: true, data: car });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
