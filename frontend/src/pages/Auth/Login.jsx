import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

import {
  Eye,
  EyeOff,
  Loader,
  AlertTriangle,
  ArrowRight,
  Activity,
  Users,
  Handshake,
  ShieldCheck,
  LogIn,
} from 'lucide-react'

import { login as loginApi } from '../../services/authService'
import { useAuth } from '../../hooks/useAuth'
import { toast } from '../../utils/toast'

export default function Login() {
  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname ?? '/'

  const handleChange = (key) => (e) => {
    setForm((f) => ({
      ...f,
      [key]: e.target.value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const res = await loginApi({
        email: form.email,
        password: form.password,
      })

      await login(res.data.access_token)

      toast.success('Welcome back!')

      navigate(from, {
        replace: true,
      })
    } catch (err) {
      setError(
        err.userMessage ??
          'Login failed. Please check your credentials.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main
      className="relative min-h-screen w-full overflow-hidden bg-[#061b40] bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(3,20,55,0.48), rgba(3,20,55,0.16)), url('/resqai-login-background.jpg')",
      }}
    >
      {/* DARK OVERLAY */}

      <div className="absolute inset-0 bg-gradient-to-r from-[#041b45]/70 via-[#06285b]/20 to-[#041b45]/40" />

      {/* MAIN CONTENT */}

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1600px] flex-col items-center justify-center gap-10 px-5 py-10 lg:flex-row lg:gap-16 lg:px-12">

        {/* LEFT BRAND SECTION */}

        <section className="flex w-full flex-col text-white lg:w-[55%]">

          {/* LOGO */}

          <div className="mb-8 flex items-center gap-4">

            <img
              src="/icon-512.png"
              alt="ResQAI Logo"
              className="h-20 w-20 rounded-2xl object-contain drop-shadow-xl sm:h-24 sm:w-24"
            />

            <div>
              <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
                ResQ<span className="text-cyan-400">AI</span>
              </h1>

              <p className="mt-1 text-sm font-bold tracking-[0.15em] text-cyan-300 sm:text-base">
                EMERGENCY MANAGEMENT
              </p>
            </div>

          </div>

          <div className="mb-8 h-[2px] w-full max-w-xl bg-gradient-to-r from-cyan-400 to-transparent" />

          {/* TAGLINE */}

          <h2 className="max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
            Intelligent Disaster Response.
            <br />

            <span className="italic">
              Faster Relief.{' '}
            </span>

            <span className="text-cyan-400">
              Safer Lives.
            </span>
          </h2>

          {/* FEATURE HIGHLIGHTS */}

          <div className="mt-12 grid max-w-xl grid-cols-3 gap-5 sm:gap-8">

            <div className="flex flex-col items-center text-center">
              <div className="mb-3 rounded-full border-2 border-cyan-400 bg-cyan-400/10 p-4 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                <Activity size={30} />
              </div>

              <p className="font-semibold">
                Detect
                <br />
                Early
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="mb-3 rounded-full border-2 border-cyan-400 bg-cyan-400/10 p-4 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                <Users size={30} />
              </div>

              <p className="font-semibold">
                Coordinate
                <br />
                Better
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="mb-3 rounded-full border-2 border-cyan-400 bg-cyan-400/10 p-4 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                <Handshake size={30} />
              </div>

              <p className="font-semibold">
                Save
                <br />
                Lives
              </p>
            </div>

          </div>

          {/* FOOTER BRANDING */}

          <div className="mt-12 hidden items-center gap-3 text-sm text-white/90 sm:flex">
            <ShieldCheck className="text-cyan-400" size={28} />

            <span>
              AI-Powered Emergency Response Intelligence Platform
            </span>
          </div>

        </section>

        {/* RIGHT LOGIN SECTION */}

        <section className="w-full max-w-[490px] shrink-0">

          <div className="rounded-3xl border border-white/70 bg-white/90 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-9">

            {/* CARD LOGO */}

            <div className="mb-5 flex flex-col items-center">

              <img
                src="/icon-192.png"
                alt="ResQAI"
                className="h-20 w-20 rounded-2xl object-contain"
              />

              <h2 className="mt-2 text-3xl font-black text-[#09265a]">
                ResQ<span className="text-blue-500">AI</span>
              </h2>

              <p className="mt-3 text-center text-lg font-bold text-[#10264c]">
                Sign in to your account
              </p>

              <div className="mt-3 h-1 w-24 rounded-full bg-gradient-to-r from-blue-700 to-cyan-400" />

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />

                <span>{error}</span>
              </div>
            )}

            {/* LOGIN FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="sr-only"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={handleChange('email')}
                  required
                  autoComplete="email"
                  className="w-full rounded-2xl border border-blue-200 bg-white/80 px-5 py-4 text-base text-[#10264c] outline-none transition-all placeholder:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>

              {/* PASSWORD */}

              <div className="relative">

                <label
                  htmlFor="password"
                  className="sr-only"
                >
                  Password
                </label>

                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange('password')}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-2xl border border-blue-200 bg-white/80 px-5 py-4 pr-14 text-base text-[#10264c] outline-none transition-all placeholder:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  aria-label={
                    showPw ? 'Hide password' : 'Show password'
                  }
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-blue-600"
                >
                  {showPw
                    ? <EyeOff size={20} />
                    : <Eye size={20} />
                  }
                </button>

              </div>

              {/* SIGN IN BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-800 via-blue-600 to-cyan-500 px-5 py-4 font-bold text-white shadow-lg shadow-blue-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn size={21} />
                    Sign In
                  </>
                )}

              </button>

            </form>

            {/* REGISTER */}

            <p className="mt-5 text-center text-sm text-[#263957]">
              Don&apos;t have an account?{' '}

              <Link
                to="/register"
                className="font-bold text-blue-700 hover:text-blue-900 hover:underline"
              >
                Create one
              </Link>
            </p>

            {/* DIVIDER */}

            <div className="my-6 flex items-center gap-3">

              <div className="h-px flex-1 bg-slate-300" />

              <span className="whitespace-nowrap text-xs font-bold text-slate-600">
                EMERGENCY ASSISTANCE
              </span>

              <div className="h-px flex-1 bg-slate-300" />

            </div>

            {/* SOS BUTTON */}

            <Link
              to="/sos"
              className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-red-700 to-red-500 px-4 py-4 font-bold text-white shadow-lg shadow-red-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
            >

              <AlertTriangle size={21} />

              <span>
                Submit SOS Request
              </span>

              <ArrowRight
                size={20}
                className="transition-transform group-hover:translate-x-1"
              />

            </Link>

            <p className="mt-4 text-center text-xs leading-relaxed text-slate-600">
              Facing an emergency? Request assistance
              without creating an account.
            </p>

          </div>

        </section>

      </div>

      {/* SYSTEM STATUS */}

      <div className="absolute bottom-4 right-5 z-20 hidden items-center gap-2 rounded-full bg-[#061b40]/60 px-4 py-2 text-sm font-medium text-white backdrop-blur-md sm:flex">
        <span className="h-2.5 w-2.5 rounded-full bg-green-400 shadow-[0_0_10px_#4ade80]" />

        System Online
      </div>

    </main>
  )
}