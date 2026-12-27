// Cart listing, quantity changes, total, and checkout validation
const list = document.getElementById('cart-items');
const totalText = document.getElementById('cart-total');
const statusText = document.getElementById('status');
const form = document.getElementById('checkout-form');
const message = document.getElementById('order-message');
let products = [];

function getLines() {
  return cart
    .map(item => ({ ...item, product: products.find(p => p.id === item.id) }))
    .filter(line => line.product);
}

function renderCart() {
  const lines = getLines();
  list.innerHTML = lines.length === 0
    ? '<p>Your cart is empty. <a href="index.html">Browse products</a></p>'
    : lines.map(({ id, qty, product }) => `
      <div class="card mb-2">
        <div class="card-body d-flex flex-wrap align-items-center gap-3">
          <div class="me-auto">
            <h2 class="h5 mb-1">${product.name}</h2>
            <span>${formatPrice(product.price)} each</span>
          </div>
          <input type="number" class="form-control qty-input" data-id="${id}" value="${qty}" min="1" max="${MAX_QTY}" aria-label="Quantity of ${product.name}">
          <strong class="price">${formatPrice(product.price * qty)}</strong>
          <button type="button" class="btn btn-outline-danger btn-sm" data-remove="${id}">Remove</button>
        </div>
      </div>`).join('');

  const total = lines.reduce((sum, { qty, product }) => sum + product.price * qty, 0);
  totalText.textContent = formatPrice(total);
}

list.addEventListener('change', event => {
  const id = Number(event.target.dataset.id);
  const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(event.target.value)) || 1));
  cart = cart.map(item => (item.id === id ? { ...item, qty } : item));
  saveCart();
  renderCart();
});

list.addEventListener('click', event => {
  const id = Number(event.target.dataset.remove);
  if (!id) return;
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
});

// Regular expression and error message for each field
const rules = {
  name: [/^[A-Za-z][A-Za-z .'-]{2,}$/, 'Enter your name (at least 3 letters).'],
  email: [/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/, 'Enter a valid email, like name@example.com.'],
  phone: [/^(\+92|0)3\d{9}$/, 'Enter a valid mobile number, like 03001234567.'],
  address: [/^[\s\S]{10,}$/, 'Enter your full address (at least 10 characters).']
};

function validateField(id) {
  const input = document.getElementById(id);
  const [pattern, errorText] = rules[id];
  const valid = pattern.test(input.value.trim());
  input.classList.toggle('is-invalid', !valid);
  document.getElementById(`${id}-error`).textContent = valid ? '' : errorText;
  return valid;
}

form.addEventListener('input', event => {
  if (event.target.classList.contains('is-invalid')) validateField(event.target.id);
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  // map first, so that every field shows its error, not only the first one
  const allValid = Object.keys(rules).map(validateField).every(Boolean);
  if (!allValid) {
    message.className = 'mt-3';
    message.textContent = '';
    return;
  }
  if (getLines().length === 0) {
    message.className = 'alert alert-warning mt-3';
    message.textContent = 'Your cart is empty. Add a product first.';
    return;
  }
  const token = localStorage.getItem('token');
  if (!token) {
    showLoginMessage();
    return;
  }
  const customer = Object.fromEntries(Object.keys(rules).map(id => [id, document.getElementById(id).value.trim()]));
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ items: cart, customer })
    });
    const data = await response.json();
    if (response.status === 401) {
      localStorage.removeItem('token');
      showLoginMessage();
      return;
    }
    if (!response.ok) throw new Error(data.error);
    message.className = 'alert alert-success mt-3';
    message.textContent = `Order ${data.orderId} placed. Total: ${formatPrice(data.total)}`;
    cart = [];
    saveCart();
    renderCart();
    form.reset();
  } catch (error) {
    message.className = 'alert alert-danger mt-3';
    message.textContent = `Order failed: ${error.message}`;
  }
});

function showLoginMessage() {
  message.className = 'alert alert-warning mt-3';
  message.innerHTML = 'Please <a href="login.html">log in</a> to place your order.';
}

fetchProducts()
  .then(data => {
    products = data;
    statusText.hidden = true;
    renderCart();
  })
  .catch(() => {
    statusText.textContent = 'Could not load products. Is the server running?';
  });
