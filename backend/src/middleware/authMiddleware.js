const jwt = require('jsonwebtoken');
const { get } = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'railease_super_secret_jwt_key_2026_production_style';

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or invalid token.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Check if user exists and is active
    const user = await get('SELECT id, username, email, full_name, role, status FROM users WHERE id = ?', [decoded.id]);
    if (!user) {
      return res.status(401).json({ error: 'User account no longer exists.' });
    }
    if (user.status === 'INACTIVE') {
      return res.status(403).json({ error: 'Your account is deactivated. Please contact support.' });
    }
    req.user = { ...decoded, role: user.role, status: user.status };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Session expired or invalid token. Please login again.' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
  }
  next();
};

module.exports = { authenticate, requireAdmin, JWT_SECRET };
