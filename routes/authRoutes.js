const express = require('express');
const router = express.Router();
const { register, login, logout, getSupportUsers, createSupportUser } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

router.get('/me', auth, (req, res) => {
  res.json({ message: 'You are logged in', user: req.user });
});

router.get('/support-users', auth, requireRole('SUPPORT'), getSupportUsers);
router.get('/support-users', auth, requireRole('SUPPORT'), getSupportUsers);
router.post('/support-users', auth, requireRole('SUPPORT'), createSupportUser);

router.get('/support-only', auth, requireRole('SUPPORT'), (req, res) => {
  res.json({ message: 'Welcome, support staff' });
});
module.exports = router;