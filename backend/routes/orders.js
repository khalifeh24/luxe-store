import express from 'express'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = express.Router()

// POST /api/orders - create order
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body
    if (!items?.length) return res.status(400).json({ message: 'لا يوجد منتجات في الطلب' })

    const itemsPrice = items.reduce((a, i) => a + i.price * i.quantity, 0)
    const shippingPrice = itemsPrice > 200 ? 0 : 25
    const totalPrice = itemsPrice + shippingPrice

    const order = await Order.create({
      user: req.user._id,
      items,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
    })

    // update sold count
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { sold: item.quantity, stock: -item.quantity },
      })
    }

    res.status(201).json(order)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// GET /api/orders/my - my orders
router.get('/my', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json(orders)
})

// GET /api/orders - admin: all orders
router.get('/', protect, adminOnly, async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 })
  res.json(orders)
})

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email')
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود' })
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'غير مصرح' })
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PUT /api/orders/:id/status - admin
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body
    const update = { status }
    if (status === 'delivered') {
      update.isDelivered = true
      update.deliveredAt = Date.now()
    }
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true })
    res.json(order)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// GET /api/orders/admin/stats
router.get('/admin/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments()
    const totalRevenue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ])
    const statusCounts = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ])
    res.json({
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      statusCounts,
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
