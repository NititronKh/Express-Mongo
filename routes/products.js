const express = require('express');
const router = express.Router();
const Product = require('../models/product_model');
const auth = require('../middleware/auth');
const Order = require('../models/order_model');
const mongoose = require('mongoose');


router.use(auth);

// เพิ่ม product
router.post('/', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.json({ success: true, message: 'Product added', data: product });
    res.status(201).json({ success: true, message: 'Product created', data: product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(id, req.body, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product updated', data: product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  } 
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;          

    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    res.json({ success: true, message: 'Product deleted', data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ดูสินค้าทั้งหมด
router.get('/', async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

// ดูสินค้าตาม id
router.get('/:id', async (req, res) => {
  try {     
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.get('/:id/orders', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product id' });
    }

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // ดึง orders โดยไม่ populate ก่อน (ทดสอบว่ามี order หรือไม่)
    const orders = await Order.find({ productId: id });

    res.json({
      success: true,
      product: { id: product._id, name: product.name, price: product.price, stock: product.stock },
      orders
    });
  } catch (err) {
    console.error("GET /products/:id/orders error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:id/orders', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (quantity > product.stock) {
      return res.status(400).json({ message: 'Cannot place order. Not enough stock' });
    }

    const totalPrice = product.price * quantity;
    const order = new Order({ productId: id, userId, quantity, totalPrice });
    await order.save();

    product.stock -= quantity;
    await product.save();

    res.status(201).json({ message: 'Order created successfully', order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
