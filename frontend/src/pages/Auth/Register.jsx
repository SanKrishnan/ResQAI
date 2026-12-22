import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldAlert, Eye, EyeOff, Loader } from 'lucide-react'
import { register as registerApi } from '../../services/authService'
import { toast } from '../../utils/toast'

export default function Register() {
  const [form, setForm]       = useState({ full_name: '', email: '', password: '', phone_number: '' })
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const navigate = useNavigate()

  const handleChange = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    try {
      await registerApi({
        full_name:    form.full_name,
        email:        form.email,
        password:     form.password,
        phone_number: form.phone_number || undefined,
      })
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      setError(err.userMessage ?? 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#F8FAFC' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl opacity-30"
             style={{ background: 'radial-gradient(circle, #BFDBFE 0%, transparent 70%)' }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
               style={{ background: 'linear-gradient(135deg, #2563EB, #06B6D4)' }}>
            <ShieldAlert size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">ResQAI</h1>
          <p className="text-sm text-[#475569] mt-1">Create your operations account</p>
        </div>

        <div className="card p-8">
          <h2 className="text-lg font-bold text-[#0F172A] mb-6">Create account</h2>

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#EF4444] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label" htmlFor="full_name">Full Name</label>
              <input
                id="full_name"
                type="text"
                className="input"
                placeholder="Jane Doe"
                value={form.full_name}
                onChange={handleChange('full_name')}
                required
                autoComplete="name"
              />
            </div>

            <div>
              <label className="label" htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange('email')}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="label" htmlFor="reg-password">Password</label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPw ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="8+ characters"
                  value={form.password}
                  onChange={handleChange('password')}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="phone">Phone (optional)</label>
              <input
                id="phone"
                type="tel"
                className="input"
                placeholder="+1-555-000-0000"
                value={form.phone_number}
                onChange={handleChange('phone_number')}
                autoComplete="tel"
              />
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={loading}>
              {loading ? <><Loader size={16} className="animate-spin" /> Creating account…</> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-[#475569] mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-[#2563EB] font-semibold hover:text-[#1D4ED8] hover:underline transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-[#94A3B8] mt-6">
          AI-Powered Emergency Response Intelligence Platform
        </p>
      </div>
    </div>
  )
}
