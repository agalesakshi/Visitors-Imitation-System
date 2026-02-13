const express = require('express');
const router = express.Router();

const { login, register } = require('../Controllers/authController');
const auth = require('../Middleware/authMiddleware');
const role = require('../Middleware/rolemiddleware');

// 🔐 Public Auth Routes
router.post('/register', register);
router.post('/login', login);

// 🛡️ Protected Routes by Role

// Admin Dashboard
router.get('/admin/dashboard', auth, role('admin'), (req, res) => {
  res.status(200).json({ message: 'Admin access granted', user: req.user });
});

// Employee Dashboard
// router.get('/employee/dashboard', auth, role('employee'), (req, res) => {
//   res.status(200).json({ message: 'Welcome Employee', user: req.user });
// });

// Supervisor Dashboard
router.get('/supervisor/dashboard', auth, role('supervisor'), (req, res) => {
  res.status(200).json({ message: 'Welcome Supervisor', user: req.user });
});

module.exports = router;
