const express = require('express');
const router = express.Router();
// Data comes from the database in Task 3
router.get('/', (req, res) => {
  res.render('index', { title: 'Home', products: [] });
});

router.get('/products/:id', (req, res) => {
  res.render('product', { title: 'Product', product: { name: 'Product', price: 0, category: '', description: '', stock: 0 } });
});

module.exports = router;
