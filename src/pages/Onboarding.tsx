import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'

const INTERESTS = [
  { id: 'tech',         label: 'Technology',  emoji: '💻' },
  { id: 'gaming',       label: 'Gaming',       emoji: '🎮' },
  { id: 'nature',       label: 'Nature',       emoji: '🌿' },
  { id: 'reading',      label: 'Reading',      emoji: '📚' },
  { id: 'music',        label: 'Music',        emoji: '🎵' },
  { id: 'travel',       label: 'Travel',       emoji: '✈️' },
  { id: 'fitness',      label: 'Fitness',      emoji: '💪' },
  { id: 'photography',  label: 'Photography',  emoji: '📷' },
  { id: 'mindfulness',  label: 'Mindfulness',  emoji: '🧘' },
  { id: 'ai',           label: 'AI & Future',  emoji: '🤖' },
  { id: 'art',          label: 'Art & Design', emoji: '🎨' },
  { id: 'cooking',      label: 'Cooking',      emoji: '🍳' },
]

const THEMES = [
  { id: 'Sakura Garden',   emoji: '🌸', vibe: 'Soft & dreamy',      grad: 'linear-gradient(135deg,#be185d,#fb7185,#fda4af)' },
  { id: 'Cozy Café',       emoji: '☕', vibe: 'Warm & inviting',     grad: 'linear-gradient(135deg,#92400e,#d97706,#fbbf24)' },
  { id: 'Study Desk',      emoji: '📚', vibe: 'Focused & warm',      grad: 'linear-gradient(135deg,#78350f,#ca8a04,#fde68a)' },
  { id: 'Galaxy Dreams',   emoji: '🌌', vibe: 'Deep & cosmic',       grad: 'linear-gradient(135deg,#1e1b4b,#7c3aed,#c026d3)' },
  { id: 'Cyberpunk Neon',  emoji: '🎮', vibe: 'Electric & bold',     grad: 'linear-gradient(135deg,#0d9488,#00ffc8,#b000ff)' },
  { id: 'Forest Retreat',  emoji: '🍃', vibe: 'Fresh & grounded',    grad: 'linear-gradient(135deg,#14532d,#22c55e,#86efac)' },
  { id: 'Rainy Day',       emoji: '🌧️', vibe: 'Calm & moody',        grad: 'linear-gradient(135deg,#1e3a8a,#3b82f6,#93c5fd)' },
  { id: 'Minimal White',   emoji: '✨', vibe: 'Clean & pure',         grad: 'linear-gradient(135deg,#334155,#94a3b8,#e2e8f0)' },
  { id: 'Midnight Black',  emoji: '🌙', vibe: 'Dark & elegant',      grad: 'linear-gradient(135deg,#1c1917,#78716c,#d4af37)' },
  { id: 'Artist Studio',   emoji: '🎨', vibe: 'Vibrant & creative',  grad: 'linear-gradient(135deg,#7c3aed,#d946ef,#f43f5e)' },
]

const AGE_GROUPS = [
  { id: 'teen',         label: 'Teen (13–17)',         emoji: '🎒' },
  { id: 'young',        label: 'Young Adult (18–25)',  emoji: '🌱' },
  { id: 'adult',        label: 'Adult (26–35)',        emoji: '☕' },
  { id: 'professional', label: 'Professional (36–45)', emoji: '💼' },
]

const GOALS = [
  'Process my emotions', 'Track my mood',
  'Build a daily habit', 'Improve mental health',
  'Document memories',   'Set & track goals',
  'Express creativity',  'Reduce stress',
]

