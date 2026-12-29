require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Product = require('./models/Product');
const { P } = require('./config');

const E = 'Electronics', F = 'Fashion', H = 'Home & Living';
// name, price, category, image, stock, description
const rows = [
  ['Wireless Headphones', 2999, E, '/images/1.jpg', 10, 'Over-ear wireless headphones with clear sound and a built-in microphone.'],
  ['Smart Watch', 4999, E, '/images/2.jpg', 10, 'Tracks your steps and shows notifications on your wrist.'],
  ['Backpack', 1999, F, '/images/3.jpg', 10, 'Roomy backpack with space for a laptop and books.'],
  ['Running Shoes', 3499, F, '/images/4.jpg', 10, 'Lightweight shoes with a cushioned sole for daily runs.'],
  ['Sunglasses', 1499, F, '/images/5.jpg', 3, 'Stylish sunglasses with UV protection.'],
  ['Water Bottle', 899, H, '/images/6.jpg', 10, 'Leak-proof bottle for college, gym and travel.'],
  ['Desk Lamp', 1299, H, '/images/7.jpg', 10, 'Compact lamp with soft light for late-night study.'],
  ['Bluetooth Speaker', 2499, E, '/images/8.jpg', 10, 'Portable speaker with clear sound and deep bass.'],
  ['Power Bank', 2199, E, '', 10, '10000 mAh power bank with fast charging.'],
  ['Cotton T-Shirt', 799, F, '', 10, 'Soft cotton t-shirt for everyday wear.'],
  ['Coffee Mug', 499, H, '', 10, 'Ceramic mug that holds 350 ml.'],
  ['Wall Clock', 1799, H, '', 0, 'Silent wall clock with a simple dial.']
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  await Product.deleteMany({});
  const products = rows.slice(0, P).map(([name, price, category, image, stock, description]) =>
    ({ name, price, category, image, stock, description }));
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products`);
  await mongoose.disconnect();
}

seed().catch(error => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
