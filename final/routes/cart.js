const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { Q, T, SHIPPING } = require('../config');
const router = express.Router();

// Go back to the page the form was on (only the path, never another website)
function back(req) {
  try {
    return new URL(req.get('referer')).pathname;
  } catch {
    return '/';
  }
}

const findProduct = id => (mongoose.isValidObjectId(id) ? Product.findById(id) : null);

router.post('/add/:id', async (req, res) => {
  const product = await findProduct(req.params.id);
  const qty = Number(req.body?.qty ?? 1);

  if (!product) {
    req.flash('error', 'Product not found');
  } else if (product.stock < 1) {
    req.flash('error', `${product.name} is out of stock`);
  } else if (!Number.isInteger(qty) || qty < 1) {
    req.flash('error', 'Quantity must be a whole number, 1 or more');
  } else {
    const cart = req.session.cart || [];
    const item = cart.find(entry => entry.productId === req.params.id);
    const limit = Math.min(Q, product.stock);
    if ((item ? item.qty : 0) + qty > limit) {
      req.flash('error', `You can have at most ${limit} of ${product.name} in your cart`);
    } else {
      if (item) item.qty += qty;
      else cart.push({ productId: req.params.id, qty });
      req.session.cart = cart;
      req.flash('success', `${product.name} added to cart`);
    }
  }
  res.redirect(back(req));
});

router.get('/', async (req, res) => {
  const cart = req.session.cart || [];
  // One query for all products in the cart
  const products = await Product.find({ _id: { $in: cart.map(item => item.productId) } });
  const items = cart
    .map(item => ({ qty: item.qty, product: products.find(p => p.id === item.productId) }))
    .filter(item => item.product)
    .map(item => ({ ...item, lineTotal: item.product.price * item.qty }));

  // Drop products that were deleted from the database
  if (items.length < cart.length) {
    req.session.cart = items.map(item => ({ productId: item.product.id, qty: item.qty }));
    res.locals.cartCount = items.reduce((sum, item) => sum + item.qty, 0);
    res.locals.flash.error.push('A product in your cart is no longer available and was removed');
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = items.length === 0 || subtotal >= T ? 0 : SHIPPING;
  res.render('cart', {
    title: 'Your Cart',
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    remaining: T - subtotal
  });
});

router.post('/update/:id', async (req, res) => {
  const cart = req.session.cart || [];
  const item = cart.find(entry => entry.productId === req.params.id);
  const qty = Number(req.body?.qty);

  if (item && Number.isInteger(qty)) {
    if (qty <= 0) {
      req.session.cart = cart.filter(entry => entry !== item);
      req.flash('success', 'Item removed');
    } else {
      const product = await findProduct(req.params.id);
      const limit = product ? Math.min(Q, product.stock) : 0;
      if (qty > limit) {
        req.flash('error', product ? `You can have at most ${limit} of ${product.name} in your cart` : 'Product not found');
      } else {
        item.qty = qty;
        req.flash('success', 'Cart updated');
      }
    }
  } else {
    req.flash('error', 'Could not update that item');
  }
  res.redirect('/cart');
});

router.post('/remove/:id', (req, res) => {
  req.session.cart = (req.session.cart || []).filter(item => item.productId !== req.params.id);
  req.flash('success', 'Item removed');
  res.redirect('/cart');
});

router.post('/clear', (req, res) => {
  req.session.cart = [];
  req.flash('success', 'Cart cleared');
  res.redirect('/cart');
});

module.exports = router;
