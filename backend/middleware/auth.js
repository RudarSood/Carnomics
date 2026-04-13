const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function attachUserFromToken(token, req, res, next) {
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id);
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
        }
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }
}

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    return attachUserFromToken(token, req, res, next);
};

const protectSSE = async (req, res, next) => {
    const tokenFromQuery = req.query.token;
    return attachUserFromToken(tokenFromQuery, req, res, next);
};

module.exports = { protect, protectSSE };
