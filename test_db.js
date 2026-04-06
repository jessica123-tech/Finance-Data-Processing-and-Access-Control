const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
  console.log('Attempting to connect to:', process.env.MONGO_URI.replace(/:([^:@]+)@/, ':****@'));
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Successfully connected to MongoDB');
    const User = require('./models/User');
    const user = await User.findOne({ email: 'kajal@jat.com' });
    if (user) {
      console.log('User found:', user.email);
    } else {
      console.log('User not found');
    }
  } catch (err) {
    console.error('Connection error:', err.message);
    if (err.reason) console.error('Reason:', err.reason);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

testConnection();
