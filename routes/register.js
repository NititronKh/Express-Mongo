const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/user_model');

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, age } = req.body;

    // เช็คซ้ำ
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already exists' });

    // เข้ารหัส password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // สร้าง user ใหม่
    const user = new User({
      email,
      password: hashedPassword,
      name,
      age,
      role: false,   // default
      status: false  // default
    });

    await user.save();

    res.status(201).json({ success: true, message: 'User registered successfully', data: { email, name, role: user.role, status: user.status } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
