import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Moon, Sun, ArrowRight, Play, Sparkles, Mic, Brain, Target, Palette, Star, Check } from 'lucide-react'

export default function Landing() {
  const navigate = useNavigate()
  const [dark, setDark] = useState(false)

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-[#f0eeff] via-[#f5f0ff] to-[#ffe9f5] font-sans">
        {/* Navbar */}
        <nav className="sticky top-0 z-50 glass border-b border-white/60">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4Z" />
                </svg>
              </div>
              <span className="font-semibold text-gray-900 text-lg">MyDiary</span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              {['Features', 'How it Works', 'Testimonials', 'Pricing'].map(item => (
                <a key={item} href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                  className="text-sm text-gray-600 hover:text-purple-700 transition-colors font-medium">
                  {item}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => setDark(!dark)} className="p-2 text-gray-500 hover:text-purple-600 transition-colors">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button onClick={() => navigate('/auth?tab=signin')} className="text-sm font-medium text-gray-700 hover:text-purple-700 transition-colors">
               Sign in
               </button>
              <button onClick={() => navigate('/auth?tab=signup')}
                className="px-5 py-2 rounded-full gradient-bg text-white text-sm font-semibold hover:opacity-90 transition-all hover:shadow-lg hover:shadow-purple-200 flex items-center gap-1.5">
                Get Started <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <section className="max-w-7xl mx-auto px-6 pt-20 pb-28 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 border border-purple-200 text-purple-700 text-sm font-medium mb-8">
              <Sparkles size={14} />
              Introducing AI-powered journaling
            </div>

            <h1 className="text-6xl font-bold text-gray-900 leading-tight mb-6">
              Your thoughts,<br />
              <span className="font-serif italic gradient-text">beautifully</span><br />
              remembered
            </h1>

            <p className="text-lg text-gray-500 leading-relaxed mb-10 max-w-md">
              AI-powered journaling that understands you. Write, speak, or think—MyDiary captures your story with the care it deserves.
            </p>

            <div className="flex items-center gap-4 mb-16">
              <button onClick={() => navigate('/auth?tab=signup')}
                className="px-8 py-4 rounded-full gradient-bg text-white font-semibold text-base hover:opacity-90 transition-all hover:shadow-xl hover:shadow-purple-300 hover:-translate-y-0.5">
                Start journaling free
              </button>
              <button className="flex items-center gap-2.5 px-6 py-4 rounded-full bg-white/70 border border-white text-gray-700 font-medium text-sm hover:bg-white transition-all">
                <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                  <Play size={10} className="text-gray-600 ml-0.5" />
                </div>
                Watch 60s demo
              </button>
            </div>

            <div className="flex items-center gap-10">
              {[['47k+', 'Active journals'], ['2.1M+', 'Entries written'], ['4.9★', 'App Store']].map(([n, l]) => (
                <div key={l}>
                  <div className="text-2xl font-bold text-gray-900">{n}</div>
                  <div className="text-sm text-gray-500 mt-0.5">{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero card mockup */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-3xl blur-3xl scale-110" />
            <div className="relative glass rounded-3xl p-6 shadow-2xl shadow-purple-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-white text-sm font-bold">A</div>
                <div>
                  <div className="text-sm font-semibold text-gray-800">Good morning, Alex ✨</div>
                  <div className="text-xs text-gray-500">Wednesday, June 18 · Day 23 🔥</div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 mb-4 text-xs text-gray-400 min-h-[60px]">
                Today's Entry
                <div className="mt-2 space-y-1.5">
                  <div className="h-2 bg-gray-200 rounded-full w-4/5" />
                  <div className="h-2 bg-purple-200 rounded-full w-3/5" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4 text-center">
                {[['23', '🔥', 'Streak'], ['147', '📓', 'Entries'], ['7.8', '🌈', 'Mood']].map(([v, icon, l]) => (
                  <div key={l}>
                    <div className="text-lg font-bold text-gray-800">{v}</div>
                    <div className="text-xs text-gray-400">{icon} {l}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <button className="flex-1 py-2.5 rounded-xl gradient-bg text-white text-sm font-semibold">New Entry</button>
                <button className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium flex items-center justify-center gap-1.5">
                  <Mic size={13} /> Voice
                </button>
              </div>
            </div>

            <div className="absolute -top-4 -right-4 glass rounded-2xl px-4 py-2.5 shadow-lg">
              <div className="flex items-center gap-2">
                <span className="text-orange-500 text-lg">🔥</span>
                <div>
                  <div className="text-xs font-bold text-gray-800">23-day streak!</div>
                  <div className="text-xs text-gray-400">Keep it up</div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -left-4 glass rounded-2xl px-4 py-2.5 shadow-lg">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                  <Sparkles size={12} className="text-purple-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-800">AI enhanced</div>
                  <div className="text-xs text-gray-400">Entry polished</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <div className="inline-flex px-4 py-1 rounded-full bg-purple-100 text-purple-700 text-sm font-medium mb-4">Features</div>
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              Journaling, <span className="font-serif italic gradient-text">reimagined</span>
            </h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Everything you need to build a meaningful journaling habit, powered by AI that actually understands context.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {[
              {
                icon: <Sparkles size={22} className="text-white" />,
                bg: 'from-purple-500 to-violet-600',
                title: 'AI Writing Coach',
                desc: 'Your AI editor refines scattered thoughts into eloquent entries while keeping your authentic voice intact.',
              },
              {
                icon: <Mic size={22} className="text-white" />,
                bg: 'from-pink-500 to-rose-500',
                title: 'Voice to Diary',
                desc: 'Speak naturally during your commute. We transcribe, clean up, and format it into a beautiful entry.',
              },
              {
                icon: <Brain size={22} className="text-white" />,
                bg: 'from-blue-500 to-cyan-500',
                title: 'Mood Intelligence',
                desc: 'Discover emotional patterns you never noticed. Weekly and monthly mood trends visualized beautifully.',
              },
            ].map(f => (
              <div key={f.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.bg} flex items-center justify-center mb-5`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: <Target size={22} className="text-white" />,
                bg: 'from-emerald-400 to-teal-500',
                title: 'Streaks & Accountability',
                desc: 'Build a daily writing habit with gentle reminders and visual streak tracking. Celebrate your consistency.',
              },
              {
                icon: <Palette size={22} className="text-white" />,
                bg: 'from-orange-400 to-amber-500',
                title: 'Personalized Themes',
                desc: 'The app adapts its look to match your personality and interests. Cyberpunk for the techies, forest calm for the dreamers.',
              },
            ].map(f => (
              <div key={f.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all flex items-start gap-5">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.bg} flex items-center justify-center flex-shrink-0`}>
                  {f.icon}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              How it <span className="font-serif italic gradient-text">works</span>
            </h2>
            <p className="text-gray-500 text-lg">Three simple steps to transform your journaling habit</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create your profile', desc: 'Tell us about yourself in 2 minutes. We personalize everything — prompts, themes, even the AI tone.' },
              { step: '02', title: 'Write or speak', desc: 'Type freely or use voice capture. Our AI cleans it up beautifully without losing your authentic voice.' },
              { step: '03', title: 'Grow with insights', desc: 'Watch your mood patterns emerge over weeks. Get AI reflections that help you understand yourself better.' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="relative inline-flex items-center justify-center mb-6">
                  <div className="w-16 h-16 rounded-full gradient-bg opacity-10 absolute" />
                  <span className="text-4xl font-black gradient-text relative">{s.step}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              Loved by <span className="font-serif italic gradient-text">writers</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Sarah M.', role: 'Designer', quote: 'MyDiary changed how I process my day. The AI reflections are incredibly insightful — it noticed I was burning out before I did.', stars: 5 },
              { name: 'James K.', role: 'Software Engineer', quote: "The voice feature is a game changer. I record during my commute and come home to a beautifully formatted entry. I've maintained a 60-day streak!", stars: 5 },
              { name: 'Priya N.', role: 'Therapist', quote: "I recommend MyDiary to my clients. The mood tracking and AI insights are genuinely therapeutic. It's like having a journaling coach available 24/7.", stars: 5 },
            ].map(t => (
              <div key={t.name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex mb-3">
                  {Array(t.stars).fill(0).map((_, i) => (
                    <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center text-white text-sm font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{t.name}</div>
                    <div className="text-xs text-gray-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              Simple <span className="font-serif italic gradient-text">pricing</span>
            </h2>
            <p className="text-gray-500 text-lg">Start free. Upgrade when you're ready.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {[
              {
                name: 'Free',
                price: '$0',
                desc: 'Perfect for getting started',
                features: ['Unlimited text entries', 'Basic mood tracking', '7-day streak tracking', 'Mobile app access'],
                cta: 'Start free',
                highlighted: false,
              },
              {
                name: 'Pro',
                price: '$6',
                period: '/month',
                desc: 'For the dedicated journaler',
                features: ['Everything in Free', 'AI Writing Coach', 'Voice to Diary', 'Advanced mood insights', 'Personalized themes', 'Priority support'],
                cta: 'Start Pro trial',
                highlighted: true,
              },
            ].map(plan => (
              <div key={plan.name}
                className={`rounded-3xl p-8 ${plan.highlighted ? 'gradient-bg text-white shadow-2xl shadow-purple-200' : 'bg-white border border-gray-100 shadow-sm'}`}>
                <div className={`text-sm font-medium mb-2 ${plan.highlighted ? 'text-purple-200' : 'text-gray-400'}`}>{plan.name}</div>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-black">{plan.price}</span>
                  {plan.period && <span className={`text-sm mb-1 ${plan.highlighted ? 'text-purple-200' : 'text-gray-400'}`}>{plan.period}</span>}
                </div>
                <p className={`text-sm mb-8 ${plan.highlighted ? 'text-purple-200' : 'text-gray-400'}`}>{plan.desc}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${plan.highlighted ? 'bg-white/20' : 'bg-purple-100'}`}>
                        <Check size={11} className={plan.highlighted ? 'text-white' : 'text-purple-600'} />
                      </div>
                      <span className={plan.highlighted ? 'text-white' : 'text-gray-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigate('/auth?tab=signup')}
                  className={`w-full py-3.5 rounded-2xl font-semibold text-sm transition-all ${plan.highlighted ? 'bg-white text-purple-700 hover:bg-purple-50' : 'gradient-bg text-white hover:opacity-90'}`}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-6 py-16 mb-12">
          <div className="gradient-bg-animated rounded-3xl p-16 text-center text-white">
            <h2 className="text-5xl font-bold mb-4">
              Your story is worth <span className="font-serif italic">remembering</span>
            </h2>
            <p className="text-purple-100 text-lg mb-10 max-w-md mx-auto">
              Join 47,000 writers who journal daily with MyDiary. Free to start, no credit card needed.
            </p>
            <button
              onClick={() => navigate('/auth?tab=signup')}
              className="px-10 py-4 bg-white text-purple-700 rounded-2xl font-bold text-base hover:bg-purple-50 transition-all hover:shadow-xl">
              Start your free journal →
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-100 bg-white/40">
          <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full gradient-bg flex items-center justify-center">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4Z" />
                </svg>
              </div>
              <span className="font-semibold text-gray-700">MyDiary</span>
            </div>
            <p className="text-sm text-gray-400">© 2025 MyDiary. Made with ♥ for thoughtful humans.</p>
            <div className="flex items-center gap-6 text-sm text-gray-500">
              {['Privacy', 'Terms', 'Contact'].map(l => (
                <a key={l} href="#" className="hover:text-purple-600 transition-colors">{l}</a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
