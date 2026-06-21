import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Mic, MicOff, AlignLeft, Search, Calendar,
  Smile, User, BarChart2, Edit3, Trash2, Volume2, Sparkles,
  LogOut, X, Check, Loader, ChevronLeft, ChevronRight, Wand2, Pencil, Save, Palette, ChevronDown
} from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import {
  enhanceEntry, getMoodFromEntry, getAIReflection,
  generateJournalPrompt, generateEntry, polishTranscript, transcribeAudio, addEmojisToText
} from '../lib/groq'

interface Entry {
  id: string; title: string; content: string; mood: string
  reflection: string; date: string; time: string; tags: string[]; dateObj?: string
}

const MOOD_COLORS: Record<string, string> = {
  Joyful: '#eab308', Relaxed: '#60a5fa', Productive: '#22c55e',
  Anxious: '#f97316', Sad: '#3b82f6', Excited: '#ec4899', Neutral: '#6b7280',
}
const MOODS = ['All Moods', 'Joyful', 'Relaxed', 'Productive', 'Anxious', 'Sad', 'Excited']

const INTERESTS_LIST = [
  { id: 'tech', emoji: '💻', label: 'Technology' }, { id: 'gaming', emoji: '🎮', label: 'Gaming' },
  { id: 'nature', emoji: '🌿', label: 'Nature' }, { id: 'reading', emoji: '📚', label: 'Reading' },
  { id: 'music', emoji: '🎵', label: 'Music' }, { id: 'travel', emoji: '✈️', label: 'Travel' },
  { id: 'fitness', emoji: '💪', label: 'Fitness' }, { id: 'photography', emoji: '📷', label: 'Photography' },
  { id: 'mindfulness', emoji: '🧘', label: 'Mindfulness' }, { id: 'ai', emoji: '🤖', label: 'AI & Future' },
  { id: 'art', emoji: '🎨', label: 'Art & Design' }, { id: 'cooking', emoji: '🍳', label: 'Cooking' },
]

type TP = {
  bg: string; card: string; border: string; accent: string
  accentDim: string; grad: string; text: string; muted: string; scrollThumb: string
}

// All 10 user-selectable themes with full visual palettes
const THEME_VISUALS: Record<string, TP & { emoji: string }> = {
  'Sakura Garden':  { emoji:'🌸', bg:'#130810', card:'#200e1c', border:'rgba(251,113,133,0.3)', accent:'#fb7185', accentDim:'rgba(251,113,133,0.15)', grad:'linear-gradient(135deg,#be185d,#fb7185)', text:'#fff1f2', muted:'#fda4af', scrollThumb:'#f43f5e' },
  'Cozy Café':      { emoji:'☕', bg:'#160d05', card:'#241507', border:'rgba(217,119,6,0.35)',  accent:'#d97706', accentDim:'rgba(217,119,6,0.18)',  grad:'linear-gradient(135deg,#92400e,#d97706)', text:'#fef3c7', muted:'#fbbf24', scrollThumb:'#d97706' },
  'Study Desk':     { emoji:'📚', bg:'#0e0c07', card:'#1c1810', border:'rgba(202,138,4,0.3)',   accent:'#ca8a04', accentDim:'rgba(202,138,4,0.15)',  grad:'linear-gradient(135deg,#78350f,#ca8a04)', text:'#fefce8', muted:'#d4a72c', scrollThumb:'#ca8a04' },
  'Galaxy Dreams':  { emoji:'🌌', bg:'#03001a', card:'#07002c', border:'rgba(139,92,246,0.4)',  accent:'#a78bfa', accentDim:'rgba(139,92,246,0.18)', grad:'linear-gradient(135deg,#4c1d95,#7c3aed,#c026d3)', text:'#ede9fe', muted:'#c4b5fd', scrollThumb:'#8b5cf6' },
  'Cyberpunk Neon': { emoji:'🎮', bg:'#000d0a', card:'#001a14', border:'rgba(0,255,200,0.28)', accent:'#00ffc8', accentDim:'rgba(0,255,200,0.12)', grad:'linear-gradient(135deg,#0d9488,#00ffc8)', text:'#ccfff8', muted:'#5fffd8', scrollThumb:'#00ffc8' },
  'Forest Retreat': { emoji:'🍃', bg:'#031206', card:'#051c0a', border:'rgba(34,197,94,0.3)',   accent:'#4ade80', accentDim:'rgba(34,197,94,0.15)',  grad:'linear-gradient(135deg,#14532d,#22c55e)', text:'#dcfce7', muted:'#86efac', scrollThumb:'#22c55e' },
  'Rainy Day':      { emoji:'🌧️', bg:'#04080f', card:'#08142a', border:'rgba(96,165,250,0.3)',  accent:'#60a5fa', accentDim:'rgba(96,165,250,0.15)', grad:'linear-gradient(135deg,#1e3a8a,#3b82f6)', text:'#dbeafe', muted:'#93c5fd', scrollThumb:'#60a5fa' },
  'Minimal White':  { emoji:'✨', bg:'#080808', card:'#111111', border:'rgba(248,250,252,0.15)',accent:'#f8fafc', accentDim:'rgba(248,250,252,0.08)', grad:'linear-gradient(135deg,#475569,#e2e8f0)', text:'#f8fafc', muted:'#94a3b8', scrollThumb:'#64748b' },
  'Midnight Black': { emoji:'🌙', bg:'#000000', card:'#090909', border:'rgba(212,175,55,0.3)',  accent:'#d4af37', accentDim:'rgba(212,175,55,0.12)', grad:'linear-gradient(135deg,#44403c,#d4af37)', text:'#fef9e7', muted:'#d4af37', scrollThumb:'#d4af37' },
  'Artist Studio':  { emoji:'🎨', bg:'#0a0010', card:'#140018', border:'rgba(217,70,239,0.3)',  accent:'#d946ef', accentDim:'rgba(217,70,239,0.15)', grad:'linear-gradient(135deg,#7c3aed,#d946ef,#f43f5e)', text:'#fdf4ff', muted:'#e879f9', scrollThumb:'#c026d3' },
}

