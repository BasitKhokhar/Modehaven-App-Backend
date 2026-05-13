
const express = require('express');
const router = express.Router();
const { signup, login, refreshToken, googleAuth,adminSignup,adminLogin,adminRefresh } = require('../controllers/authController');
router.post('/signup', signup);
router.post('/login', login);
router.post('/refresh', refreshToken);

router.post('/google', googleAuth);

// Admin related
router.post('/admin/signup', adminSignup);
router.post('/admin/login', adminLogin);
router.post('/refresh', adminRefresh);


module.exports = router;