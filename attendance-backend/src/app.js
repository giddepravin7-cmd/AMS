const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middlewares/errorHandler');
const attendanceRoutes = require('./routes/attendance');
const leaveRoutes = require('./routes/leaveRoutes');
const regularizationRoutes = require('./routes/regularizationRoutes');
const shiftRoutes = require('./routes/shiftRoutes');
const profileRoutes = require('./routes/profileRoutes'); // ADD THIS

// ADD THIS LINE - Import models with associations
const db = require('./models');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/regularization', regularizationRoutes);
app.use('/api/shift', shiftRoutes);
app.use('/api/profile', profileRoutes); // ADD THIS

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handler (must be last)
app.use(errorHandler);

// ADD THIS SECTION - Database sync and server start
const PORT = process.env.PORT || 5000;

db.sequelize.sync({ alter: false })
  .then(() => {
    console.log('✅ Database synced successfully');
    console.log('✅ Model associations loaded');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Database sync error:', err);
    process.exit(1);
  });

module.exports = app;