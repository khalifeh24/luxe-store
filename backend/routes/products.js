import express from 'express'
import Product from '../models/Product.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = express.Router()

// GET /api/products  - list with filter/search/pagination
router.get('/', async (req, res) => {
  try {
    const { keyword, category, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query
    const query = {}

    if (keyword) query.$text = { $search: keyword }
    if (category) query.category = category
    if (minPrice || maxPrice) query.price = {}
    if (minPrice) query.price.$gte = Number(minPrice)
    if (maxPrice) query.price.$lte = Number(maxPrice)

    const sortMap = {
      latest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { rating: -1 },
      bestseller: { sold: -1 },
    }
    const sortBy = sortMap[sort] || { createdAt: -1 }

    const total = await Product.countDocuments(query)
    const products = await Product.find(query)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(Number(limit))

    res.json({ products, total, pages: Math.ceil(total / limit), page: Number(page) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/products/featured
router.get('/featured', async (req, res) => {
  const products = await Product.find({ featured: true }).limit(8)
  res.json(products)
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'المنتج غير موجود' })
    res.json(product)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/products  - admin only
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.create(req.body)
    res.status(201).json(product)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/products/:id - admin only
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!product) return res.status(404).json({ message: 'المنتج غير موجود' })
    res.json(product)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/products/:id - admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) return res.status(404).json({ message: 'المنتج غير موجود' })
    res.json({ message: 'تم حذف المنتج' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/products/:id/reviews
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'المنتج غير موجود' })

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    )
    if (alreadyReviewed) return res.status(400).json({ message: 'قيّمت هذا المنتج مسبقاً' })

    product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment })
    product.numReviews = product.reviews.length
    product.rating = product.reviews.reduce((a, r) => a + r.rating, 0) / product.reviews.length
    await product.save()
    res.status(201).json({ message: 'تم إضافة التقييم' })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

export default router
