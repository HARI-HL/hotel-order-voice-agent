require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('./models/Order');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const deleted = await Order.deleteMany({ 
    customerPhone: { $in: ['+91-9876543210', 'Unknown'] } 
  });
  console.log('🗑️  Deleted', deleted.deletedCount, 'test orders');
  const remaining = await Order.countDocuments();
  console.log('📋 Real orders remaining:', remaining);
  process.exit(0);
}).catch(err => { console.error(err.message); process.exit(1); });
