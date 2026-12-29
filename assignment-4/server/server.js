const path = require('path');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { client, db } = require('./db');
const { SECRET, logger, requireAuth } = require('./middleware');

const app = express();
const PORT = process.env.PORT || 3000;
const products = db.collection('products');
const users = db.collection('users');
const orders = db.collection('orders');
const noId = { projection: { _id: 0 } };
const text = value => (typeof value === 'string' ? value.trim() : '');
const sendToken = (res, status, user) => {
  const token = jwt.sign({ id: String(user._id) }, SECRET, { expiresIn: '2h' });
  res.status(status).json({ token, name: user.name });
};

app.use(logger);
app.use(express.json());

app.get('/api/products', async (req, res) => {
  res.json(await products.find({}, noId).sort({ id: 1 }).toArray());
});

app.get('/api/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Product id must be a number.' });
  const product = await products.findOne({ id }, noId);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json(product);
});

app.post('/api/auth/register', async (req, res) => {
  const name = text(req.body?.name);
  const email = text(req.body?.email).toLowerCase();
  const password = text(req.body?.password);
  if (!name || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email) || password.length < 6) {
    return res.status(400).json({ error: 'Enter a name, a valid email and a password of 6+ characters.' });
  }
  const user = { name, email, passwordHash: await bcrypt.hash(password, 10) };
  try {
    await users.insertOne(user);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'This email is already registered.' });
    throw error;
  }
  sendToken(res, 201, user);
});

app.post('/api/auth/login', async (req, res) => {
  const email = text(req.body?.email).toLowerCase();
  const password = text(req.body?.password);
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
  const user = await users.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  sendToken(res, 200, user);
});

// Protected route: prices and total come from the database, never from the browser
app.post('/api/orders', requireAuth, async (req, res) => {
  const { items, customer } = req.body || {};
  const fields = ['name', 'email', 'phone', 'address'];
  const validItems = Array.isArray(items) && items.length > 0 &&
    items.every(i => Number.isInteger(i?.id) && Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= 10);
  if (!validItems || !fields.every(f => text(customer?.[f]))) {
    return res.status(400).json({ error: 'Order needs cart items and delivery details.' });
  }
  const found = await products.find({ id: { $in: items.map(i => i.id) } }).toArray();
  const lines = items.map(({ id, qty }) => {
    const product = found.find(p => p.id === id);
    return product && { id, qty, name: product.name, price: product.price };
  });
  if (lines.includes(undefined)) return res.status(400).json({ error: 'A product in your cart does not exist.' });
  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const result = await orders.insertOne({
    userId: req.user.id,
    items: lines,
    total,
    customer: Object.fromEntries(fields.map(f => [f, text(customer[f])])),
    createdAt: new Date()
  });
  res.status(201).json({ orderId: String(result.insertedId), total });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use(express.static(path.join(__dirname, '..', 'client')));

app.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? 'Server error.' : 'Bad request.' });
});

async function start() {
  await client.connect();
  await users.createIndex({ email: 1 }, { unique: true });
  // Add new products and update existing ones from the seed file
  for (const product of require('./seed-products.json')) {
    await products.updateOne({ id: product.id }, { $set: product }, { upsert: true });
  }
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

start().catch(error => {
  console.error('Could not start. Is MongoDB running?', error.message);
  process.exit(1);
});
