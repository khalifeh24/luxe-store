import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const STATUS_LABELS = { pending: 'معلق', processing: 'قيد المعالجة', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' }
const STATUS_COLORS = { pending: '#EF9F27', processing: '#378ADD', shipped: '#9FE1CB', delivered: '#1D9E75', cancelled: '#E24B4A' }

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', address: { street: '', city: '', country: 'السعودية', zip: '', ...user?.address } })

  useEffect(() => {
    api.get('/orders/my')
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.put('/auth/profile', form)
      updateUser(data)
      toast.success('تم تحديث بياناتك ✓')
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh', padding: '60px', fontFamily: 'Cairo, sans-serif', color: '#F5F0E8' }}>
      <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8 }}>حسابي</h1>
      <p style={{ color: '#888', marginBottom: 40 }}>أهلاً، {user?.name} 👋</p>

      <div style={st.tabs}>
        <button onClick={() => setTab('orders')} style={{ ...st.tab, ...(tab === 'orders' ? st.tabActive : {}) }}>طلباتي</button>
        <button onClick={() => setTab('profile')} style={{ ...st.tab, ...(tab === 'profile' ? st.tabActive : {}) }}>بياناتي</button>
      </div>

      {/* Orders */}
      {tab === 'orders' && (
        loading
          ? <div style={{ color: '#888', textAlign: 'center', padding: 60 }}>جاري التحميل...</div>
          : orders.length === 0
          ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 60, marginBottom: 16 }}>📦</div>
              <p style={{ color: '#888', marginBottom: 24 }}>لا يوجد طلبات بعد</p>
              <Link to="/products" style={st.primaryBtn}>تسوّق الآن</Link>
            </div>
          )
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {orders.map((order) => (
                <div key={order._id} style={st.orderCard}>
                  <div style={st.orderHeader}>
                    <div>
                      <span style={{ color: '#888', fontSize: 13 }}>رقم الطلب: </span>
                      <span style={{ fontFamily: 'monospace', fontSize: 13 }}>#{order._id.slice(-10)}</span>
                    </div>
                    <span style={{ color: STATUS_COLORS[order.status], fontWeight: 600, fontSize: 14 }}>
                      {STATUS_LABELS[order.status]}
                    </span>
                    <span style={{ color: '#888', fontSize: 13 }}>{new Date(order.createdAt).toLocaleDateString('ar-SA')}</span>
                    <span style={{ color: '#E8C96A', fontWeight: 900, fontSize: 16 }}>{order.totalPrice} ر.س</span>
                  </div>
                  <div style={{ borderTop: '1px solid #2A2A2A', paddingTop: 14, marginTop: 14 }}>
                    {order.items.map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: 14, marginBottom: 6 }}>
                        <span>{item.name} × {item.quantity}</span>
                        <span>{(item.price * item.quantity).toFixed(2)} ر.س</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
      )}

      {/* Profile form */}
      {tab === 'profile' && (
        <div style={{ maxWidth: 560 }}>
          <form onSubmit={handleSave}>
            <div style={st.formCard}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>المعلومات الشخصية</h3>
              <div style={st.group}>
                <label style={st.label}>الاسم</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={st.input} required />
              </div>
              <div style={st.group}>
                <label style={st.label}>البريد الإلكتروني</label>
                <input value={user?.email} disabled style={{ ...st.input, opacity: 0.5 }} />
              </div>
            </div>

            <div style={{ ...st.formCard, marginTop: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>عنوان التوصيل</h3>
              {[['street', 'الشارع والمنطقة'], ['city', 'المدينة'], ['country', 'الدولة'], ['zip', 'الرمز البريدي']].map(([key, label]) => (
                <div key={key} style={st.group}>
                  <label style={st.label}>{label}</label>
                  <input
                    value={form.address[key] || ''}
                    onChange={(e) => setForm({ ...form, address: { ...form.address, [key]: e.target.value } })}
                    style={st.input}
                  />
                </div>
              ))}
            </div>

            <button type="submit" disabled={saving} style={{ ...st.primaryBtn, marginTop: 20, display: 'block', width: '100%', padding: 14, border: 'none', cursor: 'pointer', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: 15 }}>
              {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

const st = {
  tabs: { display: 'flex', gap: 0, marginBottom: 32, borderBottom: '1px solid #2A2A2A' },
  tab: { background: 'none', border: 'none', color: '#888', padding: '12px 24px', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: 15, fontWeight: 600, borderBottom: '2px solid transparent' },
  tabActive: { color: '#E8C96A', borderBottom: '2px solid #E8C96A' },
  orderCard: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 10, padding: '20px 24px' },
  orderHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  formCard: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 10, padding: '24px' },
  group: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, color: '#888', marginBottom: 6 },
  input: { width: '100%', padding: '11px 14px', background: '#141414', border: '1px solid #2A2A2A', borderRadius: 4, color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', fontSize: 14 },
  primaryBtn: { background: '#E8C96A', color: '#0A0A0A', textDecoration: 'none', padding: '10px 24px', borderRadius: 4, fontWeight: 700, fontSize: 14, display: 'inline-block' },
}
