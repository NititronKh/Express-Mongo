const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/user_model');

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found' });
    if (!user.status) return res.status(403).json({ message: 'คุณยังไม่ได้รับการอนุมัติ' });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secretKey',
      { expiresIn: '5h' }
    );

    // ส่งข้อมูล user พร้อม status และ role จริง ๆ
    res.json({
      message: 'Login successful',
      status: 200,
      token: token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        age: user.age,
        role: user.role,
        status: user.status
      },
      time_for_expiry: "5 hours"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
