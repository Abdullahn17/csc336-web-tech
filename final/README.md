# Lab Final - ShopEasy on Express and MongoDB

**Name:** Muhammad Abdullah  **Roll number:** FA24-BCS-159
**N = 59, P = 12, Q = 7, T = Rs. 5900**

## Run
1. Start MongoDB.
2. Copy `.env.example` to `.env` and set `MONGO_URI` and `SESSION_SECRET` (`PORT` is optional).
3. `npm install`, `npm run seed`, `npm start`, then open http://localhost:3000

## Routes
- `GET /` - home page with all products
- `GET /products/:id` - one product
- `GET /cart` - cart page with totals
- `POST /cart/add/:id` - add a product
- `POST /cart/update/:id` - change quantity (0 or less removes)
- `POST /cart/remove/:id` - remove a product
- `POST /cart/clear` - empty the cart

## Files changed from the Assignment 2 baseline
- Removed: `index.html`, `product.html`, `assignment-2-completion.pdf`
- Moved: `styles.css` to `public/css/styles.css` (added image and cart thumbnail styles)
- Added: `app.js`, `config.js`, `seed.js`, `package.json`, `package-lock.json`, `.env.example`, `.gitignore`
- Added: `models/Product.js`, `routes/shop.js`, `routes/cart.js`, `middleware/locals.js`, `middleware/requestLogger.js`
- Added: `views/index.ejs`, `views/product.ejs`, `views/cart.ejs`, `views/404.ejs`, `views/500.ejs`, `views/partials/header.ejs`, `views/partials/footer.ejs`
- Added: `public/vendor/` (Bootstrap), `public/images/` (product photos)
- Updated: `README.md`

## AI tools used
Claude
