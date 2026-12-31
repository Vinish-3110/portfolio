const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { createAdminToken, safeEqual } = require('../lib/adminToken');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again in 15 minutes.' },
});

router.post('/login', loginLimiter, (req, res) => {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || ADMIN_PASSWORD === 'change-me') {
    return res.status(503).json({
      message: 'Admin login is disabled until ADMIN_PASSWORD is set to a real password on the server.',
    });
  }

  const { username, password } = req.body || {};
  const usernameOk = safeEqual(username ?? '', ADMIN_USERNAME);
  const passwordOk = safeEqual(password ?? '', ADMIN_PASSWORD);
  if (!usernameOk || !passwordOk) {
    return res.status(401).json({ message: 'Invalid Credentials' });
  }

  res.json({ token: createAdminToken(), isAdmin: true });
});

module.exports = router;
