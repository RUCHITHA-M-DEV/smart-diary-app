const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  if (!GROQ_API_KEY) return ''
  const formData = new FormData()
  // Whisper accepts webm, mp4, wav, etc.
  formData.append('file', audioBlob, 'recording.webm')
  formData.append('model', 'whisper-large-v3')
  formData.append('response_format', 'text')
  formData.append('language', 'en')

  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${GROQ_API_KEY}` },
    body: formData,
  })

  if (!res.ok) return ''
  return (await res.text()).trim()
}

export async function enhanceEntry(entry: string): Promise<string> {
  if (!GROQ_API_KEY) return entry

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: `You are a compassionate journaling AI assistant. Your task is to gently enhance and polish the user's journal entry while preserving their authentic voice and emotions. Make it more eloquent and expressive without changing the core meaning. Keep the enhanced entry personal and warm. Return only the enhanced entry text, nothing else.`,
        },
        {
          role: 'user',
          content: entry,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  })

  if (!res.ok) throw new Error('Groq API error')
  const data = await res.json()
  return data.choices[0]?.message?.content || entry
}

export async function getMoodFromEntry(entry: string): Promise<string> {
  if (!GROQ_API_KEY) return 'Neutral'

  const valid = ['Joyful', 'Relaxed', 'Productive', 'Anxious', 'Sad', 'Excited', 'Neutral']

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: `Classify the mood of this journal entry. You must respond with ONLY one word from this exact list: Joyful, Relaxed, Productive, Anxious, Sad, Excited, Neutral.

Do not write anything else — no punctuation, no explanation, just one of those words.

Journal entry:
"${entry}"`,
        },
      ],
      temperature: 0.1,
      max_tokens: 5,
    }),
  })

  if (!res.ok) return 'Neutral'
  const data = await res.json()
  const raw = (data.choices[0]?.message?.content || '').trim()
  // Find whichever valid mood word appears in the response (handles "Joyful." or "The mood is Joyful")
  return valid.find(m => raw.toLowerCase().includes(m.toLowerCase())) ?? 'Neutral'
}

export async function getAIReflection(entry: string): Promise<string> {
  if (!GROQ_API_KEY) return 'AI reflection not available.'

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: `You are a warm journaling companion. Read this diary entry and write a short, insightful reflection of 1-2 sentences. Start with a quote-like insight in quotation marks, then add one personal observation. Be specific to what was written.

Diary entry:
"${entry}"

Write only the reflection, nothing else.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 120,
    }),
  })

  if (!res.ok) return 'A moment worth remembering.'
  const data = await res.json()
  return data.choices[0]?.message?.content?.trim() || 'A moment worth remembering.'
}

export async function polishTranscript(transcript: string, interests: string[]): Promise<string> {
  if (!GROQ_API_KEY || !transcript.trim()) return transcript

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: `You are a grammar and spelling correction assistant for diary entries.

Your ONLY job is to correct grammar, spelling, punctuation, and sentence structure using ONLY the user's original words.

STRICT RULES:
- Use ONLY the words the user actually said. Do not add any word, phrase, emotion, event, assumption, advice, or detail that the user did not explicitly say.
- Do NOT add feelings, reactions, or emotions the user did not mention.
- Do NOT add context, background, or explanations not present in the input.
- Do NOT expand, elaborate, or enrich the content in any way.
- Fix: grammar errors, spelling mistakes, punctuation, verb tenses, sentence structure, filler words (um, uh, like, you know).
- The output must contain ONLY a refined version of what the user said — nothing more, nothing less.

Example:

Input:
"today my friend called me here i went there there was a book i started reading it i sit in floor took pen and write in book"

Output:
"Today, my friend called me over, so I went there. There was a book, and I started reading it. I sat on the floor, took a pen, and wrote in the book."

Return ONLY the corrected text. No explanations, no additions.

Transcript:
${transcript}`,
        },
      ],
      temperature: 0.2,
      max_tokens: 600,
    }),
  })

  if (!res.ok) return transcript
  const data = await res.json()
  return data.choices[0]?.message?.content?.trim() || transcript
}

export async function addEmojisToText(text: string): Promise<string> {
  if (!GROQ_API_KEY || !text.trim()) return text

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: `Add 3 to 5 relevant emojis to this diary text. Place them naturally within or at the end of sentences where they fit the meaning (e.g. 📚 after mentioning a book, ☕ after coffee, 🌧️ after rain). Do NOT change, remove, or reorder any words — only insert emojis. Return only the final text with emojis added, nothing else.

Text:
${text}`,
        },
      ],
      temperature: 0.4,
      max_tokens: 700,
    }),
  })

  if (!res.ok) return text
  const data = await res.json()
  return data.choices[0]?.message?.content?.trim() || text
}

export async function generateEntry(transcript: string, interests: string[], theme: string): Promise<{ title: string; content: string }> {
  if (!GROQ_API_KEY) return { title: 'My Journal Entry', content: transcript }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are a grammar correction assistant for diary entries.

Your ONLY job is to:
1. Correct grammar, spelling, punctuation, and sentence structure using ONLY the user's original words.
2. Add 3 to 5 relevant emojis naturally within the text — placed where they match the meaning (e.g. 📚 after "book", ☕ after "coffee", 😊 after something happy). Do NOT add emojis that reference things the user did not mention.

STRICT RULES:
- Use ONLY the exact words and ideas the user provided.
- Do NOT add any new words, emotions, events, details, or context the user did not say.
- Do NOT expand or enrich the content in any way.
- Fix only: grammar, spelling, punctuation, tense, sentence structure, filler words.
- Only insert emojis — do not change, remove, or reorder any words.

Also generate a short title (max 5 words + 1 emoji) based only on what the user actually said.

You MUST respond with ONLY a valid JSON object. No markdown, no code fences, no explanation.

The JSON must have exactly two fields:
- "title": short title reflecting only the user's own words (max 5 words + 1 emoji)
- "content": grammatically corrected version of the user's exact words with 3–5 emojis added naturally`,
        },
        {
          role: 'user',
          content: transcript || '',
        },
      ],
      temperature: 0.1,
      max_tokens: 500,
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) return { title: 'My Journal Entry', content: transcript }
  const data = await res.json()
  try {
    const raw = data.choices[0]?.message?.content || '{}'
    // Strip markdown code fences if present, then extract first {...} block
    const stripped = raw.replace(/```(?:json)?\s*/gi, '').replace(/```/g, '')
    const match = stripped.match(/\{[\s\S]*\}/)
    const parsed = JSON.parse(match ? match[0] : stripped)
    return {
      title: parsed.title || 'My Journal Entry',
      content: parsed.content || transcript,
    }
  } catch {
    return { title: 'My Journal Entry', content: transcript }
  }
}

export async function generateJournalPrompt(interests: string[], goals: string[]): Promise<string> {
  if (!GROQ_API_KEY) return "What's on your mind today?"

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: `Generate a single thoughtful, personal journal prompt for someone interested in: ${interests.join(', ')}. Their journaling goals: ${goals.join(', ')}. Make it specific, inspiring, and personal. Just the prompt, no extra text.`,
        },
        {
          role: 'user',
          content: 'Give me a journal prompt for today.',
        },
      ],
      temperature: 0.9,
      max_tokens: 100,
    }),
  })

  if (!res.ok) return "What's on your mind today?"
  const data = await res.json()
  return data.choices[0]?.message?.content || "What's on your mind today?"
}