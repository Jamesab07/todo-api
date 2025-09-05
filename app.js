const path = require('path');
const express = require('express');
const morgan = require('morgan');
const globalErrorHandler = require('./src/middleware/error');

const userRoutes = require('./src/routes/userRoutes');
const taskRoute = require('./src/routes/taskRoute');
const authRoutes = require('./src/routes/authRoutes');
require('./src/utils/reminder');

const app = express();

// Body Parser
app.use(express.json());

// Serving static files
app.use(express.static(path.join(__dirname, '/src/public')));

app.get('/', (req, res) => {
  res.json({ message: 'Welcome To My Localhost' });
});

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use('/todo/v1/users', userRoutes);
app.use('/todo/v1/auth', authRoutes);
app.use('/todo/v1/task', taskRoute);

app.use(globalErrorHandler);

app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  console.log(req.requestTime);
  next();
});

module.exports = app;
