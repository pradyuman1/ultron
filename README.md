# ⚡ ULTRON — Personal Voice AI Assistant

A futuristic personal voice AI assistant web app built with Next.js (App Router), TypeScript, Tailwind CSS, Google Gemini 2.5 Flash, ElevenLabs, and Google Workspace integrations (YouTube Data API + Google Calendar API).

---

## 🚀 Features

- **Futuristic Dark UI**: Black background (`#0a0a0f`) with animated concentric pulsing Core in crimson (`#ff3046`) and neon cyan (`#00f0ff`).
- **Interactive Core**: Visual feedback for `idle`, `listening`, `thinking`, and `speaking`.
- **Voice-First Interaction**:
  - Web Speech API with Hinglish / English support (`en-IN`).
  - Hands-free wake phrase: **"Hey Ultron"** when the app is open.
  - Streaming low-latency Text-to-Speech replies via **ElevenLabs** (`eleven_multilingual_v2`).
- **Brain (Google Gemini 2.5 Flash)**: Confident, smart, slightly dramatic tone, short punchy replies, calls you **"Boss"**, naturally speaks Hinglish.
- **Persistent Memory Engine**:
  - Automatically extracts facts, goals, preferences, people, and tasks from your conversations.
  - Dedicated `/memory` management dashboard with real-time category filtering, search, editing, and deletion.
  - Injects relevant context with every request.
- **Google Integrations (OAuth 2.0)**:
  - **YouTube Data API v3**: Live channel metrics (subscribers, views, video counts), recent video analytics, and top comment drafting.
  - **Google Calendar API**: Fetches today's agenda, schedules new meetings on voice commands (*"meeting kal 4 baje set karo"*).
- **Meeting Mode**: Continuous transcription for meetings/calls on speaker, automatic structured summary generation with action items, and auto-sync into memory.
- **Morning Brief**: One-tap pre-market briefing summarizing your daily calendar, YouTube metrics, and live stock market analysis grounded by **Google Search** (labeled: *"General info, not investment advice"*), with voice read-aloud.
- **PWA Ready**: Installable on Android / iOS with offline capability and manifest.

---

## 🛠️ Local Development Setup

### 1. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in your API credentials:
```ini
# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key

# ElevenLabs Text-to-Speech
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_VOICE_ID=your_elevenlabs_voice_id

# Google OAuth (YouTube & Calendar)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_generated_random_secret

# Watchlist for Morning Brief
WATCHLIST_TICKERS=AAPL,GOOGL,TSLA,RELIANCE.NS,TCS.NS
```

### 2. Run Locally
```bash
npm run dev
# or for production test:
npm run build
npm start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ☁️ Deploying on Vercel

1. Push your code to GitHub / GitLab:
   ```bash
   git init
   git add .
   git commit -m "feat: Ultron voice assistant"
   git branch -M main
   git remote add origin <your-git-repo-url>
   git push -u origin main
   ```
2. Log into [vercel.com](https://vercel.com) and click **"Add New" > "Project"**.
3. Import your `ultron` repository.
4. In the **Environment Variables** section, add:
   - `GEMINI_API_KEY`
   - `ELEVENLABS_API_KEY`
   - `ELEVENLABS_VOICE_ID`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXTAUTH_URL` (set to your production domain, e.g. `https://ultron-yourname.vercel.app`)
   - `NEXTAUTH_SECRET` (generate with `openssl rand -base64 32`)
   - `WATCHLIST_TICKERS`
5. Click **Deploy**.

---

## 🔑 Google OAuth Setup & Redirect URI

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project.
3. Enable APIs under **APIs & Services > Library**:
   - **Google Calendar API**
   - **YouTube Data API v3**
4. Go to **APIs & Services > Credentials** > **Create Credentials** > **OAuth Client ID**:
   - Application type: **Web application**
   - Name: `ULTRON Assistant`
   - **Authorized JavaScript origins**:
     - `http://localhost:3000` (for local development)
     - `https://your-app-name.vercel.app` (your Vercel URL)
   - **Authorized redirect URIs**:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://your-app-name.vercel.app/api/auth/callback/google`
5. Copy **Client ID** and **Client Secret** into your `.env.local` and Vercel environment variables.
6. Under **OAuth consent screen**, set user type to **External** and add your own Google email as a **Test User** while in Testing mode.
