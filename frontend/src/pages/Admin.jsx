import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Admin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('products')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', oldPrice: '', category: 'أزياء', stock: '', brand: '', images: '', featured: false, badge: '' })

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return }
    loadData()
  }, [user])

  const loadData = async () => {
    setLoading(true)
    try {
      const [pRes, oRes, sRes] = await Promise.all([
        api.get('/products?limit=100'),
        api.get('/orders'),
        api.get('/orders/admin/stats'),
      ])
      setProducts(pRes.data.products)
      setOrders(oRes.data)
      setStats(sRes.data)
    } finally {
      setLoading(false)
    }
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: Number(form.oldPrice) || 0,
      stock: Number(form.stock),
      images: form.images ? form.images.split(',').map((s) => s.trim()) : [],
    }
    try {
      if (editProduct) {
        await api.put(`/products/${editProduct._id}`, payload)
        toast.success('تم تحديث المنتج')
      } else {
        await api.post('/products', payload)
        toast.success('تم إضافة المنتج')
      }
      setShowForm(false); setEditProduct(null)
      setForm({ name: '', description: '', price: '', oldPrice: '', category: 'أزياء', stock: '', brand: '', images: '', featured: false, badge: '' })
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ')
    }
  }

  const handleEdit = (p) => {
    setEditProduct(p)
    setForm({ name: p.name, description: p.description, price: p.price, oldPrice: p.oldPrice || '', category: p.category, stock: p.stock, brand: p.brand || '', images: p.images?.join(', ') || '', featured: p.featured, badge: p.badge || '' })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return
    try {
      await api.delete(`/products/${id}`)
      toast.success('تم الحذف')
      loadData()
    } catch (err) {
      toast.error('حدث خطأ')
    }
  }

  const handleOrderStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status })
      toast.success('تم تحديث الحالة')
      loadData()
    } catch { toast.error('حدث خطأ') }
  }

  const STATUS_LABELS = { pending: 'معلق', processing: 'قيد المعالجة', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' }
  const STATUS_COLORS = { pending: '#EF9F27', processing: '#378ADD', shipped: '#9FE1CB', delivered: '#1D9E75', cancelled: '#E24B4A' }

  if (loading) return <div style={{ background: '#0A0A0A', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontFamily: 'Cairo, sans-serif' }}>جاري التحميل...</div>

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh', fontFamily: 'Cairo, sans-serif', color: '#F5F0E8', padding: '40px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900 }}>لوحة التحكم</h1>
        <Link to="/" style={{ color: '#888', textDecoration: 'none', fontSize: 14 }}>← العودة للمتجر</Link>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 40 }}>
          {[
            ['📦', 'إجمالي الطلبات', stats.totalOrders],
            ['💰', 'إجمالي الإيرادات', `${stats.totalRevenue?.toFixed(0)} ر.س`],
            ['🛍️', 'عدد المنتجات', products.length],
            ['⏳', 'طلبات معلقة', stats.statusCounts?.find(s => s._id === 'pending')?.count || 0],
          ].map(([icon, label, val]) => (
            <div key={label} style={st.statCard}>
              <span style={{ fontSize: 28, marginBottom: 10, display: 'block' }}>{icon}</span>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#E8C96A', marginBottom: 4 }}>{val}</div>
              <div style={{ fontSize: 13, color: '#888' }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={st.tabs}>
        <button onClick={() => setTab('products')} style={{ ...st.tab, ...(tab === 'products' ? st.tabActive : {}) }}>المنتجات</button>
        <button onClick={() => setTab('orders')} style={{ ...st.tab, ...(tab === 'orders' ? st.tabActive : {}) }}>الطلبات</button>
      </div>

      {/* Products tab */}
      {tab === 'products' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
            <button onClick={() => { setShowForm(true); setEditProduct(null) }} style={st.addBtn}>+ إضافة منتج</button>
          </div>

          {showForm && (
            <div style={st.formCard}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>{editProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h3>
              <form onSubmit={handleFormSubmit}>
                <div style={st.formGrid}>
                  {[['name', 'اسم المنتج', 'text'], ['price', 'السعر', 'number'], ['oldPrice', 'السعر القديم (اختياري)', 'number'], ['stock', 'الكمية', 'number'], ['brand', 'الماركة', 'text'], ['badge', 'شارة (مثل: جديد)', 'text']].map(([key, label, type]) => (
                    <div key={key}>
                      <label style={st.label}>{label}</label>
                      <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        required={['name', 'price', 'stock'].includes(key)} style={st.input} />
                    </div>
                  ))}
                  <div>
                    <label style={st.label}>الفئة</label>
                    <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={st.input}>
                      {['أزياء', 'إلكترونيات', 'المنزل', 'جمال وعناية', 'أخرى'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={st.label}>
                      <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} style={{ marginLeft: 8 }} />
                      منتج مميز
                    </label>
                  </div>
                </div>
                <div style={{ marginTop: 16 }}>
                  <label style={st.label}>الوصف</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required rows={3} style={{ ...st.input, resize: 'vertical', width: '100%' }} />
                </div>
                <div style={{ marginTop: 16 }}>
                  <label style={st.label}>روابط الصور (مفصولة بفاصلة)</label>
                  <input value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} style={{ ...st.input, width: '100%' }} placeholder="https://..., https://..." />
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                  <button type="submit" style={st.addBtn}>{editProduct ? 'حفظ التغييرات' : 'إضافة المنتج'}</button>
                  <button type="button" onClick={() => { setShowForm(false); setEditProduct(null) }} style={st.cancelBtn}>إلغاء</button>
                </div>
              </form>
            </div>
          )}

          <div style={st.table}>
            <div style={st.tableHeader}>
              <span>المنتج</span><span>الفئة</span><span>السعر</span><span>الكمية</span><span>المبيع</span><span>الإجراءات</span>
            </div>
            {products.map((p) => (
              <div key={p._id} style={st.tableRow}>
                <span style={{ fontWeight: 600 }}>{p.name}</span>
                <span style={{ color: '#888', fontSize: 13 }}>{p.category}</span>
                <span style={{ color: '#E8C96A', fontWeight: 700 }}>{p.price} ر.س</span>
                <span style={{ color: p.stock < 5 ? '#E24B4A' : '#F5F0E8' }}>{p.stock}</span>
                <span>{p.sold}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleEdit(p)} style={st.editBtn}>تعديل</button>
                  <button onClick={() => handleDelete(p._id)} style={st.deleteBtn}>حذف</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders tab */}
      {tab === 'orders' && (
        <div style={st.table}>
          <div style={{ ...st.tableHeader, gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr' }}>
            <span>رقم الطلب</span><span>العميل</span><span>الإجمالي</span><span>الحالة</span><span>التاريخ</span><span>تحديث الحالة</span>
          </div>
          {orders.map((o) => (
            <div key={o._id} style={{ ...st.tableRow, gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr' }}>
              <span style={{ fontSize: 12, color: '#888' }}>#{o._id.slice(-8)}</span>
              <span>{o.user?.name}</span>
              <span style={{ color: '#E8C96A', fontWeight: 700 }}>{o.totalPrice} ر.س</span>
              <span style={{ color: STATUS_COLORS[o.status], fontWeight: 600, fontSize: 13 }}>{STATUS_LABELS[o.status]}</span>
              <span style={{ color: '#888', fontSize: 12 }}>{new Date(o.createdAt).toLocaleDateString('ar-SA')}</span>
              <select value={o.status} onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                style={{ ...st.input, padding: '6px 10px', fontSize: 12, width: 'auto' }}>
                {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const st = {
  statCard: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 8, padding: '24px 20px', textAlign: 'center' },
  tabs: { display: 'flex', gap: 0, marginBottom: 24, borderBottom: '1px solid #2A2A2A' },
  tab: { background: 'none', border: 'none', color: '#888', padding: '12px 24px', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: 15, fontWeight: 600, borderBottom: '2px solid transparent' },
  tabActive: { color: '#E8C96A', borderBottom: '2px solid #E8C96A' },
  addBtn: { background: '#E8C96A', color: '#0A0A0A', border: 'none', padding: '10px 24px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: 14, cursor: 'pointer' },
  cancelBtn: { background: 'none', border: '1px solid #2A2A2A', color: '#888', padding: '10px 24px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontSize: 14, cursor: 'pointer' },
  formCard: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 10, padding: '28px 24px', marginBottom: 24 },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 },
  label: { display: 'block', fontSize: 12, color: '#888', marginBottom: 6 },
  input: { padding: '10px 12px', background: '#141414', border: '1px solid #2A2A2A', borderRadius: 4, color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', fontSize: 14, width: '100%' },
  table: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 10, overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', padding: '14px 20px', background: '#141414', borderBottom: '1px solid #2A2A2A', fontSize: 13, color: '#888', fontWeight: 600 },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', padding: '14px 20px', borderBottom: '1px solid #1C1C1C', alignItems: 'center', fontSize: 14 },
  editBtn: { background: 'none', border: '1px solid #2A2A2A', color: '#E8C96A', padding: '5px 12px', borderRadius: 3, cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: 12 },
  deleteBtn: { background: 'none', border: '1px solid #2A2A2A', color: '#E24B4A', padding: '5px 12px', borderRadius: 3, cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: 12 },
}
