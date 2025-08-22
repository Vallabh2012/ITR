import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../src/models/Product.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce_basic';

const sample = [
  { title: 'T-shirt', description: 'Comfortable cotton tee', price: 19.99, image: '' },
  { title: 'Jeans', description: 'Slim fit denim', price: 49.99, image: '' },
  { title: 'Sneakers', description: 'Casual sneakers', price: 79.99, image: '' },
  { title: 'Backpack', description: 'Everyday carry backpack', price: 39.99, image: '' }
];

(async () => {
  try {
    await mongoose.connect(MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(sample);
    console.log('Seeded products:', sample.length);
    process.exit(0);
  } catch (e) {
    console.error('Seed failed:', e.message);
    process.exit(1);
  }
})();
