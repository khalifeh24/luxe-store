import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const shipping = cartTotal > 200 ? 0 : 25

  if (cart.length === 0) return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#F5F0E8', fontFamily: 'Cairo, sans-serif' }}>
      <div style={{ fontSize: 80, marginBottom: 20 }}>🛒</div>
      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>السلة فارغة</h2>
      <p style={{ color: '#888', marginBottom: 32 }}>لم تضف أي منتجات بعد</p>
      <Link to="/products" style={{ background: '#E8C96A', color: '#0A0A0A', padding: '14px 32px', borderRadius: 4, textDecoration: 'none', fontWeight: 700 }}>تسوّق الآن</Link>
    </div>
  )

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh', padding: '60px', fontFamily: 'Cairo, sans-serif', color: '#F5F0E8' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
        <h1 style={{ fontSize: 36, fontWeight: 900 }}>سلة التسوق</h1>
        <button onClick={clearCart} style={{ background: 'none', border: '1px solid #2A2A2A', color: '#888', padding: '8px 16px', borderRadius: 4, cursor: 'pointer', fontFamily: 'Cairo, sans-serif' }}>
          إفراغ السلة
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 40 }}>
        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {cart.map((item) => (
            <div key={item.product} style={st.item}>
              <div style={st.itemImg}>
                {item.image
                  ? <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 40 }}>🛍️</span>
                }
              </div>
              <div style={{ flex: 1 }}>
                <Link to={`/products/${item.product}`} style={{ textDecoration: 'none', color: '#F5F0E8' }}>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>{item.name}</div>
                </Link>
                <div style={{ color: '#E8C96A', fontWeight: 900, fontSize: 18 }}>{item.price} ر.س</div>
              </div>
              <div style={st.qtyControl}>
                <button onClick={() => updateQuantity(item.product, item.quantity - 1)} style={st.qtyBtn}>-</button>
                <span style={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product, item.quantity + 1)} style={st.qtyBtn}>+</button>
              </div>
              <div style={{ minWidth: 90, textAlign: 'left', fontWeight: 900, fontSize: 16 }}>
                {(item.price * item.quantity).toFixed(2)} ر.س
              </div>
              <button onClick={() => removeFromCart(item.product)} style={st.removeBtn}>✕</button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={st.summary}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>ملخص الطلب</h2>
          <div style={st.summaryRow}>
            <span style={{ color: '#888' }}>المجموع الفرعي</span>
            <span>{cartTotal.toFixed(2)} ر.س</span>
          </div>
          <div style={st.summaryRow}>
            <span style={{ color: '#888' }}>الشحن</span>
            <span style={{ color: shipping === 0 ? '#1D9E75' : '#F5F0E8' }}>
              {shipping === 0 ? 'مجاني ✓' : `${shipping} ر.س`}
            </span>
          </div>
          {shipping > 0 && (
            <div style={{ fontSize: 12, color: '#888', marginBottom: 16 }}>
              أضف {(200 - cartTotal).toFixed(0)} ر.س للحصول على شحن مجاني
            </div>
          )}
          <div style={{ borderTop: '1px solid #2A2A2A', paddingTop: 16, marginTop: 8 }}>
            <div style={st.summaryRow}>
              <span style={{ fontWeight: 700, fontSize: 18 }}>الإجمالي</span>
              <span style={{ fontWeight: 900, fontSize: 22, color: '#E8C96A' }}>{(cartTotal + shipping).toFixed(2)} ر.س</span>
            </div>
          </div>
          <button
            onClick={() => user ? navigate('/checkout') : navigate('/login')}
            style={st.checkoutBtn}
          >
            {user ? 'إتمام الطلب' : 'سجّل دخول لإتمام الطلب'}
          </button>
          <Link to="/products" style={{ display: 'block', textAlign: 'center', color: '#888', fontSize: 13, marginTop: 16, textDecoration: 'none' }}>
            ← متابعة التسوق
          </Link>
        </div>
      </div>
    </div>
  )
}

const st = {
  item: { display: 'flex', alignItems: 'center', gap: 20, background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 8, padding: '16px 20px' },
  itemImg: { width: 80, height: 80, background: '#141414', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' },
  qtyControl: { display: 'flex', alignItems: 'center', gap: 10, background: '#141414', border: '1px solid #2A2A2A', borderRadius: 4, padding: '6px 12px' },
  qtyBtn: { background: 'none', border: 'none', color: '#E8C96A', fontSize: 18, cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700 },
  removeBtn: { background: 'none', border: 'none', color: '#888', fontSize: 16, cursor: 'pointer', padding: '4px 8px' },
  summary: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 10, padding: '28px 24px', alignSelf: 'start', position: 'sticky', top: 100 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: 15 },
  checkoutBtn: { width: '100%', background: '#E8C96A', color: '#0A0A0A', border: 'none', padding: '16px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 20 },
}
