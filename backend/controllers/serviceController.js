const ServiceRecord = require('../models/ServiceRecord');

// @desc    Get all service records for a user
// @route   GET /api/services
// @access  Private
exports.getServiceRecords = async (req, res) => {
    try {
        const records = await ServiceRecord.find({ user: req.user.id });
        res.status(200).json({ success: true, count: records.length, data: records });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Add service record
// @route   POST /api/services
// @access  Private
exports.addServiceRecord = async (req, res) => {
    try {
        req.body.user = req.user.id;
        const record = await ServiceRecord.create(req.body);
        res.status(201).json({ success: true, data: record });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
