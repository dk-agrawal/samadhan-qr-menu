const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

const healthRoutes = require('./routes/healthRoutes');
const publicRestaurantRoutes = require('./routes/publicRestaurantRoutes');
const publicMenuRoutes = require('./routes/publicMenuRoutes');
const publicOrderRoutes = require('./routes/publicOrderRoutes');
const errorHandler = require('./middleware/errorHandler');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.use(helmet());
app.use(hpp());

app.use((req, res, next) => {
  if (req.body) {
    req.body = mongoSanitize.sanitize(req.body);
  }

  if (req.params) {
    const sanitizedParams = mongoSanitize.sanitize({ ...req.params });
    Object.assign(req.params, sanitizedParams);
  }

  next();
});

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: '20kb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', limiter);
app.use('/api', healthRoutes);
app.use('/api/public/restaurants', publicMenuRoutes);
app.use('/api/public/restaurants', publicRestaurantRoutes);
app.use('/api/public/orders', publicOrderRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

module.exports = app;
