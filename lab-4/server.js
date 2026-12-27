const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const products = [
  { id: 1, name: 'Wireless Headphones', price: 2999 },
  { id: 2, name: 'Smart Watch', price: 4999 },
  { id: 3, name: 'Backpack', price: 1999 },
  { id: 4, name: 'Running Shoes', price: 3499 },
  { id: 5, name: 'Sunglasses', price: 1499 }
];

// The one API route
app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

// Serve the HTML page from the same server, so no CORS setup is needed
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
