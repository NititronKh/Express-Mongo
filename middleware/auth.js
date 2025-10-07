const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  const authHeader = req.headers.authorization;

  // ไม่มี token
  if (!authHeader) return res.status(401).json({ message: 'Access denied. No token provided.' });

  const token = authHeader.split(' ')[1]; // รูปแบบ Bearer <token>

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretKey');
    req.user = decoded; // เก็บข้อมูล user ใน req.user
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid token' });
  }
};
