const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const app = require('./src/app');
const db = require('./src/models');

dotenv.config();

const PORT = process.env.PORT || 5000;



// Test database connection and sync models
db.sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connected successfully');
    
    // Sync models (creates tables if they don't exist)
    return db.sequelize.sync({ alter: true }); // Use { force: true } to drop and recreate
  })
  .then(() => {
    console.log('✅ Database synced');
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  });
