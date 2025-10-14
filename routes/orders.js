const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Order = require('../models/order_model');
const Product = require('../models/product_model'); // สมมติมี schema Product

// ดึง order ทั้งหมด
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id });
    res.json(orders);
    
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { orderId, productId, quantity, status } = req.body;

    // ตรวจสอบข้อมูล
    if (!productId || !quantity) {
      return res.status(400).json({ message: 'Product ID and quantity are required' });
    }

    // ตรวจสอบว่า product มีอยู่ไหม
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let order;
    if (orderId) {
      // กรณีมี orderId — update order เดิม
      order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      // คำนวณ stock ใหม่
      const stockAfterUpdate = product.stock + order.quantity - quantity;
      if (stockAfterUpdate < 0) {
        return res.status(400).json({ message: 'Cannot update order. Not enough stock' });
      }

      product.stock = stockAfterUpdate;
      await product.save();

      order.quantity = quantity;
      order.totalPrice = product.price * quantity;
      order.status = status || order.status;
      await order.save();

      return res.json({ message: 'Order updated successfully', order });
    } else {
      // ถ้ายังไม่มี orderId — สร้างใหม่
      if (product.stock < quantity) {
        return res.status(400).json({ message: 'Not enough stock to create order' });
      }

      product.stock -= quantity;
      await product.save();

      order = new Order({
        userId: req.user.id,
        productId,
        quantity,
        totalPrice: product.price * quantity,
        status: status || 'pending',
      });

      await order.save();
      return res.status(201).json({ message: 'Order created successfully', order });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// อัปเดต order
router.put('/:id', auth, async (req, res) => {
  try {
    const { quantity, status } = req.body;
    const { id } = req.params;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const product = await Product.findById(order.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // คำนวณ stock ใหม่
    const stockAfterUpdate = product.stock + order.quantity - quantity;
    if (stockAfterUpdate < 0) {
      return res.status(400).json({ message: 'Cannot update order. Not enough stock' });
    }

    // อัปเดต stock
    product.stock = stockAfterUpdate;
    await product.save();

    // อัปเดต order
    order.quantity = quantity;
    order.totalPrice = product.price * quantity;
    order.status = status; // ถ้ามี
    await order.save();

    res.json({ message: 'Order updated successfully', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// DELETE /api/v1/orders/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const product = await Product.findById(order.productId);
    if (product) {
      // คืน stock เดิม
      product.stock += order.quantity;
      await product.save();
    }

    // ลบ order — ใช้วิธีที่ปลอดภัยกับ Mongoose เวอร์ชันใหม่
    // ถ้า order เป็น Document:
    if (typeof order.deleteOne === 'function') {
      await order.deleteOne();
    } else {
      // fallback: ใช้ model-level method (ปลอดภัยแม้ order เป็น plain object)
      await Order.findByIdAndDelete(id);
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
