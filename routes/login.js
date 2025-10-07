const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/user_model');

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'User not found' });
  if (!user.status) return res.status(403).json({ message: 'คุณยังไม่ได้รับการอนุมัติ' });

  // เปรียบเทียบรหัสผ่าน (กรณีเข้ารหัสไว้ด้วย bcrypt)
  const validPass = await bcrypt.compare(password, user.password);
  if (!validPass) return res.status(400).json({ message: 'Invalid password' });

  // สร้าง token
  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'secretKey',
    { expiresIn: '1h' }
  );

  res.json({
    message: 'Login successful',
    status: 200,
    token: token,
    user: { id: user._id, email: user.email, name: user.name }
  });
});

module.exports = router;
