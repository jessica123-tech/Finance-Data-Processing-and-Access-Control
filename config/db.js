const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/accessledger';
    const conn = await mongoose.connect(uri);
    
    const host = conn.connection.host;
    if (host.includes('mongodb.net')) {
      console.log('\x1b[42m\x1b[30m%s\x1b[0m', `  ðŸŒ CLOUD DATABASE CONNECTED: ATLAS Cluster `);
    } else {
      console.log(`\x1b[44m\x1b[37m%s\x1b[0m`, `  ðŸ   LOCAL DATABASE CONNECTED: ${host} `);
    }
  } catch (error) {
    console.error(`\x1b[41m\x1b[37m%s\x1b[0m`, `  â Œ ERROR CONNECTING TO DATABASE: ${error.message} `);
    if (error.message.includes('whitelisted')) {
      console.log('\x1b[43m\x1b[30m%s\x1b[0m', '  âš ï¸  ACTION REQUIRED: Add your current IP address to the MongoDB Atlas whitelist. ');
    }
  }
};

module.exports = connectDB;
