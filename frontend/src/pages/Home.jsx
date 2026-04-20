import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import ProductCard from '../components/ui/ProductCard'

const CATEGORIES = [
  { name: 'أزياء', icon: '👗' },
  { name: 'إلكترونيات', icon: '📱' },
  { name: 'المنزل', icon: '🏠' },
  { name: 'جمال وعناية', icon: '💄' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [countdown, setCountdown] = useState(8 * 3600 + 42 * 60 + 17)

  useEffect(() => {
    api.get('/products/featured')
      .then(({ data }) => setFeatured(data))
      .finally(() => setLoading(false))

    const timer = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000)
    return () => clearInterval(timer)
  }, [])

  const fmt = (n) => String(n).padStart(2, '0')
  const h = Math.floor(countdown / 3600)
  const m = Math.floor((countdown % 3600) / 60)
  const s = countdown % 60

  return (
    <div style={{ background: '#0A0A0A', color: '#F5F0E8', fontFamily: 'Cairo, sans-serif' }}>
      {/* Hero */}
      <section style={s2.hero}>
        <div style={s2.heroContent}>
          <span style={s2.tag}>✦ مجموعة 2025</span>
          <h1 style={s2.h1}>كل ما تحتاجه<br />في <em style={{ color: '#E8C96A', fontStyle: 'italic' }}>مكان واحد</em></h1>
          <p style={s2.heroP}>تسوّق بأعلى جودة وأفضل الأسعار.<br />توصيل سريع، إرجاع مجاني، خدمة 24/7.</p>
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/products" style={s2.btnPrimary}>تسوّق الآن</Link>
            <Link to="/products?sort=bestseller" style={s2.btnOutline}>الأكثر مبيعاً</Link>
          </div>
          <div style={s2.stats}>
            {[['15K+', 'منتج'], ['80K+', 'عميل'], ['4.9★', 'تقييم']].map(([n, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#E8C96A' }}>{n}</div>
                <div style={{ fontSize: 12, color: '#888' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={s2.heroVisual}>
          <div style={s2.showcase}>
            <div style={{ fontSize: 120, marginBottom: 16 }}>✨</div>
            <span style={{ color: '#888', fontSize: 16 }}>منتجات مختارة بعناية</span>
            <div style={s2.floatingBadge}>جديد</div>
            <div style={s2.floatingPrice}>
              <div><div style={{ color: '#888', fontSize: 12 }}>ابتداءً من</div><div style={{ fontSize: 22, fontWeight: 900, color: '#E8C96A' }}>49 ر.س</div></div>
              <Link to="/products" style={s2.btnPrimary}>تسوّق</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={s2.section}>
        <div style={s2.sectionHeader}>
          <h2 style={s2.sectionTitle}>تسوّق حسب <span style={{ color: '#E8C96A' }}>الفئة</span></h2>
          <Link to="/products" style={s2.seeAll}>عرض الكل ←</Link>
        </div>
        <div style={s2.catsGrid}>
          {CATEGORIES.map((c) => (
            <Link key={c.name} to={`/products?category=${c.name}`} style={s2.catCard}>
              <span style={{ fontSize: 36, marginBottom: 10, display: 'block' }}>{c.icon}</span>
              <div style={{ fontWeight: 600 }}>{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section style={{ ...s2.section, paddingTop: 0 }}>
        <div style={s2.sectionHeader}>
          <h2 style={s2.sectionTitle}>منتجات <span style={{ color: '#E8C96A' }}>مميزة</span></h2>
          <Link to="/products" style={s2.seeAll}>عرض الكل ←</Link>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#888' }}>جاري التحميل...</div>
        ) : (
          <div style={s2.productsGrid}>
            {featured.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* Promo banner */}
      <section style={s2.promoBanner}>
        <div>
          <div style={{ color: '#E8C96A', fontSize: 12, letterSpacing: 2, marginBottom: 10 }}>⚡ عرض محدود</div>
          <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.1, marginBottom: 12 }}>خصم 40%<br />على كل شيء</div>
          <div style={{ color: '#888', marginBottom: 28 }}>لا تفوّت الفرصة — العرض ينتهي قريباً</div>
          <Link to="/products" style={s2.btnPrimary}>تسوّق العرض</Link>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          {[[fmt(h), 'ساعة'], [fmt(m), 'دقيقة'], [fmt(s), 'ثانية']].map(([n, l]) => (
            <div key={l} style={s2.timeBox}>
              <div style={{ fontSize: 32, fontWeight: 900, color: '#E8C96A' }}>{n}</div>
              <div style={{ fontSize: 11, color: '#888' }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={s2.section}>
        <div style={s2.featuresGrid}>
          {[['🚚', 'توصيل سريع', 'خلال 24-48 ساعة لجميع المناطق'],
            ['🔒', 'دفع آمن', 'مدفوعات محمية ومشفرة بالكامل'],
            ['↩️', 'إرجاع مجاني', 'إرجاع خلال 30 يوماً بدون شروط'],
            ['💬', 'دعم 24/7', 'فريق جاهز لمساعدتك في أي وقت']].map(([icon, title, desc]) => (
              <div key={title} style={s2.featureCard}>
                <span style={{ fontSize: 28, marginBottom: 14, display: 'block' }}>{icon}</span>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
                <div style={{ color: '#888', fontSize: 13, lineHeight: 1.7 }}>{desc}</div>
              </div>
          ))}
        </div>
      </section>
    </div>
  )
}

const s2 = {
  hero: { display:'grid', gridTemplateColumns:'1fr 1fr', alignItems:'center', padding:'80px 60px', gap:60, minHeight:'90vh' },
  heroContent: { display:'flex', flexDirection:'column', gap:0 },
  tag: { display:'inline-block', background:'rgba(232,201,106,0.1)', border:'1px solid rgba(232,201,106,0.3)', color:'#E8C96A', padding:'6px 16px', borderRadius:2, fontSize:12, letterSpacing:2, marginBottom:24 },
  h1: { fontSize:58, lineHeight:1.1, fontWeight:900, marginBottom:20 },
  heroP: { color:'#888', fontSize:16, lineHeight:1.8, marginBottom:40, fontWeight:300 },
  btnPrimary: { background:'#E8C96A', color:'#0A0A0A', border:'none', padding:'14px 32px', fontFamily:'Cairo, sans-serif', fontWeight:700, fontSize:14, cursor:'pointer', borderRadius:4, letterSpacing:1, textDecoration:'none', display:'inline-block' },
  btnOutline: { background:'none', color:'#F5F0E8', border:'1px solid #2A2A2A', padding:'14px 32px', fontFamily:'Cairo, sans-serif', fontWeight:600, fontSize:14, cursor:'pointer', borderRadius:4, textDecoration:'none', display:'inline-block' },
  stats: { display:'flex', gap:40, marginTop:48 },
  heroVisual: { display:'flex', justifyContent:'center' },
  showcase: { width:380, height:460, background:'#1C1C1C', borderRadius:12, border:'1px solid #2A2A2A', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden' },
  floatingBadge: { position:'absolute', top:24, right:24, background:'#E8C96A', color:'#0A0A0A', padding:'6px 12px', borderRadius:4, fontWeight:700, fontSize:13 },
  floatingPrice: { position:'absolute', bottom:24, left:24, right:24, background:'rgba(0,0,0,0.7)', border:'1px solid #2A2A2A', borderRadius:8, padding:'14px 18px', display:'flex', justifyContent:'space-between', alignItems:'center' },
  section: { padding:'80px 60px' },
  sectionHeader: { display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:40 },
  sectionTitle: { fontSize:36, fontWeight:900 },
  seeAll: { color:'#888', fontSize:14, textDecoration:'none' },
  catsGrid: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 },
  catCard: { background:'#1C1C1C', border:'1px solid #2A2A2A', borderRadius:8, padding:'26px 20px', textAlign:'center', textDecoration:'none', color:'#F5F0E8', display:'block' },
  productsGrid: { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:24 },
  promoBanner: { margin:'0 60px', borderRadius:12, background:'#1C1C1C', border:'1px solid #2A2A2A', padding:60, display:'grid', gridTemplateColumns:'1fr auto', alignItems:'center', gap:40 },
  timeBox: { textAlign:'center', background:'#141414', border:'1px solid #2A2A2A', borderRadius:6, padding:'14px 18px' },
  featuresGrid: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:24 },
  featureCard: { padding:26, background:'#1C1C1C', border:'1px solid #2A2A2A', borderRadius:8 },
}
