const express = require('express');
const router = express.Router();
const {
  login,
  getMe,
  logout
} = require('../controllers/authController');
const { protectRoute } = require('../middleware/auth');

// Public routes
router.post('/login', login);

// Protected routes
router.get('/me', protectRoute, getMe);
router.post('/logout', protectRoute, logout);

module.exports = router;