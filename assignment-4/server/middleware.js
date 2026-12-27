const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Without JWT_SECRET a new secret is made on each start, so users log in again after a restart
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

// Custom middleware 1: log every request with its status and time
function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}

// Custom middleware 2: allow only requests with a valid token
function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in first.' });
  }
}

module.exports = { SECRET, logger, requireAuth };
