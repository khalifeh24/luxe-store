import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/products?keyword=${search.trim()}`)
  }

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>LUXE.</Link>

      <ul style={styles.links}>
        <li><Link to="/" style={styles.link}>الرئيسية</Link></li>
        <li><Link to="/products" style={styles.link}>المنتجات</Link></li>
        <li><Link to="/products?sort=bestseller" style={styles.link}>الأكثر مبيعاً</Link></li>
      </ul>

      <form onSubmit={handleSearch} style={styles.searchForm}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن منتج..."
          style={styles.searchInput}
        />
      </form>

      <div style={styles.actions}>
        <Link to="/cart" style={styles.cartBtn}>
          🛒 <span style={styles.badge}>{cartCount}</span>
        </Link>
        {user ? (
          <div style={styles.userMenu}>
            <span style={styles.userName}>{user.name}</span>
            {user.role === 'admin' && <Link to="/admin" style={styles.link}>لوحة التحكم</Link>}
            <Link to="/profile" style={styles.link}>حسابي</Link>
            <button onClick={logout} style={styles.logoutBtn}>خروج</button>
          </div>
        ) : (
          <Link to="/login" style={styles.loginBtn}>دخول</Link>
        )}
      </div>
    </nav>
  )
}

const styles = {
  nav: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 60px', background:'rgba(10,10,10,0.97)', borderBottom:'1px solid #2A2A2A', position:'sticky', top:0, zIndex:100, gap:24 },
  logo: { fontSize:22, fontWeight:900, letterSpacing:2, color:'#E8C96A', textDecoration:'none' },
  links: { display:'flex', gap:24, listStyle:'none', padding:0, margin:0 },
  link: { color:'#888', textDecoration:'none', fontSize:14 },
  searchForm: { flex:1, maxWidth:300 },
  searchInput: { width:'100%', padding:'8px 16px', background:'#1C1C1C', border:'1px solid #2A2A2A', borderRadius:4, color:'#F5F0E8', fontFamily:'Cairo, sans-serif' },
  actions: { display:'flex', alignItems:'center', gap:16 },
  cartBtn: { position:'relative', color:'#F5F0E8', textDecoration:'none', fontSize:20 },
  badge: { position:'absolute', top:-8, right:-8, background:'#E8C96A', color:'#0A0A0A', borderRadius:'50%', width:18, height:18, fontSize:11, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' },
  userMenu: { display:'flex', alignItems:'center', gap:12 },
  userName: { color:'#E8C96A', fontSize:14, fontWeight:600 },
  loginBtn: { background:'#E8C96A', color:'#0A0A0A', padding:'8px 20px', borderRadius:4, textDecoration:'none', fontWeight:700, fontSize:13 },
  logoutBtn: { background:'none', border:'1px solid #2A2A2A', color:'#888', padding:'6px 14px', borderRadius:4, cursor:'pointer', fontFamily:'Cairo, sans-serif', fontSize:13 },
}
