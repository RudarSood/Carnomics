const express = require('express');
const { register, login, getProfile, updateProfile, getNotifications, markNotificationsRead, updateComparisonList } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

// Protected routes
router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/notifications', getNotifications);
router.patch('/notifications/read', markNotificationsRead);
router.put('/comparison', updateComparisonList);

module.exports = router;
