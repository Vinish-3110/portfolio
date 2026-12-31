const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const asyncHandler = require('express-async-handler');
const { rateLimit } = require('express-rate-limit');
const adminAuth = require('../middleware/adminAuth');
const { notifyEnquiry } = require('../lib/mailer');

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many messages. Please try again in 15 minutes.' },
});

const text = (value) => (typeof value === 'string' ? value.trim() : '');

const validateEnquiry = ({ name, email, message }) => {
  if (!name || name.length > 100 || /[\r\n]/.test(name)) return 'Enter your name (up to 100 characters)';
  if (email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return 'Enter a valid email address';
  if (!message || message.length > 5000) return 'Enter a message (up to 5000 characters)';
  return null;
};

// @desc    Submit enquiry
// @route   POST /api/enquiries
router.post('/', enquiryLimiter, asyncHandler(async (req, res) => {
  const body = req.body || {};

  // Hidden form field that people never see. Bots fill it in, so pretend it worked.
  if (text(body.website)) return res.status(201).json({ message: 'Enquiry received' });

  const enquiry = { name: text(body.name), email: text(body.email), message: text(body.message) };
  const problem = validateEnquiry(enquiry);
  if (problem) return res.status(400).json({ message: problem });

  await Enquiry.create(enquiry);
  notifyEnquiry(enquiry);
  res.status(201).json({ message: 'Enquiry received' });
}));

// @desc    Get all enquiries
// @route   GET /api/enquiries
// @access  Admin
router.get('/', adminAuth, asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find();
  res.json(enquiries);
}));

router.delete('/:id', adminAuth, asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.remove(req.params.id);
  if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
  res.json({ message: 'Enquiry removed' });
}));

module.exports = router;
