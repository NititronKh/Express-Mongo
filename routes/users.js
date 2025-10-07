const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/user_model');
const auth = require('../middleware/auth');
const userSchema = require('../models/user_model');

router.get('/', auth, async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});


// ต้องล็อกอินเป็น admin
router.post('/', async (req, res) => {
  try {
    const { email, password, name, age } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      email,
      password: hashedPassword,
      name,
      age,
      role: true,   // admin
      status: true  // อนุมัติทันที
    });
    await user.save();
    res.status(201).json({
      success: true,
      message: 'Admin user created',
      data: { email, name, role: user.role, status: user.status }
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});



//ใช้ update status [PUT] /api/v1/users/:id/approve
router.put('/:id/approve', async function(req, res, next) {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const user = await userSchema.findByIdAndUpdate(
            id,
            { status },
            { new: true } // คืนค่า document ที่อัปเดตแล้ว
        );

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        console.log("updated");

        res.status(200).json({
            success: true,
            message: 'User status updated successfully',
            data: user
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


router.delete('/:id', async function(req, res, next) {
    let {id} = req.params;

    let users = await userSchema.findByIdAndDelete(id);
    console.log("deleted");

    res.send("deleted");
});

module.exports = router;
