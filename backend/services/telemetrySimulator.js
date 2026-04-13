const VehicleTelemetry = require('../models/VehicleTelemetry');
const GarageVehicle = require('../models/GarageVehicle');
const { getTelemetryProvider } = require('./telemetryProviders/providerRegistry');

const intervalHandles = new Map();
const userSubscribers = new Map();

function makeEvent(event, payload) {
    return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}

function subscribeUser(userId, res) {
    const key = String(userId);
    const list = userSubscribers.get(key) || new Set();
    list.add(res);
    userSubscribers.set(key, list);
}

function unsubscribeUser(userId, res) {
    const key = String(userId);
    const list = userSubscribers.get(key);
    if (!list) return;
    list.delete(res);
    if (list.size === 0) userSubscribers.delete(key);
}

function broadcastToUser(userId, event, payload) {
    const key = String(userId);
    const list = userSubscribers.get(key);
    if (!list || list.size === 0) return;
    const body = makeEvent(event, payload);
    for (const res of list) {
        try {
            res.write(body);
        } catch (_) {
            // Client likely disconnected; ignore write failures.
        }
    }
}

async function generateTick(vehicleId) {
    const vehicle = await GarageVehicle.findById(vehicleId).select('_id user');
    if (!vehicle) {
        stopVehicleSimulation(vehicleId);
        return;
    }

    const previous = await VehicleTelemetry.findOne({ vehicle: vehicle._id }).sort({ generatedAt: -1 });
    const sample = getTelemetryProvider().nextTelemetry(previous || {});

    const doc = await VehicleTelemetry.create({
        user: vehicle.user,
        vehicle: vehicle._id,
        ...sample
    });

    // Keep only recent history to avoid unbounded growth.
    await VehicleTelemetry
        .find({ vehicle: vehicle._id })
        .sort({ generatedAt: -1 })
        .skip(40)
        .then(rows => {
            if (!rows.length) return null;
            return VehicleTelemetry.deleteMany({ _id: { $in: rows.map(r => r._id) } });
        });

    broadcastToUser(vehicle.user, 'telemetry', {
        vehicleId: String(vehicle._id),
        telemetry: doc
    });
}

function ensureVehicleSimulation(vehicleId) {
    const key = String(vehicleId);
    if (intervalHandles.has(key)) return;
    const handle = setInterval(() => {
        generateTick(key).catch(() => {
            // Keep simulator resilient; ignore one-off generation failures.
        });
    }, 7000);
    intervalHandles.set(key, handle);
}

function stopVehicleSimulation(vehicleId) {
    const key = String(vehicleId);
    const handle = intervalHandles.get(key);
    if (!handle) return;
    clearInterval(handle);
    intervalHandles.delete(key);
}

async function ensureUserVehicleSimulations(userId) {
    const vehicles = await GarageVehicle.find({ user: userId }).select('_id');
    const activeIds = new Set(vehicles.map(v => String(v._id)));
    vehicles.forEach(v => ensureVehicleSimulation(v._id));

    for (const key of intervalHandles.keys()) {
        const belongsToUser = vehicles.some(v => String(v._id) === key);
        if (belongsToUser && !activeIds.has(key)) stopVehicleSimulation(key);
    }
}

async function getLatestTelemetry(vehicleId) {
    return VehicleTelemetry.findOne({ vehicle: vehicleId }).sort({ generatedAt: -1 });
}

async function seedTelemetryIfMissing(vehicle) {
    const latest = await getLatestTelemetry(vehicle._id);
    if (latest) return latest;
    const sample = getTelemetryProvider().nextTelemetry({});
    return VehicleTelemetry.create({
        user: vehicle.user,
        vehicle: vehicle._id,
        ...sample
    });
}

module.exports = {
    subscribeUser,
    unsubscribeUser,
    broadcastToUser,
    ensureVehicleSimulation,
    stopVehicleSimulation,
    ensureUserVehicleSimulations,
    getLatestTelemetry,
    seedTelemetryIfMissing
};
