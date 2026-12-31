const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { loadSecrets } = require('./lib/secrets');

dotenv.config();

const app = express();
app.set('trust proxy', 1);

const setupSwagger = require('./swagger');

// The site and its subdomains, plus localhost while developing.
const isAllowedOrigin = (origin) => (
  /^https:\/\/([a-z0-9-]+\.)*vinishpurohit\.in$/.test(origin)
  || (process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
);

const corsOptions = {
  origin: (origin, callback) => callback(null, !origin || isAllowedOrigin(origin)),
};

app.use(helmet({
  // The website shows images served from this API's domain.
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/enquiries', require('./routes/enquiryRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/experience', require('./routes/experienceRoutes'));
app.use('/api/skills', require('./routes/skillRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api', require('./routes/analyticsRoutes'));

const fs = require('fs');
const path = require('path');
const uploadsDir = path.join(__dirname, 'uploads');
const imagesDir = path.join(__dirname, 'images');
fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir, { maxAge: '1y', immutable: true }));
app.use('/images', express.static(imagesDir, { maxAge: '7d' }));

app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running', database: 'PostgreSQL' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.statusCode || err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status < 500 && err.message ? err.message : 'Server error' });
});

// Initialize Swagger
setupSwagger(app);

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(loadSecrets)
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error(`Startup error: ${error.message}`);
      process.exit(1);
    });
}

module.exports = app;
