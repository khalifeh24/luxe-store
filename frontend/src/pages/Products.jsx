import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../utils/api'
import ProductCard from '../components/ui/ProductCard'

const CATEGORIES = ['أزياء', 'إلكترونيات', 'المنزل', 'جمال وعناية', 'أخرى']
const SORTS = [
  { value: 'latest', label: 'الأحدث' },
  { value: 'price_asc', label: 'السعر: من الأقل' },
  { value: 'price_desc', label: 'السعر: من الأعلى' },
  { value: 'rating', label: 'الأعلى تقييماً' },
  { value: 'bestseller', label: 'الأكثر مبيعاً' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)

  const keyword = searchParams.get('keyword') || ''
  const category = searchParams.get('category') || ''
  const sort = searchParams.get('sort') || 'latest'
  const page = Number(searchParams.get('page')) || 1
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''

  useEffect(() => {
    setLoading(true)
    const params = { page, sort }
    if (keyword) params.keyword = keyword
    if (category) params.category = category
    if (minPrice) params.minPrice = minPrice
    if (maxPrice) params.maxPrice = maxPrice

    api.get('/products', { params })
      .then(({ data }) => {
        setProducts(data.products)
        setTotal(data.total)
        setPages(data.pages)
      })
      .finally(() => setLoading(false))
  }, [keyword, category, sort, page, minPrice, maxPrice])

  const set = (key, value) => {
    const p = Object.fromEntries(searchParams)
    if (value) p[key] = value
    else delete p[key]
    p.page = '1'
    setSearchParams(p)
  }

  return (
    <div style={{ background: '#0A0A0A', color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={st.sidebar}>
        <h3 style={st.sideTitle}>الفئات</h3>
        <div style={st.filterList}>
          <button onClick={() => set('category', '')} style={{ ...st.filterBtn, ...(category === '' ? st.active : {}) }}>
            الكل
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => set('category', c)}
              style={{ ...st.filterBtn, ...(category === c ? st.active : {}) }}>
              {c}
            </button>
          ))}
        </div>

        <h3 style={{ ...st.sideTitle, marginTop: 32 }}>السعر</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input placeholder="من" defaultValue={minPrice} onBlur={(e) => set('minPrice', e.target.value)} style={st.priceInput} />
          <input placeholder="إلى" defaultValue={maxPrice} onBlur={(e) => set('maxPrice', e.target.value)} style={st.priceInput} />
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: '40px 40px 40px 20px' }}>
        <div style={st.topBar}>
          <div style={st.resultCount}>
            {loading ? 'جاري البحث...' : `${total} منتج`}
            {keyword && <span style={{ color: '#E8C96A' }}> — "{keyword}"</span>}
          </div>
          <select value={sort} onChange={(e) => set('sort', e.target.value)} style={st.sortSelect}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#888' }}>جاري التحميل...</div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#888' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🔍</div>
            <div>لم يتم العثور على منتجات</div>
          </div>
        ) : (
          <>
            <div style={st.grid}>
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div style={st.pagination}>
                {Array.from({ length: pages }, (_, i) => i + 1).map((pg) => (
                  <button key={pg} onClick={() => set('page', pg)}
                    style={{ ...st.pageBtn, ...(page === pg ? st.activePage : {}) }}>
                    {pg}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

const st = {
  sidebar: { width: 220, padding: '40px 24px', borderRight: '1px solid #2A2A2A', flexShrink: 0 },
  sideTitle: { fontSize: 14, fontWeight: 700, letterSpacing: 1, color: '#888', marginBottom: 16, textTransform: 'uppercase' },
  filterList: { display: 'flex', flexDirection: 'column', gap: 6 },
  filterBtn: { background: 'none', border: '1px solid #2A2A2A', color: '#888', padding: '8px 14px', borderRadius: 4, cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: 14, textAlign: 'right' },
  active: { background: 'rgba(232,201,106,0.1)', border: '1px solid rgba(232,201,106,0.4)', color: '#E8C96A' },
  priceInput: { width: '50%', padding: '8px 10px', background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 4, color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', fontSize: 13 },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  resultCount: { color: '#888', fontSize: 14 },
  sortSelect: { background: '#1C1C1C', border: '1px solid #2A2A2A', color: '#F5F0E8', padding: '8px 14px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontSize: 14, cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 },
  pagination: { display: 'flex', gap: 8, justifyContent: 'center', marginTop: 48 },
  pageBtn: { background: 'none', border: '1px solid #2A2A2A', color: '#888', width: 40, height: 40, borderRadius: 4, cursor: 'pointer', fontFamily: 'Cairo, sans-serif' },
  activePage: { background: '#E8C96A', border: '1px solid #E8C96A', color: '#0A0A0A', fontWeight: 700 },
}
