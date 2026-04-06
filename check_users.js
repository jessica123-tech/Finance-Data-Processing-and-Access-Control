const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const checkUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ email: 'kajal@jat.com' });
    if (user) {
      console.log('User found:', {
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        isDeleted: user.isDeleted,
      });
    } else {
      console.log('User kajal@jat.com not found');
      const allUsers = await User.find({}, 'email role isActive');
      console.log('All users in DB:', allUsers);
    }
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkUsers();
