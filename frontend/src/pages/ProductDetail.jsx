import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [imgIdx, setImgIdx] = useState(0)
  const [review, setReview] = useState({ rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    addToCart(product, qty)
    toast.success('تمت الإضافة للسلة ✓')
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) return toast.error('يرجى تسجيل الدخول أولاً')
    setSubmitting(true)
    try {
      await api.post(`/products/${id}/reviews`, review)
      toast.success('تم إضافة تقييمك ✓')
      const { data } = await api.get(`/products/${id}`)
      setProduct(data)
      setReview({ rating: 5, comment: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 100, color: '#888', background: '#0A0A0A', minHeight: '100vh', fontFamily: 'Cairo, sans-serif' }}>جاري التحميل...</div>
  if (!product) return null

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0

  return (
    <div style={{ background: '#0A0A0A', color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', minHeight: '100vh', padding: '60px' }}>
      <div style={st.grid}>
        {/* Images */}
        <div>
          <div style={st.mainImg}>
            {product.images?.[imgIdx]
              ? <img src={product.images[imgIdx]} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontSize: 120 }}>🛍️</span>
            }
            {discount > 0 && <span style={st.badge}>-{discount}%</span>}
          </div>
          {product.images?.length > 1 && (
            <div style={st.thumbs}>
              {product.images.map((img, i) => (
                <div key={i} onClick={() => setImgIdx(i)}
                  style={{ ...st.thumb, ...(imgIdx === i ? st.thumbActive : {}) }}>
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div style={{ color: '#888', fontSize: 13, marginBottom: 8 }}>{product.category}</div>
          <h1 style={{ fontSize: 36, fontWeight: 900, marginBottom: 16 }}>{product.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <span style={{ color: '#E8C96A', fontSize: 18 }}>{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
            <span style={{ color: '#888', fontSize: 13 }}>({product.numReviews} تقييم)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 24 }}>
            <span style={{ fontSize: 36, fontWeight: 900, color: '#E8C96A' }}>{product.price} ر.س</span>
            {product.oldPrice > 0 && <span style={{ fontSize: 18, color: '#888', textDecoration: 'line-through' }}>{product.oldPrice} ر.س</span>}
          </div>

          <p style={{ color: '#aaa', lineHeight: 1.8, marginBottom: 32, fontSize: 15 }}>{product.description}</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <span style={{ color: product.stock > 0 ? '#1D9E75' : '#E24B4A', fontWeight: 600, fontSize: 14 }}>
              {product.stock > 0 ? `✓ متوفر (${product.stock})` : '✗ غير متوفر'}
            </span>
          </div>

          {product.stock > 0 && (
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 32 }}>
              <div style={st.qtyControl}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={st.qtyBtn}>-</button>
                <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={st.qtyBtn}>+</button>
              </div>
              <button onClick={handleAddToCart} style={st.addBtn}>🛒 أضف للسلة</button>
            </div>
          )}

          <div style={st.meta}>
            {product.brand && <div><span style={{ color: '#888' }}>الماركة: </span>{product.brand}</div>}
            <div><span style={{ color: '#888' }}>المبيع: </span>{product.sold} قطعة</div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div style={{ marginTop: 60 }}>
        <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 32 }}>التقييمات ({product.numReviews})</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
          {/* Review list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {product.reviews.length === 0
              ? <p style={{ color: '#888' }}>لا يوجد تقييمات بعد</p>
              : product.reviews.map((r) => (
                <div key={r._id} style={st.reviewCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600 }}>{r.name}</span>
                    <span style={{ color: '#E8C96A' }}>{'★'.repeat(r.rating)}</span>
                  </div>
                  <p style={{ color: '#aaa', fontSize: 14 }}>{r.comment}</p>
                </div>
              ))
            }
          </div>

          {/* Add review */}
          <div style={st.reviewForm}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>أضف تقييمك</h3>
            <form onSubmit={handleReview}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ color: '#888', fontSize: 13, display: 'block', marginBottom: 8 }}>التقييم</label>
                <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })} style={st.input}>
                  {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} نجوم {'★'.repeat(r)}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ color: '#888', fontSize: 13, display: 'block', marginBottom: 8 }}>التعليق</label>
                <textarea value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })}
                  rows={4} required style={{ ...st.input, resize: 'vertical' }} placeholder="شاركنا رأيك..." />
              </div>
              <button type="submit" disabled={submitting} style={st.submitBtn}>
                {submitting ? 'جاري الإرسال...' : 'إرسال التقييم'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

const st = {
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 },
  mainImg: { width: '100%', height: 480, background: '#1C1C1C', borderRadius: 12, border: '1px solid #2A2A2A', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  badge: { position: 'absolute', top: 16, right: 16, background: '#E24B4A', color: '#fff', padding: '4px 10px', borderRadius: 3, fontSize: 12, fontWeight: 700 },
  thumbs: { display: 'flex', gap: 10, marginTop: 12 },
  thumb: { width: 70, height: 70, borderRadius: 6, border: '1px solid #2A2A2A', overflow: 'hidden', cursor: 'pointer' },
  thumbActive: { border: '2px solid #E8C96A' },
  qtyControl: { display: 'flex', alignItems: 'center', gap: 12, background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 4, padding: '8px 16px' },
  qtyBtn: { background: 'none', border: 'none', color: '#E8C96A', fontSize: 20, cursor: 'pointer', fontWeight: 700, fontFamily: 'Cairo, sans-serif' },
  addBtn: { flex: 1, background: '#E8C96A', color: '#0A0A0A', border: 'none', padding: '14px 32px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: 15, cursor: 'pointer' },
  meta: { display: 'flex', flexDirection: 'column', gap: 6, color: '#F5F0E8', fontSize: 14 },
  reviewCard: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 8, padding: '16px 20px' },
  reviewForm: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 8, padding: '24px' },
  input: { width: '100%', padding: '10px 14px', background: '#0A0A0A', border: '1px solid #2A2A2A', borderRadius: 4, color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', fontSize: 14 },
  submitBtn: { width: '100%', background: '#E8C96A', color: '#0A0A0A', border: 'none', padding: '13px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: 15, cursor: 'pointer' },
}
