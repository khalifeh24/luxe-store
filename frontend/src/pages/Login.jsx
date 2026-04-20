import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('أهلاً بك! 👋')
      navigate(from)
    } catch (err) {
      toast.error(err.response?.data?.message || 'بيانات غير صحيحة')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={st.page}>
      <div style={st.card}>
        <Link to="/" style={st.logo}>LUXE.</Link>
        <h1 style={st.title}>تسجيل الدخول</h1>
        <p style={st.sub}>أهلاً بعودتك</p>
        <form onSubmit={handleSubmit}>
          <div style={st.group}>
            <label style={st.label}>البريد الإلكتروني</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              required style={st.input} placeholder="email@example.com" />
          </div>
          <div style={st.group}>
            <label style={st.label}>كلمة المرور</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              required style={st.input} placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} style={st.btn}>
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
        </form>
        <p style={st.footer}>
          ليس لديك حساب؟ <Link to="/register" style={{ color: '#E8C96A', textDecoration: 'none' }}>إنشاء حساب</Link>
        </p>
      </div>
    </div>
  )
}

export function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) return toast.error('كلمات المرور غير متطابقة')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('تم إنشاء حسابك بنجاح! 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={st.page}>
      <div style={st.card}>
        <Link to="/" style={st.logo}>LUXE.</Link>
        <h1 style={st.title}>إنشاء حساب</h1>
        <p style={st.sub}>انضم إلى عائلة LUXE</p>
        <form onSubmit={handleSubmit}>
          <div style={st.group}>
            <label style={st.label}>الاسم الكامل</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              required style={st.input} placeholder="محمد أحمد" />
          </div>
          <div style={st.group}>
            <label style={st.label}>البريد الإلكتروني</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              required style={st.input} placeholder="email@example.com" />
          </div>
          <div style={st.group}>
            <label style={st.label}>كلمة المرور</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              required minLength={6} style={st.input} placeholder="6 أحرف على الأقل" />
          </div>
          <div style={st.group}>
            <label style={st.label}>تأكيد كلمة المرور</label>
            <input type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              required style={st.input} placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} style={st.btn}>
            {loading ? 'جاري الإنشاء...' : 'إنشاء حساب'}
          </button>
        </form>
        <p style={st.footer}>
          لديك حساب؟ <Link to="/login" style={{ color: '#E8C96A', textDecoration: 'none' }}>تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  )
}

const st = {
  page: { background: '#0A0A0A', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cairo, sans-serif' },
  card: { background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: 12, padding: '48px 40px', width: '100%', maxWidth: 420 },
  logo: { display: 'block', fontSize: 28, fontWeight: 900, letterSpacing: 2, color: '#E8C96A', textDecoration: 'none', marginBottom: 28, textAlign: 'center' },
  title: { fontSize: 26, fontWeight: 900, color: '#F5F0E8', marginBottom: 6, textAlign: 'center' },
  sub: { color: '#888', fontSize: 14, textAlign: 'center', marginBottom: 32 },
  group: { marginBottom: 18 },
  label: { display: 'block', fontSize: 13, color: '#888', marginBottom: 6 },
  input: { width: '100%', padding: '12px 16px', background: '#141414', border: '1px solid #2A2A2A', borderRadius: 4, color: '#F5F0E8', fontFamily: 'Cairo, sans-serif', fontSize: 14 },
  btn: { width: '100%', background: '#E8C96A', color: '#0A0A0A', border: 'none', padding: '14px', borderRadius: 4, fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 8 },
  footer: { textAlign: 'center', color: '#888', fontSize: 14, marginTop: 24 },
}
