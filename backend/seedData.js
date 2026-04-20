import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Product from './models/Product.js'

dotenv.config()

const sampleProducts = [
  {
    name: 'حذاء رياضي فاخر',
    description: 'حذاء رياضي عالي الجودة من الماركات العالمية',
    price: 399,
    oldPrice: 499,
    images: ['https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=luxury%20athletic%20shoes%20sneakers&image_size=square'],
    category: 'أزياء',
    brand: 'Nike',
    stock: 50,
    sold: 120,
    reviews: [],
    rating: 4.8,
    numReviews: 35,
    featured: true,
    badge: 'مميز'
  },
  {
    name: 'هاتف ذكي فاخر',
    description: 'هاتف ذكي عالي الجودة بمعالج قوي وكاميرا ممتازة',
    price: 2499,
    oldPrice: 2999,
    images: ['https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=premium%20smartphone%20modern&image_size=square'],
    category: 'إلكترونيات',
    brand: 'Apple',
    stock: 25,
    sold: 85,
    reviews: [],
    rating: 4.9,
    numReviews: 42,
    featured: true,
    badge: 'جديد'
  },
  {
    name: 'أثاث منزلي أنيق',
    description: 'أثاث منزلي مصنوع من خشب عالي الجودة',
    price: 1299,
    oldPrice: 1599,
    images: ['https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=elegant%20home%20furniture%20sofa&image_size=square'],
    category: 'المنزل',
    brand: 'IKEA',
    stock: 15,
    sold: 45,
    reviews: [],
    rating: 4.6,
    numReviews: 28,
    featured: true,
    badge: 'مميز'
  },
  {
    name: 'مجموعة تجميل شاملة',
    description: 'مجموعة تجميل من الماركات العالمية',
    price: 299,
    oldPrice: 399,
    images: ['https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=premium%20beauty%20makeup%20set&image_size=square'],
    category: 'جمال وعناية',
    brand: 'Lancôme',
    stock: 60,
    sold: 150,
    reviews: [],
    rating: 4.7,
    numReviews: 65,
    featured: true,
    badge: 'عرض'
  }
]

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ MongoDB Connected')

    await Product.deleteMany({})
    console.log('🗑️ Old products removed')

    const createdProducts = await Product.insertMany(sampleProducts)
    console.log(`✅ ${createdProducts.length} products added`)

    process.exit(0)
  } catch (err) {
    console.error(`❌ Error: ${err.message}`)
    process.exit(1)
  }
}

seedDB()
