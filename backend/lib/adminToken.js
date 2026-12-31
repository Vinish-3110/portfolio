const crypto = require('crypto');
const { getSecret } = require('./secrets');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest();

const safeEqual = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));

// The admin credentials are part of the key, so changing them signs everyone out.
const sign = (payload) => crypto
  .createHmac('sha256', getSecret('admin_token'))
  .update(JSON.stringify([payload, process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD]))
  .digest('base64url');

const createAdminToken = (now = Date.now()) => {
  const payload = Buffer.from(JSON.stringify({ exp: now + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
};

const verifyAdminToken = (token, now = Date.now()) => {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2 || !safeEqual(parts[1], sign(parts[0]))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    return Number.isFinite(exp) && exp > now;
  } catch {
    return false;
  }
};

module.exports = { createAdminToken, verifyAdminToken, safeEqual, TOKEN_TTL_MS };
