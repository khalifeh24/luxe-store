import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'

const PAYMENT_METHODS = [
  { value: 'cash', label: '💵 الدفع عند الاستلام' },
  { value: 'card', label: '💳 بطاقة ائتمانية' },
  { value: 'stcpay', label: '📱 STC Pay' },
]

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    country: user?.address?.country || 'السعودية',
    zip: user?.address?.zip || '',
  })

  const shipping = cartTotal > 200 ? 0 : 25
  const total = cartTotal + shipping

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!cart.length) return

    setLoading(true)
    try {
      const { data } = await api.post('/orders', {
        items: cart,
        shippingAddress: address,
        paymentMethod,
      })
      clearCart()
      toast.success('تم تأكيد طلبك بنجاح! 🎉')
      navigate(`/orders/${data._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ في إتمام الطلب')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh', padding: '60px', fontFamily: 'Cairo, sans-serif', color: '#F5F0E8' }}>
      <h1 style={{ fontSize: 36, fontWeight: 900, marginBottom: 40 }}>إتمام الطلب</h1>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 40 }}>
          {/* Left: Address + Payment */}
          <div>
            <div style={st.card}>
              <h2 style={st.cardTitle}>عنوان التوصيل</h2>
              <div style={st.formGrid}>
                <div style={st.formGroup}>
                  <label style={st.label}>الشارع والمنطقة</label>
                  <input value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })}
                    required style={st.input} placeholder="مثال: شارع الملك فهد، حي العليا" />
                </div>
                <div style={st.formGroup}>
                  <label style={st.label}>المدينة</label>
                  <input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    required style={st.input} placeholder="الرياض" />
                </div>
                <div style={st.formGroup}>
                  <label style={st.label}>الدولة</label>
                  <input value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })}
                    required style={st.input} />
                </div>
                <div style={st.formGroup}>
                  <label style={st.label}>الرمز البريدي</label>
                  <input value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                    required style={st.input} placeholder="12345" />
                </div>
              </div>
            </div>

            <div style={{ ...st.card, marginTop: 24 }}>
              <h2 style={st.cardTitle}>طريقة الدفع</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {PAYMENT_METHODS.map((m) => (
                  <label key={m.value} style={{ ...st.payOption, ...(paymentMethod === m.value ? st.payActive : {}) }}>
                    <input type="radio" name="payment" value={m.value}
                      checked={paymentMethod === m.value}
                      onChange={() => setPaymentMethod(m.value)}
                      style={{ accentColor: '#E8C96A' }} />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Order summary */}
          <div style={st.summary}>
            <h2 style={st.cardTitle}>ملخص الطلب</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              {cart.map((item) => (
                <div key={item.product} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#aaa' }}>{item.name} × {item.quantity}</span>
                  <span>{(item.price * item.quantity).toFixed(2)} ر.س</span>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid #2A2A2A', paddingTop: 16 }}>
              <div style={st.row}><span style={{ color: '#888' }}>المجموع الفرعي</span><span>{cartTotal.toFixed(2)} ر.س</span></div>
              <div style={st.row}>
                <span style={{ color: '#888' }}>الشحن</span>
                <span style={{ color: shipping === 0 ? '#1D9E75' : '#F5F0E8' }}>{shipping === 0 ? 'مجاني' : `${shipping} ر.س`}</span>
              </div>
              <div style={{ ...st.row, marginTop: 12, paddingTop: 12, borderTop: '1px solid #2A2A2A' }}>
                <span style={{ fontWeight: 700, fontSize: 18 }}>الإجمالي</span>
                <span style={{ fontWeight: 900, fontSize: 24, color: '#E8C96A' }}>{total.toFixed(2)} ر.س</span>
              </div>
            </div>
            <button type="submit" disabled={loading} style={st.submitBtn}>
              {loading ? 'جاري المعالجة...' : '✓ تأكيد الطلب'}
            </button>
            <p style={{ color: '#888', fontSize: 12, textAlign: 'center', marginTop: 12 }}>
              🔒 معاملاتك محمية وآمنة
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}

const st = {
  card: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 10, padding: '28px 24px' },
  cardTitle: { fontSize: 18, fontWeight: 700, marginBottom: 24 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  formGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, color: '#888' },
  input: { padding: '11px 14px', background: '#0A0A0A', border: '1px solid #2A2A2A', borderRadius: 4, color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', fontSize: 14 },
  payOption: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', background: '#141414', border: '1px solid #2A2A2A', borderRadius: 6, cursor: 'pointer', fontSize: 15 },
  payActive: { border: '1px solid rgba(232,201,106,0.5)', background: 'rgba(232,201,106,0.05)' },
  summary: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 10, padding: '28px 24px', alignSelf: 'start', position: 'sticky', top: 100 },
  row: { display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 },
  submitBtn: { width: '100%', background: '#E8C96A', color: '#0A0A0A', border: 'none', padding: '16px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: 16, cursor: 'pointer', marginTop: 24 },
}
