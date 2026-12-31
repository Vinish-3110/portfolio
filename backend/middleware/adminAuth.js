const { verifyAdminToken } = require('../lib/adminToken');

const adminAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');

  if (!verifyAdminToken(token)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  next();
};

module.exports = adminAuth;
