const express = require('express');
const router = express.Router();
const { registerUser, loginUser, verifyOtp, verifySignupOtp, logoutAll } = require('../controllers/authController');
const { loginLimiter } = require('../middleware/rateLimiter');
const { protect } = require('../middleware/auth');

router.post('/register', registerUser);
router.post('/login', loginLimiter, loginUser);
router.post('/verify-otp', verifyOtp);
router.post('/verify-signup-otp', verifySignupOtp);
router.post('/logout-all', protect, logoutAll);

module.exports = router;
