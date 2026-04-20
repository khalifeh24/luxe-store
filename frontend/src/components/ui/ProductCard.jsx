import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()

  const handleAdd = (e) => {
    e.preventDefault()
    addToCart(product)
    toast.success('تمت الإضافة للسلة ✓')
  }

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0

  return (
    <Link to={`/products/${product._id}`} style={styles.card}>
      <div style={styles.imgBox}>
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} style={styles.img} />
        ) : (
          <div style={styles.imgPlaceholder}>🛍️</div>
        )}
        {discount > 0 && <span style={styles.badge}>-{discount}%</span>}
        {product.badge && <span style={{...styles.badge, background:'#378ADD'}}>{product.badge}</span>}
        <button onClick={handleAdd} style={styles.addBtn}>+ أضف للسلة</button>
      </div>
      <div style={styles.info}>
        <div style={styles.name}>{product.name}</div>
        <div style={styles.desc}>{product.description?.slice(0, 60)}...</div>
        <div style={styles.footer}>
          <div>
            <span style={styles.price}>{product.price} ر.س</span>
            {product.oldPrice > 0 && <span style={styles.oldPrice}>{product.oldPrice} ر.س</span>}
          </div>
          <span style={styles.stars}>{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
        </div>
      </div>
    </Link>
  )
}

const styles = {
  card: { background:'#1C1C1C', border:'1px solid #2A2A2A', borderRadius:10, overflow:'hidden', textDecoration:'none', color:'#F5F0E8', display:'block', transition:'transform .2s', cursor:'pointer' },
  imgBox: { height:220, display:'flex', alignItems:'center', justifyContent:'center', background:'#141414', position:'relative', overflow:'hidden' },
  img: { width:'100%', height:'100%', objectFit:'cover' },
  imgPlaceholder: { fontSize:80 },
  badge: { position:'absolute', top:12, right:12, background:'#E24B4A', color:'#fff', padding:'3px 8px', borderRadius:3, fontSize:11, fontWeight:700 },
  addBtn: { position:'absolute', bottom:0, left:0, right:0, background:'#E8C96A', color:'#0A0A0A', border:'none', padding:10, fontFamily:'Cairo, sans-serif', fontWeight:700, fontSize:13, cursor:'pointer', opacity:0, transition:'opacity .2s' },
  info: { padding:'14px 18px 18px' },
  name: { fontSize:15, fontWeight:600, marginBottom:6 },
  desc: { fontSize:12, color:'#888', marginBottom:10, lineHeight:1.6 },
  footer: { display:'flex', justifyContent:'space-between', alignItems:'center' },
  price: { fontSize:17, fontWeight:900, color:'#E8C96A' },
  oldPrice: { fontSize:12, color:'#888', textDecoration:'line-through', marginRight:8 },
  stars: { color:'#E8C96A', fontSize:12 },
}
