// Renders the home grid and the product detail page from products.json
const grid = document.getElementById('product-grid');
const detail = document.getElementById('product-detail');
const statusText = document.getElementById('status');

function renderGrid(products) {
  grid.innerHTML = products.map(({ id, name, price, image }) => `
    <div class="col">
      <article class="card h-100">
        <img src="${image}" alt="${name}" class="product-img">
        <div class="card-body">
          <h2 class="card-title h5"><a href="product.html?id=${id}">${name}</a></h2>
          <p class="price">${formatPrice(price)}</p>
          <button type="button" class="btn btn-accent" data-id="${id}">Add to Cart</button>
        </div>
      </article>
    </div>`).join('');
}

function renderDetail(product) {
  document.title = `${product.name} - ShopEasy`;
  detail.innerHTML = `
    <div class="col-md-6"><img src="${product.image}" alt="${product.name}" class="product-img detail-img"></div>
    <div class="col-md-6">
      <h1>${product.name}</h1>
      <p class="price fs-3">${formatPrice(product.price)}</p>
      <p>${product.description}</p>
      <label for="qty" class="form-label">Quantity</label>
      <input type="number" id="qty" class="form-control qty-input mb-3" value="1" min="1" max="${MAX_QTY}">
      <button type="button" class="btn btn-accent btn-lg" data-id="${product.id}">Add to Cart</button>
    </div>`;
}

// One listener handles every Add to Cart button (event delegation)
document.querySelector('main').addEventListener('click', event => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  const input = document.getElementById('qty');
  const qty = input ? Math.max(1, Math.floor(Number(input.value)) || 1) : 1;
  addToCart(Number(button.dataset.id), qty);
  button.textContent = 'Added';
  setTimeout(() => { button.textContent = 'Add to Cart'; }, 800);
});

async function fetchProduct() {
  const id = new URLSearchParams(location.search).get('id') || 1;
  const response = await fetch(`/api/products/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

(grid ? fetchProducts().then(renderGrid) : fetchProduct().then(renderDetail))
  .then(() => { statusText.hidden = true; })
  .catch(() => { statusText.textContent = 'Could not load products. Is the server running?'; });
