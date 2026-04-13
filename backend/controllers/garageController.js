const GarageVehicle = require('../models/GarageVehicle');
const VehicleReminder = require('../models/VehicleReminder');
const VehicleTelemetry = require('../models/VehicleTelemetry');
const { evaluateVehicleCondition } = require('../services/conditionEngine');
const telemetrySimulator = require('../services/telemetrySimulator');

async function findOwnedVehicle(userId, vehicleId) {
    return GarageVehicle.findOne({ _id: vehicleId, user: userId });
}

async function getConditionForVehicle(userId, vehicleId) {
    const [telemetry, reminders] = await Promise.all([
        telemetrySimulator.getLatestTelemetry(vehicleId),
        VehicleReminder.find({ user: userId, vehicle: vehicleId })
    ]);
    return evaluateVehicleCondition({ telemetry, reminders });
}

// @desc    Get user's garage vehicles
// @route   GET /api/garage/vehicles
// @access  Private
exports.getGarageVehicles = async (req, res) => {
    try {
        await telemetrySimulator.ensureUserVehicleSimulations(req.user.id);
        const vehicles = await GarageVehicle.find({ user: req.user.id }).sort({ createdAt: -1 });
        const enriched = await Promise.all(
            vehicles.map(async vehicle => {
                const [telemetry, reminders] = await Promise.all([
                    telemetrySimulator.getLatestTelemetry(vehicle._id),
                    VehicleReminder.find({ user: req.user.id, vehicle: vehicle._id })
                ]);
                const condition = evaluateVehicleCondition({ telemetry, reminders });
                const dueCount = reminders.filter(r => r.status !== 'Done').length;
                return { ...vehicle.toObject(), latestTelemetry: telemetry, condition, dueReminders: dueCount };
            })
        );
        res.status(200).json({ success: true, count: enriched.length, data: enriched });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Add a garage vehicle
// @route   POST /api/garage/vehicles
// @access  Private
exports.addGarageVehicle = async (req, res) => {
    try {
        const payload = {
            user: req.user.id,
            nickname: req.body.nickname,
            plateNumber: req.body.plateNumber,
            make: req.body.make,
            model: req.body.model,
            year: req.body.year
        };
        const created = await GarageVehicle.create(payload);
        telemetrySimulator.ensureVehicleSimulation(created._id);
        await telemetrySimulator.seedTelemetryIfMissing(created);
        res.status(201).json({ success: true, data: created });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get one garage vehicle
// @route   GET /api/garage/vehicles/:id
// @access  Private
exports.getGarageVehicle = async (req, res) => {
    try {
        const vehicle = await findOwnedVehicle(req.user.id, req.params.id);
        if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

        telemetrySimulator.ensureVehicleSimulation(vehicle._id);
        const [telemetry, reminders] = await Promise.all([
            telemetrySimulator.seedTelemetryIfMissing(vehicle),
            VehicleReminder.find({ user: req.user.id, vehicle: vehicle._id }).sort({ dueDate: 1 })
        ]);

        const condition = evaluateVehicleCondition({ telemetry, reminders });
        res.status(200).json({
            success: true,
            data: { ...vehicle.toObject(), latestTelemetry: telemetry, reminders, condition }
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update garage vehicle
// @route   PATCH /api/garage/vehicles/:id
// @access  Private
exports.updateGarageVehicle = async (req, res) => {
    try {
        const vehicle = await findOwnedVehicle(req.user.id, req.params.id);
        if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

        const updatable = ['nickname', 'plateNumber', 'make', 'model', 'year'];
        for (const field of updatable) {
            if (req.body[field] !== undefined) vehicle[field] = req.body[field];
        }
        await vehicle.save();

        res.status(200).json({ success: true, data: vehicle });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Delete garage vehicle
// @route   DELETE /api/garage/vehicles/:id
// @access  Private
exports.deleteGarageVehicle = async (req, res) => {
    try {
        const vehicle = await findOwnedVehicle(req.user.id, req.params.id);
        if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

        await Promise.all([
            VehicleReminder.deleteMany({ user: req.user.id, vehicle: vehicle._id }),
            VehicleTelemetry.deleteMany({ user: req.user.id, vehicle: vehicle._id }),
            GarageVehicle.deleteOne({ _id: vehicle._id, user: req.user.id })
        ]);
        telemetrySimulator.stopVehicleSimulation(vehicle._id);
        res.status(200).json({ success: true, message: 'Vehicle deleted' });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Add reminder for a vehicle
// @route   POST /api/garage/vehicles/:id/reminders
// @access  Private
exports.addVehicleReminder = async (req, res) => {
    try {
        const vehicle = await findOwnedVehicle(req.user.id, req.params.id);
        if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

        const reminder = await VehicleReminder.create({
            user: req.user.id,
            vehicle: vehicle._id,
            reminderType: req.body.reminderType,
            dueDate: req.body.dueDate,
            note: req.body.note,
            status: req.body.status || 'Pending'
        });
        res.status(201).json({ success: true, data: reminder });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get reminders for a vehicle
// @route   GET /api/garage/vehicles/:id/reminders
// @access  Private
exports.getVehicleReminders = async (req, res) => {
    try {
        const vehicle = await findOwnedVehicle(req.user.id, req.params.id);
        if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

        const reminders = await VehicleReminder.find({ user: req.user.id, vehicle: vehicle._id }).sort({ dueDate: 1 });
        res.status(200).json({ success: true, count: reminders.length, data: reminders });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update reminder status
// @route   PATCH /api/garage/reminders/:reminderId
// @access  Private
exports.updateVehicleReminder = async (req, res) => {
    try {
        const reminder = await VehicleReminder.findOne({ _id: req.params.reminderId, user: req.user.id });
        if (!reminder) return res.status(404).json({ success: false, message: 'Reminder not found' });

        if (req.body.status !== undefined) reminder.status = req.body.status;
        if (req.body.reminderType !== undefined) reminder.reminderType = req.body.reminderType;
        if (req.body.dueDate !== undefined) reminder.dueDate = req.body.dueDate;
        if (req.body.note !== undefined) reminder.note = req.body.note;
        await reminder.save();
        res.status(200).json({ success: true, data: reminder });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Delete reminder
// @route   DELETE /api/garage/reminders/:reminderId
// @access  Private
exports.deleteVehicleReminder = async (req, res) => {
    try {
        const reminder = await VehicleReminder.findOne({ _id: req.params.reminderId, user: req.user.id });
        if (!reminder) return res.status(404).json({ success: false, message: 'Reminder not found' });
        await VehicleReminder.deleteOne({ _id: reminder._id, user: req.user.id });
        res.status(200).json({ success: true, message: 'Reminder deleted' });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get latest telemetry + condition for a vehicle
// @route   GET /api/garage/vehicles/:id/telemetry/latest
// @access  Private
exports.getLatestVehicleTelemetry = async (req, res) => {
    try {
        const vehicle = await findOwnedVehicle(req.user.id, req.params.id);
        if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

        telemetrySimulator.ensureVehicleSimulation(vehicle._id);
        const [telemetry, reminders, condition] = await Promise.all([
            telemetrySimulator.seedTelemetryIfMissing(vehicle),
            VehicleReminder.find({ user: req.user.id, vehicle: vehicle._id }),
            getConditionForVehicle(req.user.id, vehicle._id)
        ]);

        res.status(200).json({ success: true, data: { telemetry, reminders, condition } });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Stream user telemetry updates (SSE)
// @route   GET /api/garage/stream
// @access  Private
exports.streamGarageTelemetry = async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    telemetrySimulator.subscribeUser(req.user.id, res);
    telemetrySimulator.ensureUserVehicleSimulations(req.user.id).catch(() => null);
    res.write(`event: ready\ndata: ${JSON.stringify({ ok: true })}\n\n`);

    const heartbeat = setInterval(() => {
        try {
            res.write(`event: ping\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`);
        } catch (_) {
            // Stream likely closed; cleanup in close handler.
        }
    }, 20000);

    req.on('close', () => {
        clearInterval(heartbeat);
        telemetrySimulator.unsubscribeUser(req.user.id, res);
    });
};