const DEFAULT_THEME = THEME_VISUALS['Cozy Café']


const DAY_NAMES   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

const THEMES_PICKER = [
  { id:'Sakura Garden',  emoji:'🌸', vibe:'Soft & dreamy',     grad:'linear-gradient(135deg,#be185d,#fb7185,#fda4af)' },
  { id:'Cozy Café',      emoji:'☕', vibe:'Warm & inviting',    grad:'linear-gradient(135deg,#92400e,#d97706,#fbbf24)' },
  { id:'Study Desk',     emoji:'📚', vibe:'Focused & warm',     grad:'linear-gradient(135deg,#78350f,#ca8a04,#fde68a)' },
  { id:'Galaxy Dreams',  emoji:'🌌', vibe:'Deep & cosmic',      grad:'linear-gradient(135deg,#1e1b4b,#7c3aed,#c026d3)' },
  { id:'Cyberpunk Neon', emoji:'🎮', vibe:'Electric & bold',    grad:'linear-gradient(135deg,#0d9488,#00ffc8,#b000ff)' },
  { id:'Forest Retreat', emoji:'🍃', vibe:'Fresh & grounded',   grad:'linear-gradient(135deg,#14532d,#22c55e,#86efac)' },
  { id:'Rainy Day',      emoji:'🌧️', vibe:'Calm & moody',       grad:'linear-gradient(135deg,#1e3a8a,#3b82f6,#93c5fd)' },
  { id:'Minimal White',  emoji:'✨', vibe:'Clean & pure',        grad:'linear-gradient(135deg,#334155,#94a3b8,#e2e8f0)' },
  { id:'Midnight Black', emoji:'🌙', vibe:'Dark & elegant',     grad:'linear-gradient(135deg,#1c1917,#78716c,#d4af37)' },
  { id:'Artist Studio',  emoji:'🎨', vibe:'Vibrant & creative', grad:'linear-gradient(135deg,#7c3aed,#d946ef,#f43f5e)' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser]   = useLocalStorage<any>('mydiary_user', null)
  const [prefs, setPrefs] = useLocalStorage<any>('mydiary_prefs', {})
  const [entries, setEntries] = useLocalStorage<Entry[]>('mydiary_entries', [])

  const [recording, setRecording]       = useState(false)
  const [rawTranscript, setRawTranscript] = useState('')
  const [polishedText, setPolishedText]   = useState('')
  const [polishing, setPolishing]         = useState(false)
  const [textEntry, setTextEntry]         = useState('')
  const [entryTitle, setEntryTitle]       = useState('')
  const [showTextEditor, setShowTextEditor] = useState(false)
  const [enhancing, setEnhancing]   = useState(false)
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading]       = useState(false)

  const [activeNav, setActiveNav]       = useState('journal')
  const [searchQuery, setSearchQuery]   = useState('')
  const [moodFilter, setMoodFilter]     = useState('All Moods')
  const [aiPrompt, setAiPrompt]         = useState('')
  const [calMonth, setCalMonth]         = useState(new Date())
  const [calSelectedDate, setCalSelectedDate] = useState('')

  const [editingProfile, setEditingProfile] = useState(false)
  const [editName, setEditName]             = useState('')
  const [editInterests, setEditInterests]   = useState<string[]>([])
  const [showThemePicker, setShowThemePicker] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef   = useRef<Blob[]>([])

  const today    = new Date()
  const localDateStr = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  const dateStr  = `${DAY_NAMES[today.getDay()]}, ${MONTH_NAMES[today.getMonth()]} ${today.getDate()}`
  const dayCount = entries.length + 2
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 17 ? 'Good afternoon' : 'Good evening'

  // Theme from prefs — user's explicit selection
  const themeName  = (prefs?.theme as string) || 'Cozy Café'
  const themeData  = THEME_VISUALS[themeName] ?? DEFAULT_THEME
  const t: TP      = themeData

  const productivityVibe = entries.length > 0
    ? Math.round(entries.filter(e => ['Productive','Joyful','Excited'].includes(e.mood)).length / entries.length * 100)
    : 50

  useEffect(() => {
    if (prefs?.interests?.length && prefs?.goals?.length) {
      generateJournalPrompt(prefs.interests, prefs.goals).then(setAiPrompt)
    } else {
      setAiPrompt('Click record and start talking about your day.')
    }
  }, [])

  // Sync theme background to body so there's no white/light bleed
  useEffect(() => {
    document.body.style.background = t.bg
    document.documentElement.style.background = t.bg
    return () => {
      document.body.style.background = ''
      document.documentElement.style.background = ''
    }
  }, [t.bg])

  // ── Voice (Whisper via Groq) ────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      audioChunksRef.current = []

      // Prefer webm/opus; fall back to whatever the browser supports
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : ''

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      recorder.ondataavailable = e => { if (e.data.size > 0) audioChunksRef.current.push(e.data) }
      recorder.start(250)
      mediaRecorderRef.current = recorder
      setRecording(true); setPolishedText(''); setRawTranscript('')
    } catch {
      alert('Microphone access denied. Please allow microphone permission and try again.')
    }
  }

  const stopRecording = async () => {
    const recorder = mediaRecorderRef.current
    if (!recorder) return

    await new Promise<void>(resolve => {
      recorder.onstop = () => resolve()
      recorder.stop()
      recorder.stream.getTracks().forEach(t => t.stop())
    })
    mediaRecorderRef.current = null
    setRecording(false)

    if (audioChunksRef.current.length === 0) return

    setPolishing(true)
    try {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
      const raw = await transcribeAudio(audioBlob)
      setRawTranscript(raw)
      if (raw.trim()) {
        // Step 1: fix grammar
        const grammarFixed = await polishTranscript(raw, prefs?.interests || [])
        // Step 2: add emojis
        const withEmojis = await addEmojisToText(grammarFixed)
        setPolishedText(withEmojis)
      }
    } finally {
      setPolishing(false)
    }
  }

  // ── Entry creation ──────────────────────────────────────
  const handleGenerateEntry = async () => {
    const source = polishedText || textEntry || rawTranscript
    if (!source.trim()) return
    setGenerating(true)
    try {
      const { title, content } = await generateEntry(source, prefs?.interests || [], themeName)
      const [mood, reflection] = await Promise.all([getMoodFromEntry(content), getAIReflection(content)])
      const now = new Date()
      setEntries([{ id: Date.now().toString(), title, content, mood, reflection,
        date: `${DAY_NAMES[now.getDay()]}, ${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`,
        time: now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' }),
        tags: prefs?.interests?.slice(0,2) || [], dateObj: localDateStr(now),
      }, ...entries])
      setRawTranscript(''); setPolishedText(''); setTextEntry(''); setEntryTitle(''); setShowTextEditor(false)
    } finally { setGenerating(false) }
  }

  const handleSaveEntry = async () => {
    const content = textEntry.trim(); if (!content) return
    setLoading(true)
    try {
      const [mood, reflection] = await Promise.all([getMoodFromEntry(content), getAIReflection(content)])
      const now = new Date()
      setEntries([{ id: Date.now().toString(), title: entryTitle || content.split(' ').slice(0,5).join(' ')+'...', content, mood, reflection,
        date: `${DAY_NAMES[now.getDay()]}, ${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`,
        time: now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' }),
        tags: prefs?.interests?.slice(0,2) || [], dateObj: localDateStr(now),
      }, ...entries])
      setTextEntry(''); setEntryTitle(''); setShowTextEditor(false)
    } finally { setLoading(false) }
  }

  const handleEnhance = async () => {
    if (!textEntry.trim()) return
    setEnhancing(true)
    try { setTextEntry(await enhanceEntry(textEntry)) } finally { setEnhancing(false) }
  }

  const deleteEntry = (id: string) => setEntries(entries.filter(e => e.id !== id))

  const filteredEntries = entries.filter(e =>
    (moodFilter === 'All Moods' || e.mood === moodFilter) &&
    (!searchQuery || e.title.toLowerCase().includes(searchQuery.toLowerCase()) || e.content.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // ── Calendar ────────────────────────────────────────────
  const calYear = calMonth.getFullYear(), calMonthIdx = calMonth.getMonth()
  const firstDay = new Date(calYear, calMonthIdx, 1).getDay()
  const daysInMonth = new Date(calYear, calMonthIdx + 1, 0).getDate()
  const entryDates = new Set(entries.map(e => e.dateObj).filter(Boolean))

  // ── Mood stats ──────────────────────────────────────────
  const moodCounts: Record<string,number> = {}
  entries.forEach(e => { moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1 })
  const maxMoodCount = Math.max(1, ...Object.values(moodCounts))
  const totalWords = entries.reduce((s,e) => s + e.content.split(/\s+/).length, 0)

  // ── Shared style helpers ────────────────────────────────
  const gradBtn: React.CSSProperties = { background: t.grad, color:'#fff' }
  const dimBtn:  React.CSSProperties = { background: t.accentDim, border:`1px solid ${t.border}`, color: t.muted }
  const cardS:   React.CSSProperties = { background: t.card, border:`1px solid ${t.border}` }

  // ── Profile edit ────────────────────────────────────────
  const openProfileEdit = () => {
    setEditName(user?.name || ''); setEditInterests(prefs?.interests || []); setEditingProfile(true)
  }
  const saveProfile = () => {
    setUser({ ...user, name: editName.trim() || user?.name })
    setPrefs({ ...prefs, interests: editInterests })
    setEditingProfile(false)
  }
  const toggleEditInterest = (id: string) =>
    setEditInterests(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  return (
    <div style={{ background: t.bg, color: t.text, fontFamily:'Inter, sans-serif' }}
      className="min-h-screen flex overflow-hidden">

      {/* ── Sidebar ── */}
      <div style={{ background:'rgba(0,0,0,0.4)', borderRight:`1px solid ${t.border}` }}
        className="w-16 flex flex-col items-center py-5 gap-5 flex-shrink-0">
        <div style={{ background: t.grad }} className="w-9 h-9 rounded-full flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4Z"/>
          </svg>
        </div>
        <div className="flex flex-col gap-3 flex-1">
          {[
            { id:'journal',  icon:<Edit3 size={18}/>,     label:'Journal' },
            { id:'calendar', icon:<Calendar size={18}/>,  label:'Calendar' },
            { id:'mood',     icon:<Smile size={18}/>,     label:'Mood' },
            { id:'stats',    icon:<BarChart2 size={18}/>, label:'Stats' },
            { id:'profile',  icon:<User size={18}/>,      label:'Profile' },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveNav(item.id)} title={item.label}
              style={activeNav === item.id ? gradBtn : { color: t.muted }}
              className="p-2.5 rounded-xl transition-all hover:opacity-80">
              {item.icon}
            </button>
          ))}
        </div>
        <button onClick={() => navigate('/')} title="Sign out"
          style={{ color: t.muted }} className="p-2.5 hover:text-red-400 transition-colors">
          <LogOut size={16}/>
        </button>
      </div>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Header */}
        <div style={{ borderBottom:`1px solid ${t.border}` }} className="px-8 pt-5 pb-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-xl font-bold">{greeting}, {user?.name} ✨</h1>
            <p style={{ color: t.muted }} className="text-sm mt-0.5">{dateStr} · Day {dayCount} 🔥</p>
          </div>
          {/* Theme badge — click to switch */}
          <button onClick={() => setShowThemePicker(true)}
            style={dimBtn}
            className="flex items-center gap-2 rounded-xl px-4 py-2 hover:opacity-80 transition-all group">
            <span className="text-base">{themeData.emoji}</span>
            <span style={{ color: t.text }} className="text-sm font-semibold">{themeName}</span>
            <ChevronDown size={13} style={{ color: t.muted }} className="group-hover:translate-y-0.5 transition-transform"/>
          </button>
        </div>

        {/* ═══════════ JOURNAL ═══════════ */}
        {activeNav === 'journal' && (
          <>
            <div style={{ borderBottom:`1px solid ${t.border}` }} className="px-8 pt-5 pb-4 flex-shrink-0">
              {!showTextEditor ? (
                <div>
                  {/* Transcript panel */}
                  {(recording || polishing || polishedText || rawTranscript) && (
                    <div style={{ background: t.accentDim, border:`1px solid ${t.border}` }}
                      className="rounded-xl px-4 py-3 mb-4 text-sm leading-relaxed">
                      {polishing ? (
                        <div style={{ color: t.muted }} className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 text-xs italic">
                            <Wand2 size={12} className="animate-spin" />
                            {!rawTranscript ? 'Transcribing with Whisper…' : 'Fixing grammar &amp; adding emojis…'}
                          </div>
                          {rawTranscript && (
                            <p className="text-xs opacity-50 italic">{rawTranscript}</p>
                          )}
                        </div>
                      ) : polishedText ? (
                        <>
                          <div style={{ color: t.muted }} className="text-[10px] uppercase tracking-wider font-semibold mb-1.5 flex items-center gap-1.5">
                            <Wand2 size={10}/> Transcribed &amp; polished ✨
                          </div>
                          <p style={{ color: t.text }}>{polishedText}</p>
                        </>
                      ) : recording ? (
                        <div className="flex items-center gap-2 text-xs" style={{ color: t.muted }}>
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block"/>
                          Recording… speak naturally, tap stop when done
                        </div>
                      ) : rawTranscript ? (
                        <>
                          <div style={{ color: t.muted }} className="text-[10px] uppercase tracking-wider font-semibold mb-1.5 flex items-center gap-1.5">
                            <Mic size={10}/> Raw transcript
                          </div>
                          <p style={{ color: t.muted }} className="italic">{rawTranscript}</p>
                        </>
                      ) : null}
                    </div>
                  )}

                  {!recording && !polishedText && !rawTranscript && (
                    <p style={{ color: t.muted }} className="text-sm text-center mb-4">{aiPrompt}</p>
                  )}

                  <div className="flex flex-col items-center gap-2">
                    <button onClick={recording ? stopRecording : startRecording}
                      style={recording ? { background:'#ef4444' } : gradBtn}
                      className="relative w-14 h-14 rounded-full flex items-center justify-center transition-all hover:opacity-90">
                      {recording ? (
                        <><MicOff size={20} color="#fff"/>
                          <div className="absolute inset-0 rounded-full bg-red-500 opacity-30 animate-ping"/></>
                      ) : <Mic size={20} color="#fff"/>}
                    </button>
                    <p style={{ color: t.muted }} className="text-xs">
                      {recording ? 'Tap to stop — will auto-fix grammar' : 'Tap to start recording'}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-3 mt-3">
                    <button onClick={handleGenerateEntry}
                      disabled={generating || (!polishedText && !rawTranscript)}
                      style={gradBtn} className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-40 transition-all">
                      {generating ? <Loader size={14} className="animate-spin"/> : <Sparkles size={14}/>}
                      {generating ? 'Generating...' : 'Generate Entry'}
                    </button>
                    <button onClick={() => setShowTextEditor(true)} style={dimBtn}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm hover:opacity-80 transition-all">
                      <AlignLeft size={14}/> Type instead
                    </button>
                  </div>
                </div>
              ) : (
                <div style={cardS} className="rounded-2xl overflow-hidden">
                  <div style={{ borderBottom:`1px solid ${t.border}` }} className="flex items-center justify-between px-5 py-2.5">
                    <span style={{ color: t.muted }} className="text-xs font-semibold uppercase tracking-wide">New Entry</span>
                    <button onClick={() => { setShowTextEditor(false); setTextEntry(''); setEntryTitle('') }} style={{ color: t.muted }} className="hover:text-white"><X size={15}/></button>
                  </div>
                  <div className="p-5">
                    <input type="text" placeholder="Entry title (optional)" value={entryTitle} onChange={e => setEntryTitle(e.target.value)}
                      style={{ color: t.text, borderBottom:`1px solid ${t.border}` }}
                      className="w-full bg-transparent font-semibold text-base placeholder-gray-600 focus:outline-none pb-3 mb-3"/>
                    <textarea placeholder="What's on your mind today?" value={textEntry} onChange={e => setTextEntry(e.target.value)}
                      rows={4} autoFocus style={{ color: t.text }}
                      className="w-full bg-transparent text-sm leading-relaxed placeholder-gray-600 focus:outline-none resize-none"/>
                    <div style={{ borderTop:`1px solid ${t.border}` }} className="flex items-center justify-between mt-3 pt-3">
                      <button onClick={handleEnhance} disabled={!textEntry.trim() || enhancing} style={{ color: t.muted }}
                        className="flex items-center gap-1.5 text-xs disabled:opacity-40 hover:opacity-70 transition-colors">
                        {enhancing ? <Loader size={12} className="animate-spin"/> : <Sparkles size={12}/>}
                        {enhancing ? 'Enhancing...' : 'AI Enhance'}
                      </button>
                      <div className="flex gap-2">
                        <button onClick={handleGenerateEntry} disabled={generating} style={dimBtn}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs disabled:opacity-40 hover:opacity-80 transition-all">
                          {generating ? <Loader size={11} className="animate-spin"/> : <Sparkles size={11}/>} Generate
                        </button>
                        <button onClick={handleSaveEntry} disabled={!textEntry.trim() || loading} style={gradBtn}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 hover:opacity-90 transition-all">
                          {loading ? <Loader size={11} className="animate-spin"/> : <Check size={11}/>}
                          {loading ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Stats row */}
            <div style={{ borderBottom:`1px solid ${t.border}` }} className="px-8 py-2.5 flex gap-5 flex-shrink-0">
              <div className="flex items-center gap-2">
                <span>🔥</span>
                <div>
                  <div style={{ color: t.muted }} className="text-[10px] uppercase tracking-wider font-semibold">Streak</div>
                  <div className="text-sm font-bold">{dayCount} Days</div>
                </div>
              </div>
              <div style={{ background: t.border }} className="w-px"/>
              <div className="flex items-center gap-2">
                <BarChart2 size={14} style={{ color: t.muted }}/>
                <div>
                  <div style={{ color: t.muted }} className="text-[10px] uppercase tracking-wider font-semibold">Productivity Vibe</div>
                  <div className="text-sm font-bold">{productivityVibe}%</div>
                </div>
              </div>
              {aiPrompt && <>
                <div style={{ background: t.border }} className="w-px"/>
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Sparkles size={13} style={{ color: t.muted }} className="flex-shrink-0"/>
                  <p style={{ color: t.muted }} className="text-xs truncate">{aiPrompt}</p>
                </div>
              </>}
            </div>

            {/* Search + Mood */}
            <div className="px-8 pt-3 pb-2 space-y-2 flex-shrink-0">
              <div style={cardS} className="flex items-center gap-3 rounded-xl px-4 py-2.5">
                <Search size={14} style={{ color: t.muted }}/>
                <input type="text" placeholder="Search memories by keywords, titles, tags..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  style={{ color: t.text }} className="flex-1 bg-transparent text-sm placeholder-gray-600 focus:outline-none"/>
                {searchQuery && <button onClick={() => setSearchQuery('')} style={{ color: t.muted }}><X size={13}/></button>}
              </div>
              <div className="flex gap-2 flex-wrap">
                {MOODS.map(m => (
                  <button key={m} onClick={() => setMoodFilter(m)}
                    style={moodFilter === m ? gradBtn : dimBtn}
                    className="px-3 py-1 rounded-full text-xs font-medium hover:opacity-80 transition-all">{m}</button>
                ))}
              </div>
            </div>

            {/* Entries */}
            <div className="flex-1 overflow-y-auto px-8 py-3 space-y-3"
              style={{ scrollbarWidth:'thin', scrollbarColor:`${t.scrollThumb} ${t.card}` }}>
              {filteredEntries.length === 0 ? (
                <div className="text-center py-16" style={{ color: t.muted }}>
                  <Edit3 size={32} className="mx-auto mb-3 opacity-30"/>
                  <p className="text-sm">No entries yet. Start recording!</p>
                </div>
              ) : filteredEntries.map(entry => (
                <div key={entry.id} style={cardS} className="rounded-2xl overflow-hidden transition-all hover:-translate-y-0.5"
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 6px 24px ${t.accentDim}`)}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
                  <div style={{ borderBottom:`1px solid ${t.border}` }} className="flex items-center gap-3 px-5 py-2.5">
                    <span style={{ background: MOOD_COLORS[entry.mood]||'#666', color:'#fff' }}
                      className="text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">{entry.mood}</span>
                    <span style={{ color: t.muted }} className="text-xs">{entry.date}</span>
                    <span style={{ color: t.border }}>•</span>
                    <span style={{ color: t.muted }} className="text-xs">{entry.time}</span>
                    <div className="flex-1"/>
                    <button style={{ color: t.muted }} className="p-1 hover:opacity-70"><Volume2 size={13}/></button>
                    <button style={{ color: t.muted }} className="p-1 hover:opacity-70"><Edit3 size={13}/></button>
                    <button onClick={() => deleteEntry(entry.id)} style={{ color: t.muted }} className="p-1 hover:text-red-400 transition-colors"><Trash2 size={13}/></button>
                  </div>
                  <div className="px-5 py-3.5">
                    <h2 className="text-base font-bold mb-1.5">{entry.title}</h2>
                    <p style={{ color: t.muted }} className="text-sm leading-relaxed line-clamp-3">{entry.content}</p>
                    {entry.reflection && <div style={{ color: t.muted }} className="mt-2 text-xs italic">{entry.reflection}</div>}
                    {entry.tags.length > 0 && (
                      <div className="flex gap-2 mt-2.5 flex-wrap">
                        {entry.tags.map(tag => (
                          <span key={tag} style={{ background: t.accentDim, color: t.muted }} className="text-xs px-2 py-0.5 rounded-full">#{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ═══════════ CALENDAR ═══════════ */}
        {activeNav === 'calendar' && (
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <div style={cardS} className="rounded-2xl p-6 mb-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold">{MONTH_NAMES[calMonthIdx]} {calYear}</h2>
                <div className="flex gap-2">
                  <button onClick={() => setCalMonth(new Date(calYear, calMonthIdx-1))} style={dimBtn} className="p-2 rounded-lg hover:opacity-80"><ChevronLeft size={15}/></button>
                  <button onClick={() => setCalMonth(new Date(calYear, calMonthIdx+1))} style={dimBtn} className="p-2 rounded-lg hover:opacity-80"><ChevronRight size={15}/></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 mb-1">
                {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                  <div key={d} style={{ color: t.muted }} className="text-center text-xs font-semibold py-1">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array(firstDay).fill(null).map((_,i) => <div key={`e${i}`}/>)}
                {Array(daysInMonth).fill(null).map((_,i) => {
                  const day = i+1
                  const iso = `${calYear}-${String(calMonthIdx+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
                  const hasEntry = entryDates.has(iso)
                  const isToday = iso === localDateStr(today)
                  const isSelected = iso === calSelectedDate
                  return (
                    <button key={day} onClick={() => setCalSelectedDate(isSelected ? '' : iso)}
                      style={{
                        background: isToday ? t.grad : isSelected ? t.accentDim : 'transparent',
                        border: `1px solid ${isToday ? 'transparent' : hasEntry || isSelected ? t.accent : t.border}`,
                        color: isToday ? '#fff' : hasEntry ? t.accent : t.muted,
                      }}
                      className="aspect-square rounded-lg text-xs font-medium flex flex-col items-center justify-center transition-all hover:opacity-80">
                      {day}
                      {hasEntry && !isToday && <span className="w-1 h-1 rounded-full mt-0.5" style={{ background: t.accent }}/>}
                    </button>
                  )
                })}
              </div>
            </div>
            {calSelectedDate ? (
              <div>
                <h3 className="text-sm font-semibold mb-3" style={{ color: t.muted }}>Entries on {calSelectedDate}</h3>
                {entries.filter(e => e.dateObj === calSelectedDate).length === 0
                  ? <p style={{ color: t.muted }} className="text-sm">No entries on this day.</p>
                  : entries.filter(e => e.dateObj === calSelectedDate).map(entry => (
                    <div key={entry.id} style={cardS} className="rounded-xl p-4 mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span style={{ background: MOOD_COLORS[entry.mood], color:'#fff' }} className="text-xs px-2 py-0.5 rounded-full font-bold uppercase">{entry.mood}</span>
                        <span style={{ color: t.muted }} className="text-xs">{entry.time}</span>
                      </div>
                      <h4 className="font-semibold mb-1">{entry.title}</h4>
                      <p style={{ color: t.muted }} className="text-sm line-clamp-2">{entry.content}</p>
                    </div>
                  ))}
              </div>
            ) : <p style={{ color: t.muted }} className="text-xs text-center">Tap a highlighted date to see entries from that day</p>}
          </div>
        )}

        {/* ═══════════ MOOD ═══════════ */}
        {activeNav === 'mood' && (
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <h2 className="text-lg font-bold mb-1">Mood Overview</h2>
            <p style={{ color: t.muted }} className="text-sm mb-5">Your emotional patterns across all entries.</p>
            <div style={cardS} className="rounded-2xl p-6 mb-5">
              <div className="space-y-4">
                {Object.entries(MOOD_COLORS).map(([mood, color]) => {
                  const count = moodCounts[mood] || 0
                  const pct = Math.round(count / Math.max(1, entries.length) * 100)
                  return (
                    <div key={mood}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium">{mood}</span>
                        <span style={{ color: t.muted }} className="text-xs">{count} entries · {pct}%</span>
                      </div>
                      <div style={{ background: t.accentDim }} className="h-2.5 rounded-full overflow-hidden">
                        <div style={{ width:`${(count/maxMoodCount)*100}%`, background: color }} className="h-full rounded-full transition-all duration-700"/>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: t.muted }}>Mood stream</h3>
            <div className="flex gap-2 flex-wrap">
              {entries.length === 0
                ? <p style={{ color: t.muted }} className="text-sm">Write some entries to see your mood stream.</p>
                : entries.slice(0,24).map(e => (
                  <div key={e.id} title={`${e.mood} · ${e.date}`}
                    style={{ background: MOOD_COLORS[e.mood]||'#666' }}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white font-bold">
                    {e.mood.slice(0,1)}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ═══════════ STATS ═══════════ */}
        {activeNav === 'stats' && (
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <h2 className="text-lg font-bold mb-1">Your Stats</h2>
            <p style={{ color: t.muted }} className="text-sm mb-5">Everything you've accomplished so far.</p>
            <div className="grid grid-cols-2 gap-4 mb-5">
              {[
                { label:'Total Entries',     value: entries.length,              emoji:'📖' },
                { label:'Day Streak',         value:`${dayCount} days`,           emoji:'🔥' },
                { label:'Words Written',      value: totalWords.toLocaleString(), emoji:'✍️' },
                { label:'Productivity Vibe',  value:`${productivityVibe}%`,       emoji:'⚡' },
                { label:'Moods Tracked',      value: Object.keys(moodCounts).length, emoji:'🎭' },
                { label:'Interests',          value: prefs?.interests?.length||0, emoji:'💡' },
              ].map(s => (
                <div key={s.label} style={cardS} className="rounded-2xl p-5">
                  <div className="text-2xl mb-2">{s.emoji}</div>
                  <div className="text-2xl font-bold mb-1">{s.value}</div>
                  <div style={{ color: t.muted }} className="text-xs font-medium uppercase tracking-wide">{s.label}</div>
                </div>
              ))}
            </div>
            {Object.keys(moodCounts).length > 0 && (() => {
              const top = Object.entries(moodCounts).sort((a,b) => b[1]-a[1])[0]
              return (
                <div style={{ background: t.accentDim, border:`1px solid ${t.border}` }} className="rounded-2xl p-5">
                  <p style={{ color: t.muted }} className="text-xs uppercase tracking-wide font-semibold mb-2">Most frequent mood</p>
                  <div className="flex items-center gap-3">
                    <span style={{ background: MOOD_COLORS[top[0]], color:'#fff' }} className="px-3 py-1 rounded-full text-sm font-bold uppercase">{top[0]}</span>
                    <span style={{ color: t.muted }} className="text-sm">{top[1]} entries ({Math.round(top[1]/entries.length*100)}%)</span>
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* ═══════════ PROFILE ═══════════ */}
        {activeNav === 'profile' && (
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Your Profile</h2>
              {!editingProfile ? (
                <button onClick={openProfileEdit} style={dimBtn} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm hover:opacity-80 transition-all">
                  <Pencil size={13}/> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => setEditingProfile(false)} style={dimBtn} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:opacity-80"><X size={13}/> Cancel</button>
                  <button onClick={saveProfile} style={gradBtn} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90"><Save size={13}/> Save</button>
                </div>
              )}
            </div>

            {/* Avatar + name */}
            <div style={cardS} className="rounded-2xl p-5 mb-4 flex items-center gap-5">
              <div style={{ background: t.grad }} className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                {(editingProfile ? editName : user?.name)?.slice(0,1)?.toUpperCase() || '?'}
              </div>
              <div className="flex-1">
                {editingProfile ? (
                  <input value={editName} onChange={e => setEditName(e.target.value)}
                    style={{ color: t.text, borderBottom:`1px solid ${t.border}`, background:'transparent' }}
                    className="text-xl font-bold w-full focus:outline-none pb-1 mb-1" placeholder="Your name"/>
                ) : (
                  <h3 className="text-xl font-bold">{user?.name}</h3>
                )}
                <p style={{ color: t.muted }} className="text-sm">{prefs?.ageGroup || 'Journaler'}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span style={gradBtn} className="text-xs px-2.5 py-1 rounded-full font-medium">
                    {themeData.emoji} {themeName}
                  </span>
                </div>
              </div>
            </div>

            {/* Interests */}
            <div style={cardS} className="rounded-2xl p-5 mb-4">
              <h4 style={{ color: t.muted }} className="text-xs uppercase tracking-wide font-semibold mb-3">
                {editingProfile ? 'Edit Interests' : 'Your Interests'}
              </h4>
              <div className="flex flex-wrap gap-2">
                {INTERESTS_LIST.map(item => {
                  const isActive = editingProfile ? editInterests.includes(item.id) : (prefs?.interests||[]).includes(item.id)
                  if (!editingProfile && !isActive) return null
                  return (
                    <button key={item.id} onClick={editingProfile ? () => toggleEditInterest(item.id) : undefined}
                      style={isActive ? gradBtn : dimBtn}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${editingProfile ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}>
                      {item.emoji} {item.label}
                      {editingProfile && isActive && <Check size={11} className="ml-0.5"/>}
                    </button>
                  )
                })}
                {!editingProfile && !prefs?.interests?.length && (
                  <p style={{ color: t.muted }} className="text-sm">No interests set. Click Edit Profile to add some.</p>
                )}
              </div>
            </div>

            {/* Goals */}
            {prefs?.goals?.length > 0 && (
              <div style={cardS} className="rounded-2xl p-5 mb-4">
                <h4 style={{ color: t.muted }} className="text-xs uppercase tracking-wide font-semibold mb-3">Journaling Goals</h4>
                <div className="space-y-2">
                  {prefs.goals.map((g: string) => (
                    <div key={g} className="flex items-center gap-2.5">
                      <div style={{ background: t.grad }} className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"><Check size={9} color="#fff"/></div>
                      <span className="text-sm">{g}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active theme */}
            <div style={cardS} className="rounded-2xl p-5">
              <h4 style={{ color: t.muted }} className="text-xs uppercase tracking-wide font-semibold mb-3">Active Theme</h4>
              <div className="flex items-center gap-3">
                <div style={{ background: t.grad }} className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl">{themeData.emoji}</div>
                <div>
                  <span className="text-sm font-bold">{themeName}</span>
                  <p style={{ color: t.muted }} className="text-xs mt-0.5">Selected during onboarding</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ═══════════ THEME PICKER MODAL ═══════════ */}
      {showThemePicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background:'rgba(0,0,0,0.7)', backdropFilter:'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowThemePicker(false) }}>
          <div style={{ background: t.card, border:`1px solid ${t.border}`, maxHeight:'90vh' }}
            className="w-full max-w-lg mx-4 rounded-3xl overflow-hidden flex flex-col shadow-2xl">

            {/* Modal header */}
            <div style={{ borderBottom:`1px solid ${t.border}` }} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Palette size={18} style={{ color: t.accent }}/>
                <span className="font-bold text-base">Choose Theme</span>
              </div>
              <button onClick={() => setShowThemePicker(false)} style={{ color: t.muted }}
                className="p-1.5 rounded-lg hover:opacity-70 transition-opacity"><X size={16}/></button>
            </div>

            {/* Theme grid */}
            <div className="overflow-y-auto p-5" style={{ scrollbarWidth:'thin', scrollbarColor:`${t.scrollThumb} ${t.card}` }}>
              <div className="grid grid-cols-2 gap-3">
                {THEMES_PICKER.map(th => {
                  const isActive = themeName === th.id
                  return (
                    <button key={th.id}
                      onClick={() => { setPrefs({ ...prefs, theme: th.id }); setShowThemePicker(false) }}
                      style={{
                        background: isActive ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)',
                        border: `2px solid ${isActive ? t.accent : t.border}`,
                        boxShadow: isActive ? `0 0 16px ${t.accentDim}` : 'none',
                      }}
                      className="flex items-center gap-3 p-3.5 rounded-2xl text-left transition-all hover:scale-[1.02] active:scale-[0.98]">
                      {/* Gradient swatch */}
                      <div className="w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center text-xl relative overflow-hidden"
                        style={{ background: th.grad }}>
                        <span className="relative z-10 drop-shadow">{th.emoji}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div style={{ color: t.text }} className="text-sm font-bold leading-tight truncate">{th.id}</div>
                        <div style={{ color: t.muted }} className="text-xs mt-0.5">{th.vibe}</div>
                      </div>
                      {isActive && (
                        <div style={{ background: t.grad }} className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                          <Check size={11} color="#fff"/>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Live preview strip */}
            <div style={{ borderTop:`1px solid ${t.border}`, background: t.accentDim }} className="px-6 py-3 flex items-center gap-3">
              <div style={{ background: t.grad }} className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0">
                {themeData.emoji}
              </div>
              <div className="flex-1">
                <span style={{ color: t.muted }} className="text-xs">Active: </span>
                <span style={{ color: t.text }} className="text-xs font-semibold">{themeName}</span>
              </div>
              <span style={{ color: t.muted }} className="text-xs italic">Dashboard updates instantly</span>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
