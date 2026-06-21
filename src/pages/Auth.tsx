import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'

export default function Auth() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [tab, setTab] = useState<'signin' | 'signup'>(params.get('tab') === 'signin' ? 'signin' : 'signup')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [existingUser, setUser] = useLocalStorage<null | { name: string; onboarded: boolean }>('mydiary_user', null)

  const saveUser = (userData: { name: string; onboarded: boolean }) => {
    if (rememberMe) {
      setUser(userData)
      sessionStorage.removeItem('mydiary_user')
    } else {
      sessionStorage.setItem('mydiary_user', JSON.stringify(userData))
      setUser(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) { setError('Please enter your name.'); return }
    if (!password.trim()) { setError('Please enter a password.'); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    setLoading(false)

    if (tab === 'signup') {
      saveUser({ name: name.trim(), onboarded: false })
      navigate('/onboarding')
    } else {
      const ssUser = JSON.parse(sessionStorage.getItem('mydiary_user') || 'null')
      const wasOnboarded = existingUser?.onboarded ?? ssUser?.onboarded ?? false
      saveUser({ name: name.trim(), onboarded: wasOnboarded })
      navigate(wasOnboarded ? '/dashboard' : '/onboarding')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 gradient-bg-animated flex-col justify-between p-12 text-white">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4Z" />
            </svg>
          </div>
          <span className="font-semibold text-lg">MyDiary</span>
        </div>

        <div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Every day is a chapter worth <span className="font-serif italic">writing</span>
          </h2>
          <p className="text-purple-100 text-base leading-relaxed mb-10">
            Your private, intelligent journal that grows with you. Speak, type, or let AI help—your story, your way.
          </p>

          <div className="space-y-3">
            {[
              '😊 Feeling grateful today—the morning commute was actually peaceful.',
              '🌙 Midnight thought: I need to call mom more often.',
              '✨ AI suggested I\'ve been writing about growth a lot this month.',
            ].map((q, i) => (
              <div key={i} className="bg-white/15 backdrop-blur-sm rounded-2xl px-5 py-3.5 text-sm text-purple-50 border border-white/20">
                {q}
              </div>
            ))}
          </div>
        </div>

        <div className="text-purple-200 text-sm">
          Trusted by 47,000+ journalers worldwide
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col bg-gradient-to-br from-[#f0eeff] to-[#f5f0ff]">
        <div className="flex justify-end p-6">
          <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-purple-700 transition-colors">
            <ArrowLeft size={14} /> Back
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center px-8">
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {tab === 'signup' ? 'Create account' : 'Welcome back'}
              </h1>
              <p className="text-gray-500 text-sm">
                {tab === 'signup' ? 'Start your journaling journey' : 'Continue your story'}
              </p>
            </div>

            {/* Tab toggle */}
            <div className="flex bg-gray-100 rounded-2xl p-1 mb-6">
              <button
                onClick={() => { setTab('signin'); setError('') }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === 'signin' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>
                Sign In
              </button>
              <button
                onClick={() => { setTab('signup'); setError('') }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === 'signup' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>
                Create Account
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-gray-100 bg-white text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-300 transition-colors"
                required
              />
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl border-2 border-gray-100 bg-white text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-300 transition-colors pr-12"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Remember me — only on sign in */}
              {tab === 'signin' && (
                <label className="flex items-center gap-2.5 cursor-pointer select-none px-1 pt-1">
                  <div
                    onClick={() => setRememberMe(!rememberMe)}
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                      rememberMe
                        ? 'bg-purple-600 border-purple-600'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {rememberMe && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-gray-600">Remember me</span>
                  <span className="text-xs text-gray-400 ml-auto">{rememberMe ? 'Stay signed in' : 'This session only'}</span>
                </label>
              )}

              {error && (
                <p className="text-red-500 text-xs px-1">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl gradient-bg text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-60 mt-2">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {tab === 'signup' ? 'Creating account...' : 'Signing in...'}
                  </span>
                ) : tab === 'signup' ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-400 mt-5">
              {tab === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
              <button onClick={() => { setTab(tab === 'signup' ? 'signin' : 'signup'); setError('') }}
                className="text-purple-600 font-medium hover:underline">
                {tab === 'signup' ? 'Sign In' : 'Create Account'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
