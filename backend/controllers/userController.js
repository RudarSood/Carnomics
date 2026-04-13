const User = require('../models/User');
const VehicleReminder = require('../models/VehicleReminder');
const jwt = require('jsonwebtoken');

function sanitizeUserDoc(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        profile: user.profile,
        notifications: user.notifications,
        comparisonList: user.comparisonList
    };
}

// Converts raw MongoDB/network errors into friendly messages
function friendlyError(err) {
    if (err.message && (err.message.includes('buffering timed out') || err.message.includes('ECONNREFUSED') || err.message.includes('querySrv') || err.message.includes('Could not connect'))) {
        return 'Cannot reach the database right now. Please whitelist your IP on MongoDB Atlas and try again.';
    }
    return err.message;
}

// @desc    Register user
// @route   POST /api/users/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide name, email and password' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const user = await User.create({ name, email, password });
        sendTokenResponse(user, 201, res);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists' });
        }
        res.status(400).json({ success: false, message: friendlyError(err) });
    }
};

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide an email and password' });
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        res.status(500).json({ success: false, message: friendlyError(err) });
    }
};

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });

        res.status(statusCode).json({
        success: true,
        token,
        user: sanitizeUserDoc(user)
    });
};

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('comparisonList');
        const o = user.toObject();
        delete o.password;
        res.status(200).json({ success: true, data: o });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('+password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (req.body.name != null && String(req.body.name).trim()) {
            user.name = String(req.body.name).trim();
        }
        if (req.body.email != null && String(req.body.email).trim()) {
            user.email = String(req.body.email).trim().toLowerCase();
        }
        if (req.body.password) {
            if (String(req.body.password).length < 6) {
                return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
            }
            user.password = req.body.password;
        }

        if (!user.profile) user.profile = {};
        if (req.body.profile && typeof req.body.profile === 'object') {
            const p = req.body.profile;
            if (p.phone !== undefined) user.profile.phone = p.phone;
            if (p.address !== undefined) user.profile.address = p.address;
            if (p.avatar !== undefined) {
                const a = p.avatar;
                if (a === null || a === '') {
                    user.profile.avatar = undefined;
                } else if (typeof a === 'string') {
                    if (a.length > 600000) {
                        return res.status(400).json({ success: false, message: 'Profile image is too large' });
                    }
                    if (!a.startsWith('data:image/')) {
                        return res.status(400).json({ success: false, message: 'Profile image must be a data URL' });
                    }
                    user.profile.avatar = a;
                }
            }
            if (p.preferences && typeof p.preferences === 'object') {
                user.profile.preferences = { ...user.profile.preferences, ...p.preferences };
            }
        }

        await user.save();
        const fresh = await User.findById(user._id);
        res.status(200).json({ success: true, data: sanitizeUserDoc(fresh) });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists' });
        }
        res.status(400).json({ success: false, message: friendlyError(err) });
    }
};

// @desc    Get user notifications (system + pending garage reminders)
// @route   GET /api/users/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const system = (user.notifications || []).map((n) => ({
            id: String(n._id),
            title: n.title,
            message: n.message,
            type: n.type || 'info',
            read: !!n.read,
            createdAt: n.createdAt || new Date(),
            source: 'system'
        }));

        const pending = await VehicleReminder.find({ user: req.user.id, status: 'Pending' })
            .populate('vehicle')
            .sort({ dueDate: 1 })
            .limit(20)
            .lean();

        const garageItems = pending.map((r) => ({
            id: `g-${r._id}`,
            title: 'Garage reminder',
            message: `${r.reminderType} — ${r.vehicle?.nickname || 'Vehicle'} · Due ${new Date(r.dueDate).toLocaleDateString('en-IN')}`,
            type: 'warning',
            read: false,
            createdAt: r.createdAt || r.dueDate,
            source: 'garage',
            link: 'my-garage.html'
        }));

        const merged = [...garageItems, ...system].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        const systemUnread = system.filter((x) => !x.read).length;
        const unreadCount = systemUnread + garageItems.length;
        res.status(200).json({ success: true, count: merged.length, unreadCount, data: merged });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Mark notifications as read (system notifications only)
// @route   PATCH /api/users/notifications/read
// @access  Private
exports.markNotificationsRead = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        if (req.body.all) {
            user.notifications.forEach((n) => {
                n.read = true;
            });
        } else if (req.body.id) {
            const sub = user.notifications.id(req.body.id);
            if (sub) sub.read = true;
        }
        await user.save();
        res.status(200).json({ success: true });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update comparison list
// @route   PUT /api/users/comparison
// @access  Private
exports.updateComparisonList = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        user.comparisonList = req.body.carIds;
        await user.save();
        res.status(200).json({ success: true, data: user.comparisonList });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
