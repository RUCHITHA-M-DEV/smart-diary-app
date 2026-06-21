# MyDiary

AI-powered personal diary with voice recording, mood detection, and reflections.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a `.env` file in the root folder:
   ```
   VITE_GROQ_API_KEY=your_groq_api_key_here
   ```
   Get your free Groq API key at https://console.groq.com

3. Start the dev server:
   ```
   npm run dev
   ```

4. Open http://localhost:5173 in your browser.

## Features

- Voice recording → Groq Whisper transcription → grammar fix → emoji enhancement
- AI mood detection and personal reflections (llama-3.3-70b-versatile)
- AI entry generation from voice
- 10 beautiful themes
- Calendar view with entry dots
- Stats and streak tracking
- Onboarding flow
- All data stored locally in your browser (localStorage)
