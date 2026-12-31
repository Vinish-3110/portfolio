const crypto = require('crypto');
const { query } = require('../config/db');

const values = {};

// An environment variable wins. Otherwise the secret is generated once and kept in
// Postgres, so it survives restarts without any extra deployment setup.
const loadSecret = async (name, envName) => {
  if (process.env[envName]) {
    values[name] = process.env[envName];
    return;
  }
  await query(
    'INSERT INTO app_secrets (name, value) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING',
    [name, crypto.randomBytes(32).toString('hex')]
  );
  const { rows } = await query('SELECT value FROM app_secrets WHERE name = $1', [name]);
  values[name] = rows[0].value;
};

const loadSecrets = async () => {
  await loadSecret('admin_token', 'ADMIN_TOKEN_SECRET');
  await loadSecret('ip_hash_salt', 'IP_HASH_SALT');
};

const getSecret = (name) => {
  if (!values[name]) throw new Error(`Secret ${name} is not loaded`);
  return values[name];
};

module.exports = { loadSecrets, getSecret };
