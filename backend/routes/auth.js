import express from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE })

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password)
      return res.status(400).json({ message: 'جميع الحقول مطلوبة' })

    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: 'البريد مستخدم مسبقاً' })

    const user = await User.create({ name, email, password })
    res.status(201).json({ user, token: generateToken(user._id) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'بيانات غير صحيحة' })

    res.json({ user, token: generateToken(user._id) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json(req.user)
})

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, address } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, address },
      { new: true, runValidators: true }
    )
    res.json(user)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/auth/wishlist/:productId
router.put('/wishlist/:productId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    const pid = req.params.productId
    const idx = user.wishlist.indexOf(pid)
    if (idx === -1) user.wishlist.push(pid)
    else user.wishlist.splice(idx, 1)
    await user.save()
    res.json({ wishlist: user.wishlist })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

export default router
