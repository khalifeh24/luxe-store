# 🛍️ LUXE Store — Full Stack E-Commerce

**Stack:** React + Vite | Node.js + Express | MongoDB

---

## 📁 هيكل المشروع

```
store/
├── backend/
│   ├── config/db.js           ← اتصال MongoDB
│   ├── middleware/auth.js     ← JWT middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── orders.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/Navbar.jsx
    │   │   └── ui/ProductCard.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── CartContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Products.jsx
    │   │   ├── ProductDetail.jsx
    │   │   ├── Cart.jsx
    │   │   ├── Checkout.jsx
    │   │   ├── Login.jsx        ← Login + Register
    │   │   ├── Profile.jsx
    │   │   └── Admin.jsx
    │   ├── utils/api.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🚀 تشغيل المشروع

### 1. Backend

```bash
cd backend
cp .env.example .env
# عدّل MONGO_URI و JWT_SECRET في ملف .env
npm install
npm run dev
# يعمل على http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# يعمل على http://localhost:5173
```

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | تسجيل مستخدم جديد |
| POST | /api/auth/login | تسجيل الدخول |
| GET | /api/auth/me | بيانات المستخدم الحالي |
| PUT | /api/auth/profile | تعديل الملف الشخصي |
| PUT | /api/auth/wishlist/:id | إضافة/إزالة من المفضلة |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | جميع المنتجات (فلترة + بحث) |
| GET | /api/products/featured | المنتجات المميزة |
| GET | /api/products/:id | منتج واحد |
| POST | /api/products | إضافة منتج (admin) |
| PUT | /api/products/:id | تعديل منتج (admin) |
| DELETE | /api/products/:id | حذف منتج (admin) |
| POST | /api/products/:id/reviews | إضافة تقييم |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/orders | إنشاء طلب جديد |
| GET | /api/orders/my | طلباتي |
| GET | /api/orders | جميع الطلبات (admin) |
| GET | /api/orders/:id | تفاصيل طلب |
| PUT | /api/orders/:id/status | تحديث حالة الطلب (admin) |
| GET | /api/orders/admin/stats | إحصائيات (admin) |

---

## 🎛️ Query Parameters للمنتجات

```
GET /api/products?keyword=حذاء&category=أزياء&minPrice=50&maxPrice=500&sort=price_asc&page=1&limit=12
```

**sort options:** `latest` | `price_asc` | `price_desc` | `rating` | `bestseller`

---

## 👤 إنشاء حساب Admin

بعد تشغيل الـ backend، استخدم MongoDB Compass أو mongosh لتغيير role:

```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

---

## ⚙️ Environment Variables

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/luxe-store
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=30d
NODE_ENV=development
```

---

## ✨ Features

- ✅ JWT Authentication (تسجيل دخول/خروج)
- ✅ Product CRUD + Search + Filter + Pagination
- ✅ Shopping Cart (localStorage)
- ✅ Checkout + Order Creation
- ✅ Admin Dashboard (Products + Orders management)
- ✅ Product Reviews & Ratings
- ✅ User Profile + Address
- ✅ Protected Routes
- ✅ Countdown Timer (Promo)
- ✅ Responsive Navigation
