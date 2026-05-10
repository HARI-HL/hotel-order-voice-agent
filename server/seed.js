/**
 * Seed Script — adds Aanandham restaurant menu items to MongoDB
 * Run: node seed.js   (from the server/ directory)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('./models/Menu');

const MENU_ITEMS = [
  { name: 'Parotta',       price: 20, category: 'Bread',   isAvailable: true },
  { name: 'Chicken Curry', price: 80, category: 'Chicken', isAvailable: true },
  { name: 'Fried Rice',    price: 60, category: 'Rice',    isAvailable: true },
  { name: 'Egg Curry',     price: 50, category: 'Egg',     isAvailable: true },
  { name: 'Egg Parotta',   price: 40, category: 'Bread',   isAvailable: true },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Clear existing items and re-seed
    const deleted = await MenuItem.deleteMany({});
    console.log(`🗑️  Cleared ${deleted.deletedCount} existing menu items`);

    const inserted = await MenuItem.insertMany(MENU_ITEMS);
    console.log(`✨ Seeded ${inserted.length} menu items:`);
    inserted.forEach((item) => {
      console.log(`   ✔  ${item.name.padEnd(15)} ₹${item.price}  [${item.category}]`);
    });

    console.log('\n🎉 Seed complete! Your menu is ready.');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
