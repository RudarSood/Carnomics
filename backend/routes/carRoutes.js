const express = require('express');
const { getCars, getCar, addCar } = require('../controllers/carController');

const router = express.Router();

router.get('/', getCars);
router.get('/:id', getCar);
router.post('/', addCar);

module.exports = router;
