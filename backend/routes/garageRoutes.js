const express = require('express');
const {
    getGarageVehicles,
    addGarageVehicle,
    getGarageVehicle,
    updateGarageVehicle,
    deleteGarageVehicle,
    addVehicleReminder,
    getVehicleReminders,
    updateVehicleReminder,
    deleteVehicleReminder,
    getLatestVehicleTelemetry,
    streamGarageTelemetry
} = require('../controllers/garageController');
const { protect, protectSSE } = require('../middleware/auth');

const router = express.Router();

router.get('/stream', protectSSE, streamGarageTelemetry);

router.use(protect);

router.get('/vehicles', getGarageVehicles);
router.post('/vehicles', addGarageVehicle);
router.get('/vehicles/:id', getGarageVehicle);
router.patch('/vehicles/:id', updateGarageVehicle);
router.delete('/vehicles/:id', deleteGarageVehicle);

router.post('/vehicles/:id/reminders', addVehicleReminder);
router.get('/vehicles/:id/reminders', getVehicleReminders);
router.get('/vehicles/:id/telemetry/latest', getLatestVehicleTelemetry);

router.patch('/reminders/:reminderId', updateVehicleReminder);
router.delete('/reminders/:reminderId', deleteVehicleReminder);

module.exports = router;
