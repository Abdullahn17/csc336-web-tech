// Shared cart logic, used on every page.
// The cart is an in-memory array; localStorage keeps a copy so it survives page changes.
const MAX_QTY = 10;
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('cart'));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-count').textContent = count;
}

function addToCart(id, qty = 1) {
  const item = cart.find(entry => entry.id === id);
  if (item) {
    item.qty = Math.min(item.qty + qty, MAX_QTY);
  } else {
    cart = [...cart, { id, qty: Math.min(qty, MAX_QTY) }];
  }
  saveCart();
}

const formatPrice = amount => `Rs. ${amount.toLocaleString('en-US')}`;

async function fetchProducts() {
  const response = await fetch('/api/products');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

updateCartCount();
// Keep the count right when using the Back button or another tab
window.addEventListener('pageshow', () => { cart = loadCart(); updateCartCount(); });

// Show Login or Logout in the header
const authLink = document.getElementById('auth-link');
if (localStorage.getItem('token')) {
  authLink.textContent = `Logout (${localStorage.getItem('userName')})`;
  authLink.addEventListener('click', event => {
    event.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    location.reload();
  });
}
