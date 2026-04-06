const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Transaction = require('./models/Transaction');

dotenv.config();

const migrate = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('--- Migration Started ---');
        
        const transactions = await Transaction.find({ userId: { $exists: false } });
        console.log(`Found ${transactions.length} records to update...`);
        
        for (const t of transactions) {
            t.userId = t.createdBy;
            await t.save();
        }
        
        console.log('--- Migration Successful ---');
        process.exit(0);
    } catch (err) {
        console.error('Migration Failed:', err.message);
        process.exit(1);
    }
};

migrate();