export default function Onboarding() {
  const navigate = useNavigate()
  const [user, setUser] = useLocalStorage<any>('mydiary_user', null)
  const [, setPrefs] = useLocalStorage<any>('mydiary_prefs', {})

  const [step, setStep] = useState(1)
  const [nickname, setNickname] = useState(user?.name || '')
  const [ageGroup, setAgeGroup] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const [theme, setTheme] = useState('Cozy Café')
  const [goals, setGoals] = useState<string[]>([])

  const totalSteps = 5
  const progressWidth = ((step - 1) / (totalSteps - 1)) * 100

  const toggleInterest = (id: string) =>
    setInterests(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])

  const toggleGoal = (g: string) =>
    setGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(s => s + 1)
    } else {
      setUser({ ...user, name: nickname, onboarded: true })
      setPrefs({ ageGroup, interests, theme, goals })
      navigate('/dashboard')
    }
  }

  const canProceed = () => {
    if (step === 1) return nickname.length > 0 && ageGroup !== ''
    if (step === 2) return interests.length > 0
    if (step === 3) return theme !== ''
    if (step === 4) return goals.length > 0
    return true
  }

  const selectedTheme = THEMES.find(t => t.id === theme)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0eeff] via-[#f5f0ff] to-[#ffe9f5] flex flex-col">
      {/* Progress bar */}
      <div className="w-full h-1.5 bg-gray-200">
        <div className="h-full gradient-bg transition-all duration-500" style={{ width: `${progressWidth}%` }} />
      </div>

      <div className="max-w-2xl mx-auto w-full px-6 py-10 flex-1 flex flex-col">
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-10">
          <span className="text-sm text-gray-500 font-medium">Step {step} of {totalSteps}</span>
          <div className="flex gap-2">
            {Array(totalSteps).fill(0).map((_, i) => (
              <div key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${i < step ? 'gradient-bg' : 'bg-gray-200'} ${i === step - 1 ? 'w-8' : 'w-5'}`}
              />
            ))}
          </div>
        </div>

        {/* ── Step 1: Name + Age ── */}
        {step === 1 && (
          <div className="flex-1 flex flex-col">
            <div className="text-center mb-10">
              <div className="text-5xl mb-4">👋</div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Let's personalize your journal</h1>
              <p className="text-gray-500">This takes about 2 minutes and makes MyDiary truly yours.</p>
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">What should we call you?</label>
                <input type="text" value={nickname} onChange={e => setNickname(e.target.value)}
                  placeholder="Alex"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-white text-gray-800 focus:outline-none focus:border-purple-400 transition-colors text-base" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Which describes you best?</label>
                <div className="grid grid-cols-2 gap-3">
                  {AGE_GROUPS.map(ag => (
                    <button key={ag.id} onClick={() => setAgeGroup(ag.id)}
                      className={`flex items-center gap-3 px-5 py-4 rounded-2xl border-2 text-sm font-medium transition-all text-left ${
                        ageGroup === ag.id ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-100 bg-white text-gray-700 hover:border-purple-200'
                      }`}>
                      <span className="text-xl">{ag.emoji}</span>{ag.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Interests ── */}
        {step === 2 && (
          <div className="flex-1 flex flex-col">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">What are you into?</h1>
              <p className="text-gray-500">Select all that resonate — helps personalize your AI prompts.</p>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {INTERESTS.map(item => (
                <button key={item.id} onClick={() => toggleInterest(item.id)}
                  className={`flex flex-col items-center gap-2 px-4 py-5 rounded-2xl border-2 text-sm font-medium transition-all ${
                    interests.includes(item.id) ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-100 bg-white text-gray-700 hover:border-purple-200'
                  }`}>
                  <span className="text-2xl">{item.emoji}</span>
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-gray-400">{interests.length} selected</p>
          </div>
        )}

        {/* ── Step 3: Theme picker ── */}
        {step === 3 && (
          <div className="flex-1 flex flex-col">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Choose your theme</h1>
              <p className="text-gray-500">This sets the entire look and feel of your dashboard.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {THEMES.map(t => (
                <button key={t.id} onClick={() => setTheme(t.id)}
                  className={`relative flex items-center gap-4 px-4 py-4 rounded-2xl border-2 text-left transition-all ${
                    theme === t.id ? 'border-purple-500 bg-white shadow-lg shadow-purple-100' : 'border-gray-100 bg-white hover:border-purple-200'
                  }`}>
                  {/* Gradient swatch */}
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center text-2xl relative overflow-hidden"
                    style={{ background: t.grad }}>
                    <span className="relative z-10 drop-shadow">{t.emoji}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-gray-800 truncate">{t.id}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{t.vibe}</div>
                  </div>
                  {theme === t.id && (
                    <div className="w-5 h-5 rounded-full gradient-bg flex items-center justify-center flex-shrink-0">
                      <Check size={11} className="text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Selected theme preview */}
            {selectedTheme && (
              <div className="rounded-2xl overflow-hidden border-2 border-purple-200 mt-2">
                <div className="h-16 relative flex items-center justify-center" style={{ background: selectedTheme.grad }}>
                  <span className="text-4xl drop-shadow-lg">{selectedTheme.emoji}</span>
                  <div className="absolute inset-0 bg-black/10" />
                </div>
                <div className="bg-white px-4 py-2.5 flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700">{selectedTheme.id}</span>
                  <span className="text-xs text-gray-400">{selectedTheme.vibe}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Step 4: Goals ── */}
        {step === 4 && (
          <div className="flex-1 flex flex-col">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">What brings you here?</h1>
              <p className="text-gray-500">Help us tailor your prompts and insights.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {GOALS.map(g => (
                <button key={g} onClick={() => toggleGoal(g)}
                  className={`flex items-center gap-3 px-5 py-4 rounded-2xl border-2 text-sm font-medium transition-all text-left ${
                    goals.includes(g) ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-100 bg-white text-gray-700 hover:border-purple-200'
                  }`}>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    goals.includes(g) ? 'gradient-bg border-transparent' : 'border-gray-300'
                  }`}>
                    {goals.includes(g) && <Check size={10} className="text-white" />}
                  </div>
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 5: Ready ── */}
        {step === 5 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            {selectedTheme && (
              <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6 text-5xl"
                style={{ background: selectedTheme.grad }}>
                {selectedTheme.emoji}
              </div>
            )}
            <h1 className="text-4xl font-bold text-gray-900 mb-3">You're all set, {nickname}!</h1>
            <p className="text-gray-500 text-base max-w-md mb-4">
              Your <strong>{theme}</strong> journal is ready. We've tuned everything to match your vibe.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {interests.slice(0, 5).map(id => {
                const item = INTERESTS.find(i => i.id === id)
                return item ? (
                  <div key={id} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 rounded-full text-sm text-purple-700 font-medium">
                    <span>{item.emoji}</span> {item.label}
                  </div>
                ) : null
              })}
            </div>
            <p className="text-purple-600 font-medium text-sm">Ready to write your first entry →</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-4">
          <button onClick={() => step > 1 ? setStep(s => s - 1) : navigate('/auth')}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-purple-700 transition-colors font-medium">
            <ChevronLeft size={16} /> Back
          </button>
          <button onClick={handleNext} disabled={!canProceed()}
            className={`flex items-center gap-2 px-8 py-3.5 rounded-full gradient-bg text-white font-semibold text-sm transition-all ${
              canProceed() ? 'hover:opacity-90 hover:shadow-lg hover:shadow-purple-200' : 'opacity-40 cursor-not-allowed'
            }`}>
            {step === totalSteps ? 'Start journaling' : 'Continue'} <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
