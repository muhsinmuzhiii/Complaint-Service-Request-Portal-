const express = require('express');
const router = express.Router();
const { register, login, logout } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

router.get('/me', auth, (req, res) => {
  res.json({ message: 'You are logged in', user: req.user });
});

router.get('/support-only', auth, requireRole('SUPPORT'), (req, res) => {
  res.json({ message: 'Welcome, support staff' });
});
module.exports = router;