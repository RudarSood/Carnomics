const express = require('express');
const { getServiceRecords, addServiceRecord } = require('../controllers/serviceController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All service routes are protected

router.get('/', getServiceRecords);
router.post('/', addServiceRecord);

module.exports = router;
