const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const { createComplaint, getComplaints } = require('../controllers/complaintController');

router.post('/', auth, requireRole('REQUESTER'), createComplaint);
router.get('/', auth, getComplaints);

module.exports = router;