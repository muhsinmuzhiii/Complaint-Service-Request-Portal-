const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const { getStats } = require('../controllers/dashboardController');

router.get('/stats', auth, requireRole('SUPPORT'), getStats);

module.exports = router;