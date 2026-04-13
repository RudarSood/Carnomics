const mongoose = require('mongoose');
const dns = require('dns');
const dotenv = require('dotenv');
const Car = require('./models/Car');

// Fix for networks that block DNS SRV lookups
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

dotenv.config();

const cars = [
    {
        brand: 'Tata',
        model: 'Nexon EV Max',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=1200&q=80',
        price: 19.04,
        mileage: 437,
        fuelType: 'Electric',
        power: 143,
        torque: 250,
        safetyRating: 5,
        features: ['Sunroof', 'Ventilated Seats', 'JBL Sound']
    },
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
    },
    {
        brand: 'Hyundai',
        model: 'Creta',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1200&q=80',
        price: 10.87,
        mileage: 16.8,
        fuelType: 'Petrol',
        power: 115,
        torque: 144,
        safetyRating: 4,
        features: ['BlueLink', 'Bose Sound', 'Ventilated Seats']
    },
    {
        brand: 'Toyota',
        model: 'Innova Hycross',
        type: 'MPV',
        image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200&q=80',
        price: 18.99,
        mileage: 21.1,
        fuelType: 'Hybrid',
        power: 186,
        torque: 206,
        safetyRating: 5,
        features: ['Strong Hybrid', 'Panoramic Roof', 'Captain Seats']
    },
    {
        brand: 'MG',
        model: 'ZS EV',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?w=1200&q=80',
        price: 18.98,
        mileage: 461,
        fuelType: 'Electric',
        power: 176,
        torque: 280,
        safetyRating: 4,
        features: ['i-SMART', 'PM 2.5 Filter', 'Panoramic Sunroof']
    },
    {
        brand: 'Kia',
        model: 'Seltos',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1571607388263-1044cb1c2c55?w=1200&q=80',
        price: 10.89,
        mileage: 17.7,
        fuelType: 'Petrol',
        power: 115,
        torque: 144,
        safetyRating: 4,
        features: ['Bose Sound', 'Sunroof', 'Drive Mode Select']
    },
    {
        brand: 'Honda',
        model: 'City',
        type: 'Sedan',
        image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80',
        price: 11.49,
        mileage: 17.8,
        fuelType: 'Petrol',
        power: 121,
        torque: 145,
        safetyRating: 4,
        features: ['Lane Watch', 'Honda Sensing', 'Wireless Charging']
    },
    {
        brand: 'Skoda',
        model: 'Slavia',
        type: 'Sedan',
        image: 'https://images.unsplash.com/photo-1523983388277-336a66bf9bcd?w=1200&q=80',
        price: 10.69,
        mileage: 19.0,
        fuelType: 'Petrol',
        power: 150,
        torque: 250,
        safetyRating: 5,
        features: ['Virtual Cockpit', 'Canton Sound', 'Safe+ Tech']
    },
    {
        brand: 'Volkswagen',
        model: 'Taigun',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1200&q=80',
        price: 11.19,
        mileage: 17.3,
        fuelType: 'Petrol',
        power: 150,
        torque: 250,
        safetyRating: 5,
        features: ['Travel Assist', 'IQ.DRIVE', 'Beats Audio']
    },
    {
        brand: 'Tata',
        model: 'Punch EV',
        type: 'Hatchback',
        image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80',
        price: 10.99,
        mileage: 421,
        fuelType: 'Electric',
        power: 122,
        torque: 190,
        safetyRating: 5,
        features: ['360 View Camera', 'Arcade.ev', 'Z-Connect']
    },
    {
        brand: 'Maruti Suzuki',
        model: 'Grand Vitara',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1549921296-3c6133c6cdfb?w=1200&q=80',
        price: 10.45,
        mileage: 27.97,
        fuelType: 'Hybrid',
        power: 116,
        torque: 122,
        safetyRating: 5,
        features: ['Strong Hybrid', 'Sunroof', 'Heads-Up Display']
    },
    // Additional popular India-market cars
    {
        brand: 'Maruti Suzuki',
        model: 'Swift',
        type: 'Hatchback',
        image: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=1200&q=80',
        price: 6.0,
        mileage: 22.0,
        fuelType: 'Petrol',
        power: 89,
        torque: 113,
        safetyRating: 4,
        features: ['Dual Airbags', 'ABS with EBD', 'SmartPlay Studio']
    },
    {
        brand: 'Maruti Suzuki',
        model: 'WagonR',
        type: 'Hatchback',
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&q=80',
        price: 5.6,
        mileage: 23.5,
        fuelType: 'Petrol',
        power: 67,
        torque: 89,
        safetyRating: 3,
        features: ['Tall Boy Design', 'Idle Start Stop', 'SmartPlay Dock']
    },
    {
        brand: 'Maruti Suzuki',
        model: 'Brezza',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80',
        price: 9.0,
        mileage: 19.8,
        fuelType: 'Petrol',
        power: 103,
        torque: 137,
        safetyRating: 4,
        features: ['LED DRLs', 'Connected Car Tech', 'Cruise Control']
    },
    {
        brand: 'Hyundai',
        model: 'i20',
        type: 'Hatchback',
        image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=1200&q=80',
        price: 7.5,
        mileage: 20.3,
        fuelType: 'Petrol',
        power: 118,
        torque: 172,
        safetyRating: 4,
        features: ['BlueLink', 'Sunroof', 'BOSE Premium Sound']
    },
    {
        brand: 'Tata',
        model: 'Altroz',
        type: 'Hatchback',
        image: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1200&q=80',
        price: 6.5,
        mileage: 19.0,
        fuelType: 'Petrol',
        power: 86,
        torque: 113,
        safetyRating: 5,
        features: ['5 Star Global NCAP', 'Harman Audio', 'Connected Car Tech']
    },
    {
        brand: 'Mahindra',
        model: 'Scorpio-N',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1521292270410-a8c53642e9d0?w=1200&q=80',
        price: 13.0,
        mileage: 15.4,
        fuelType: 'Diesel',
        power: 172,
        torque: 400,
        safetyRating: 5,
        features: ['4XPLOR 4x4', 'AdrenoX', 'Captain Seats']
    },
    {
        brand: 'Maruti Suzuki',
        model: 'Ertiga',
        type: 'MPV',
        image: 'https://images.unsplash.com/photo-1483721310020-03333e577078?w=1200&q=80',
        price: 9.0,
        mileage: 20.3,
        fuelType: 'Petrol',
        power: 101,
        torque: 136,
        safetyRating: 3,
        features: ['Smart Hybrid', '7 Seater', 'Android Auto/CarPlay']
    },
    {
        brand: 'Hyundai',
        model: 'Venue',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1200&q=80',
        price: 7.8,
        mileage: 18.0,
        fuelType: 'Petrol',
        power: 118,
        torque: 172,
        safetyRating: 4,
        features: ['BlueLink', 'Air Purifier', 'Connected Car Tech']
    },
    {
        brand: 'Kia',
        model: 'Sonet',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80',
        price: 7.7,
        mileage: 18.4,
        fuelType: 'Petrol',
        power: 118,
        torque: 172,
        safetyRating: 4,
        features: ['UVO Connect', 'Ventilated Seats', 'BOSE Audio']
    },
    {
        brand: 'Mahindra',
        model: 'Thar',
        type: 'SUV',
        image: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1200&q=80',
        price: 13.5,
        mileage: 15.2,
        fuelType: 'Diesel',
        power: 130,
        torque: 300,
        safetyRating: 4,
        features: ['4x4', 'Removable Roof', 'Touchscreen Infotainment']
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log('Connected to MongoDB Atlas');
        await Car.deleteMany();
        const inserted = await Car.insertMany(cars);
        console.log(`✓ Seeded ${inserted.length} cars successfully!`);
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exit(1);
    }
};

seedDB();
