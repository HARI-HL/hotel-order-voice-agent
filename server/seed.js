/**
 * Seed Script — adds Aanandham restaurant menu items to MongoDB
 * Run: node seed.js   (from the server/ directory)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('./models/Menu');

const MENU_ITEMS = [
  { name: 'Parotta',           price: 20,  category: 'Bread',    isAvailable: true },
  { name: 'Egg Parotta',       price: 40,  category: 'Bread',    isAvailable: true },
  { name: 'Chapati',           price: 15,  category: 'Bread',    isAvailable: true },
  { name: 'Kothu Parotta',     price: 70,  category: 'Bread',    isAvailable: true },
  { name: 'Chicken Curry',     price: 80,  category: 'Chicken',  isAvailable: true },
  { name: 'Chicken 65',        price: 90,  category: 'Chicken',  isAvailable: true },
  { name: 'Chicken Biryani',   price: 120, category: 'Chicken',  isAvailable: true },
  { name: 'Pepper Chicken',    price: 95,  category: 'Chicken',  isAvailable: true },
  { name: 'Fried Rice',        price: 60,  category: 'Rice',     isAvailable: true },
  { name: 'Curd Rice',         price: 40,  category: 'Rice',     isAvailable: true },
  { name: 'Veg Biryani',       price: 90,  category: 'Rice',     isAvailable: true },
  { name: 'Lemon Rice',        price: 45,  category: 'Rice',     isAvailable: true },
  { name: 'Egg Curry',         price: 50,  category: 'Egg',      isAvailable: true },
  { name: 'Egg Omelette',      price: 25,  category: 'Egg',      isAvailable: true },
  { name: 'Mutton Curry',      price: 150, category: 'Mutton',   isAvailable: true },
  { name: 'Fish Fry',          price: 100, category: 'Fish',     isAvailable: true },
  { name: 'Paneer Butter Masala', price: 85, category: 'Vegetarian', isAvailable: true },
  { name: 'Veg Curry',         price: 55,  category: 'Vegetarian', isAvailable: true },
  { name: 'Curd',              price: 20,  category: 'Sides',    isAvailable: true },
  { name: 'Gulab Jamun',       price: 30,  category: 'Dessert',  isAvailable: true },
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
