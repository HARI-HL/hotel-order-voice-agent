/**
 * Seed Script — adds sample Indian restaurant menu items to MongoDB
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('./models/Menu');

const SAMPLE_MENU = [
  { name: 'Parotta', price: 15, category: 'Bread', isAvailable: true },
  { name: 'Plain Rice', price: 30, category: 'Rice', isAvailable: true },
  { name: 'Egg Fried Rice', price: 60, category: 'Rice', isAvailable: true },
  { name: 'Chicken Biryani', price: 120, category: 'Chicken', isAvailable: true },
  { name: 'Chicken Curry', price: 80, category: 'Chicken', isAvailable: true },
  { name: 'Egg Curry', price: 50, category: 'Egg', isAvailable: true },
  { name: 'Omelette', price: 30, category: 'Egg', isAvailable: true },
  { name: 'Vegetable Kurma', price: 60, category: 'Vegetarian', isAvailable: true },
  { name: 'Dal Tadka', price: 40, category: 'Vegetarian', isAvailable: true },
  { name: 'Sambar', price: 20, category: 'Vegetarian', isAvailable: true },
  { name: 'Chapati', price: 10, category: 'Bread', isAvailable: true },
  { name: 'Naan', price: 20, category: 'Bread', isAvailable: true },
  { name: 'Lassi', price: 40, category: 'Beverage', isAvailable: true },
  { name: 'Tea', price: 15, category: 'Beverage', isAvailable: true },
  { name: 'Gulab Jamun', price: 35, category: 'Dessert', isAvailable: true },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing items
    await MenuItem.deleteMany({});
    console.log('🗑️  Cleared existing menu items');

    // Insert sample items
    const inserted = await MenuItem.insertMany(SAMPLE_MENU);
    console.log(`✨ Seeded ${inserted.length} menu items:`);
    inserted.forEach((item) => {
      console.log(`   - ${item.name} (₹${item.price}) [${item.category}]`);
    });

    console.log('\n🎉 Seed complete! Start your server and check the dashboard.');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
