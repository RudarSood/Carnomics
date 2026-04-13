const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    password: {
        type: String,
        minlength: 6,
        select: false
        // Optional — OAuth users won't have a password
    },
    provider: {
        type: String,
        enum: ['local', 'google', 'facebook'],
        default: 'local',
    },
    providerId: {
        type: String,
        default: null,
    },
    profile: {
        phone: String,
        address: String,
        avatar: String,
        preferences: {
            theme: { type: String, default: 'system' },
            notifications: { type: Boolean, default: true }
        }
    },
    notifications: [{
        title: String,
        message: String,
        type: { type: String, enum: ['info', 'warning', 'success', 'error'], default: 'info' },
        read: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now }
    }],
    comparisonList: [{
        type: mongoose.Schema.ObjectId,
        ref: 'Car'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Encrypt password using bcrypt (skip for OAuth users with no password)
userSchema.pre('save', async function(next) {
    if (!this.isModified('password') || !this.password) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
