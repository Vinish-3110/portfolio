const express = require('express');
const asyncHandler = require('express-async-handler');
const adminAuth = require('../middleware/adminAuth');
const { receiveFile, saveImage, isPdf } = require('../lib/imageUpload');
const { storeResume } = require('./profileRoutes');

const router = express.Router();

// @access  Admin
router.post('/', adminAuth, receiveFile('file'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  if (isPdf(req.file.buffer)) {
    const profile = await storeResume(req, req.file);
    const storedPath = profile.resume_url.replace(/^https?:\/\/[^/]+/, '');
    return res.json({ url: storedPath, stored: 'database' });
  }

  const url = saveImage(req.file.buffer);
  if (!url) {
    return res.status(400).json({ message: 'Only PDF, JPG, PNG, GIF, WebP and AVIF files are allowed' });
  }
  res.json({ url, stored: 'disk' });
}));

module.exports = router;
