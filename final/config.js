// Personal numbers from roll number FA24-BCS-159
const N = 59;
module.exports = {
  N,
  P: (N % 5) + 8,   // 12 products
  Q: (N % 5) + 3,   // max 7 of one product in the cart
  T: N * 100,       // free shipping from Rs. 5900
  SHIPPING: 200
};
