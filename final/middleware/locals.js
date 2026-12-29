// Makes the cart count and flash messages available to every view
module.exports = (req, res, next) => {
  res.locals.cartCount = (req.session.cart || []).reduce((sum, item) => sum + item.qty, 0);
  res.locals.flash = { success: req.flash('success'), error: req.flash('error') };
  next();
};
