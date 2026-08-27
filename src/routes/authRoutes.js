const express = require('express');
const rateLimit = require('express-rate-limit');
const auth = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../middlewares/validators');

const router = express.Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
});

router.get('/registro', auth.showRegister);
router.post('/registro', registerValidation, auth.register);
router.get('/login', auth.showLogin);
router.post('/login', loginLimiter, loginValidation, auth.login);
router.post('/logout', auth.logout);

module.exports = router;
