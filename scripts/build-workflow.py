import json

PROJECT = "C:/Users/prady/.gemini/antigravity/scratch/ultron"
STRING_SCHEMA = {"type": "string"}

# ─────────────────────────────────────────────────────────────
# PHASE 1: Foundation (types, libs, hooks, globals, layout)
# ─────────────────────────────────────────────────────────────
phase("Foundation: types, libs, hooks, globals")

foundation_prompt = """You are a senior TypeScript/Next.js developer building the ULTRON voice AI assistant.
Your job: create ALL foundation files for the project at """ + PROJECT + """.

Create these files using write_file (create ALL of them):

──────────────────────────────────────────
FILE 1: """ + PROJECT + """/src/types/index.ts
──────────────────────────────────────────
Export these TypeScript types/interfaces:

```typescript
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Memory {
  id: string;
  fact: string;
  category: "name" | "goal" | "preference" | "person" | "task" | "general";
  createdAt: number;
  source: string;
}

export interface YouTubeStats {
  subscriberCount: string;
  viewCount: string;
  videoCount: string;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  publishedAt: string;
  viewCount: string;
  likeCount: string;
  commentCount: string;
  thumbnailUrl: string;
}

export interface YouTubeComment {
  id: string;
  videoId: string;
  videoTitle: string;
  author: string;
  text: string;
  likeCount: number;
  publishedAt: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
}

export interface MeetingSummary {
  id: string;
  title: string;
  date: string;
  duration: string;
  summary: string;
  actionItems: string[];
  transcript: string;
}

export interface MorningBrief {
  calendar: CalendarEvent[];
  youtube: {
    stats: YouTubeStats;
    recentVideos: YouTubeVideo[];
  };
  marketBrief: string;
  generatedAt: string;
}

export type UltronState = "idle" | "listening" | "thinking" | "speaking";
```

──────────────────────────────────────────
FILE 2: """ + PROJECT + """/src/lib/gemini.ts
──────────────────────────────────────────
Server-side Gemini helper. Uses @google/generative-ai.
- import { GoogleGenerativeAI } from the package
- Create a singleton function getGeminiModel() that initializes with process.env.GEMINI_API_KEY and returns model "gemini-2.5-flash"
- Export async function chatWithUltron(userMessage: string, memories: Memory[], chatHistory: ChatMessage[]): Promise<string>
  - Build a system prompt for ULTRON's personality: confident, smart, slightly dramatic, short replies, calls user "Boss", speaks Hinglish if user does
  - Include relevant memories in the system prompt
  - Include recent chat history (last 10 messages) for context
  - Call generateContent and return the text
- Export async function extractMemories(message: string, response: string): Promise<{fact: string, category: Memory["category"]}[]>
  - Ask Gemini to extract any personal facts/preferences/goals from the conversation
  - Return JSON array of extracted facts with categories
  - Return empty array if no facts to extract
- Export async function generateMeetingSummary(transcript: string): Promise<{summary: string, actionItems: string[]}>
  - Ask Gemini to create a clean meeting summary with action items from raw transcript
- Export async function generateMorningBrief(calendar: CalendarEvent[], youtubeStats: any, tickers: string[]): Promise<string>
  - Generate morning briefing with calendar overview, youtube stats, and market brief
  - Use Google Search grounding for market/news data via tools: [{ googleSearch: {} }] in generateContent
  - Always include disclaimer "General info, not investment advice"

──────────────────────────────────────────
FILE 3: """ + PROJECT + """/src/lib/memory.ts
──────────────────────────────────────────
Server-side memory store using a JSON file at "./data/memories.json".
- Ensure the data directory and file exist on first access
- Use fs and path modules
- Export functions: getMemories(): Memory[], addMemory(fact, category, source): Memory, updateMemory(id, fact): Memory, deleteMemory(id): boolean, getRelevantMemories(query: string): Memory[]
  - getRelevantMemories does simple keyword matching—returns memories whose fact includes any word from the query (3+ chars)
  - addMemory generates a uuid for id, sets createdAt to Date.now()
- Use fs readFileSync/writeFileSync for simplicity
- Import { v4 as uuidv4 } from "uuid"

──────────────────────────────────────────
FILE 4: """ + PROJECT + """/src/lib/google-auth.ts
──────────────────────────────────────────
NextAuth configuration for Google OAuth:
- Import NextAuthOptions from "next-auth"
- Import GoogleProvider from "next-auth/providers/google"
- Export authOptions: NextAuthOptions with GoogleProvider using process.env.GOOGLE_CLIENT_ID!, process.env.GOOGLE_CLIENT_SECRET!
- Authorization params with scopes: openid email profile https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events
- Set access_type: "offline" and prompt: "consent" in authorization params
- In jwt callback, save access_token and refresh_token from account to token
- In session callback, attach (token as any).accessToken to (session as any).accessToken
- Export the authOptions

──────────────────────────────────────────
FILE 5: """ + PROJECT + """/src/hooks/useSpeechRecognition.ts
──────────────────────────────────────────
"use client" hook for Web Speech API:
- useSpeechRecognition() hook returns { transcript, isListening, startListening, stopListening, resetTranscript, error }
- Use window.webkitSpeechRecognition || window.SpeechRecognition (declare the types)
- Set continuous = false, interimResults = true, lang = "en-IN" (supports Hinglish)
- Handle onresult, onerror, onend events
- Use useRef for the recognition instance, useState for state
- Include browser support detection (return error if not supported)

──────────────────────────────────────────
FILE 6: """ + PROJECT + """/src/hooks/useWakeWord.ts
──────────────────────────────────────────
"use client" hook for wake word detection:
- useWakeWord(onWake: () => void) hook
- Uses continuous speech recognition in the background
- Sets continuous = true, interimResults = true
- Listens for "hey ultron" (case insensitive) in the transcript
- When detected, calls onWake() callback and resets
- Returns { isWakeListening, startWakeListener, stopWakeListener }

──────────────────────────────────────────
FILE 7: """ + PROJECT + """/src/app/globals.css
──────────────────────────────────────────
Create the full globals.css with:
- @tailwind base/components/utilities directives
- CSS custom properties for --ultron-red (#ff3046), --ultron-cyan (#00f0ff), --ultron-dark (#0a0a0f)
- Reset styles (margin/padding/box-sizing)
- Body styles: bg ultron-dark, color #e0e0e0, system font stack
- Custom scrollbar styling (thin, red-tinted)
- Core animation keyframes:
  - corePulse: scaling 1 to 1.05 with glow shadow changes (3s)
  - coreSpeak: faster irregular pulsing (0.8s)
  - coreRotate: 360deg rotation
  - ringRotate, ringPulse for decorative rings
- State classes: .core-idle (slow pulse), .core-listening (cyan glow + fast pulse), .core-thinking (rotate + pulse), .core-speaking (speak animation)
- .text-glow-red and .text-glow-cyan with text-shadow
- .bg-grid with subtle red grid lines background

──────────────────────────────────────────
FILE 8: """ + PROJECT + """/src/app/layout.tsx
──────────────────────────────────────────
Root layout:
- Import "./globals.css"
- Import type { Metadata } from "next"
- Import Providers from "@/components/Providers"
- Export metadata: Metadata with title "ULTRON - Personal AI Assistant", description, manifest link
- Export viewport with themeColor "#0a0a0f"
- Body with className "bg-grid min-h-screen"
- Wrap {children} in <Providers>

──────────────────────────────────────────
FILE 9: """ + PROJECT + """/src/components/Providers.tsx
──────────────────────────────────────────
"use client"
- Import SessionProvider from "next-auth/react"
- Export default Providers component that wraps children in SessionProvider

Create ALL 9 files using write_file. Make sure all imports are correct and types are properly imported from "@/types".
"""

foundation_result = await agent(prompt=foundation_prompt, schema=STRING_SCHEMA, role="Foundation builder")
log(f"Foundation done: {foundation_result[:100]}")

# ─────────────────────────────────────────────────────────────
# PHASE 2: API routes + UI components (in parallel)
# ─────────────────────────────────────────────────────────────
phase("API routes and UI components in parallel")

api_prompt = """You are a senior TypeScript/Next.js developer building server-side API routes for ULTRON.
Project path: """ + PROJECT + """

Create ALL of these API route files using write_file:

──────────────────────────────────────────
FILE 1: """ + PROJECT + """/src/app/api/auth/[...nextauth]/route.ts
──────────────────────────────────────────
```typescript
import NextAuth from "next-auth";
import { authOptions } from "@/lib/google-auth";

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

──────────────────────────────────────────
FILE 2: """ + PROJECT + """/src/app/api/chat/route.ts
──────────────────────────────────────────
POST route that:
- Import { NextRequest, NextResponse } from "next/server"
- Import types from "@/types" (ChatMessage, Memory)
- Import { chatWithUltron, extractMemories } from "@/lib/gemini"
- Import { getRelevantMemories, addMemory } from "@/lib/memory"
- Receives { message: string, chatHistory: ChatMessage[] } in request JSON body
- Calls getRelevantMemories(message) for context
- Calls chatWithUltron(message, relevantMemories, chatHistory)
- Calls extractMemories(message, response) and saves any new memories via addMemory(fact, category, "chat")
- Returns NextResponse.json({ response, newMemories })
- Proper error handling with try/catch, return 500 on error

──────────────────────────────────────────
FILE 3: """ + PROJECT + """/src/app/api/tts/route.ts
──────────────────────────────────────────
POST route that:
- Receives { text: string } in body
- Calls ElevenLabs API: POST to `https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_ID}/stream`
- Headers: "xi-api-key": process.env.ELEVENLABS_API_KEY, "Content-Type": "application/json"
- Body: { text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.5, similarity_boost: 0.75 } }
- If response ok, stream back as new Response with content-type "audio/mpeg"
- Error handling

──────────────────────────────────────────
FILE 4: """ + PROJECT + """/src/app/api/memory/route.ts
──────────────────────────────────────────
Multiple HTTP methods:
- GET: returns all memories via getMemories()
- POST: receives { fact, category, source } and calls addMemory(), returns the new memory
- PUT: receives { id, fact } and calls updateMemory(), returns updated memory
- DELETE: receives { id } in request body and calls deleteMemory(), returns { success: boolean }
All use NextResponse.json() for responses.

──────────────────────────────────────────
FILE 5: """ + PROJECT + """/src/app/api/youtube/route.ts
──────────────────────────────────────────
GET route that:
- Import { getServerSession } from "next-auth"
- Import { authOptions } from "@/lib/google-auth"
- Import { google } from "googleapis"
- Gets session via getServerSession(authOptions)
- If no session or no (session as any).accessToken, return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
- Create OAuth2Client and set credentials with access_token
- Use google.youtube("v3") with auth client
- Fetch channel stats: youtube.channels.list({ mine: true, part: ["statistics", "snippet"] })
- Fetch latest 5 videos: youtube.search.list({ channelId, maxResults: 5, order: "date", type: ["video"], part: ["snippet"] }), then youtube.videos.list for stats
- Fetch top comments: youtube.commentThreads.list for recent videos
- Return { stats, videos, comments } with proper type mapping
- Error handling

──────────────────────────────────────────
FILE 6: """ + PROJECT + """/src/app/api/calendar/route.ts
──────────────────────────────────────────
GET and POST handlers:
- GET: Gets today's events from Google Calendar API
  - Get session, create OAuth2Client with access_token
  - Use google.calendar("v3")
  - calendar.events.list({ calendarId: "primary", timeMin: start of today ISO, timeMax: end of today ISO, singleEvents: true, orderBy: "startTime" })
  - Map to CalendarEvent[] and return
- POST: Creates a new event
  - Receives { summary, startTime, endTime, description? }
  - Uses calendar.events.insert
  - Returns the created event
- Both require session auth

──────────────────────────────────────────
FILE 7: """ + PROJECT + """/src/app/api/morning-brief/route.ts
──────────────────────────────────────────
GET route that:
- Get session and auth
- Fetch calendar events internally (using google calendar API directly, same as calendar route)
- Fetch YouTube stats internally (using google youtube API directly)
- Get tickers from process.env.WATCHLIST_TICKERS?.split(",") || []
- Call generateMorningBrief(events, youtubeData, tickers) from "@/lib/gemini"
- Return full MorningBrief object with calendar, youtube, marketBrief, generatedAt

──────────────────────────────────────────
FILE 8: """ + PROJECT + """/src/app/api/meeting-summary/route.ts
──────────────────────────────────────────
POST route that:
- Receives { transcript: string, title?: string }
- Calls generateMeetingSummary(transcript) from "@/lib/gemini"
- Saves action items to memory via addMemory for each action item (category "task", source "meeting")
- Returns MeetingSummary object with id (uuid), title, date, duration, summary, actionItems, transcript

Create ALL 8 files. Use NextResponse from "next/server" everywhere. Proper error handling in every route.
"""

ui_prompt = """You are a senior React/TypeScript developer building the ULTRON voice AI assistant UI.
Project path: """ + PROJECT + """
Design: dark futuristic UI, black (#0a0a0f) with red (#ff3046) and cyan (#00f0ff) glow.
Use Tailwind CSS classes. Import types from "@/types". Use "use client" on all components.

Create ALL of these files using write_file:

──────────────────────────────────────────
FILE 1: """ + PROJECT + """/src/components/UltronCore.tsx
──────────────────────────────────────────
"use client"
Animated glowing red core center-screen.
- Import { motion, AnimatePresence } from "framer-motion"
- Import { UltronState } from "@/types"
- Props: { state: UltronState }
- Structure (layered divs for depth):
  - Container: relative, flex center, h-[300px]
  - Outermost ring: absolute, w-[280px] h-[280px], rounded-full, border-2 border-dashed border-ultron-red/20, animate-spin-slow
  - Middle ring: absolute, w-[220px] h-[220px], rounded-full, border border-ultron-red/30, animate-pulse-slow
  - Inner ring: absolute, w-[180px] h-[180px], rounded-full, border border-ultron-red/20
  - Core: w-[140px] h-[140px], rounded-full, bg-gradient-radial from-ultron-red/80 to-ultron-red/20
    - Apply state-based CSS class: core-idle, core-listening, core-thinking, core-speaking
    - When listening: change border colors to cyan
  - "ULTRON" text below: text-2xl font-bold text-ultron-red text-glow-red
  - Status badge below: text-xs uppercase tracking-widest showing state
- Use framer-motion for the status text transitions
- For the core gradient, use inline style with radial-gradient since Tailwind doesn't have bg-gradient-radial

──────────────────────────────────────────
FILE 2: """ + PROJECT + """/src/components/MicButton.tsx
──────────────────────────────────────────
"use client"
- Import { Mic, MicOff } from "lucide-react"
- Import { motion } from "framer-motion"
- Props: { isListening: boolean, onClick: () => void, disabled?: boolean }
- Large circular button: w-16 h-16 rounded-full
- Not listening: bg-ultron-red, hover:shadow-red-glow
- Listening: bg-ultron-cyan with pulsing ring animation (use motion.div with animate scale)
- Disabled: opacity-50 cursor-not-allowed
- Icon: Mic when not listening, MicOff when listening, white color, size 24

──────────────────────────────────────────
FILE 3: """ + PROJECT + """/src/components/ChatHistory.tsx
──────────────────────────────────────────
"use client"
- Import { motion, AnimatePresence } from "framer-motion"
- Import { ChatMessage } from "@/types"
- Props: { messages: ChatMessage[], isLoading: boolean }
- Container: max-h-[400px] overflow-y-auto, px-4
- Use useRef + useEffect to auto-scroll to bottom
- Each message animated with motion.div (initial: opacity 0, y: 20; animate: opacity 1, y: 0)
- User messages: ml-auto max-w-[80%] bg-ultron-panel border-l-2 border-ultron-cyan p-3 rounded-lg mb-2
- Assistant messages: mr-auto max-w-[80%] bg-ultron-panel border-l-2 border-ultron-red p-3 rounded-lg mb-2
- Role label: text-xs text-ultron-red or text-ultron-cyan, font-semibold, mb-1
- Content: text-sm text-gray-200
- Timestamp: text-xs text-gray-500 mt-1 (format as relative time like "2m ago")
- Loading indicator: animated dots with "Ultron is thinking..."

──────────────────────────────────────────
FILE 4: """ + PROJECT + """/src/components/Navbar.tsx
──────────────────────────────────────────
"use client"
- Import { Brain, Radio, Sun, Menu, X, LogIn, LogOut } from "lucide-react"
- Import { useSession, signIn, signOut } from "next-auth/react"
- Import { useState } from "react"
- Import Link from "next/link"
- Import { motion, AnimatePresence } from "framer-motion"
- Props: { onMeetingMode: () => void, onMorningBrief: () => void }
- Fixed top-0, full width, z-50
- Background: bg-ultron-dark/80 backdrop-blur-lg border-b border-ultron-border
- Left: Link to "/" — "ULTRON" text in text-ultron-red font-bold text-xl text-glow-red
- Right side buttons (hidden on mobile, shown in hamburger menu):
  - Memory: Link to "/memory" with Brain icon
  - Meeting Mode: button with Radio icon, onClick onMeetingMode
  - Morning Brief: button with Sun icon, onClick onMorningBrief
  - Auth: if session, show user image (rounded-full w-8 h-8) + signOut button; else show signIn("google") button
- Mobile: hamburger menu with Menu/X toggle, dropdown with same items
- Each button: flex items-center gap-2, px-3 py-2 rounded-lg, hover:bg-ultron-red/10 transition

──────────────────────────────────────────
FILE 5: """ + PROJECT + """/src/components/MeetingMode.tsx
──────────────────────────────────────────
"use client"
- Import { motion, AnimatePresence } from "framer-motion"
- Import { X, Radio, Square, Save } from "lucide-react"
- Import { useState, useEffect, useRef, useCallback } from "react"
- Import { MeetingSummary } from "@/types"
- Props: { isOpen: boolean, onClose: () => void }
- Full-screen modal overlay with AnimatePresence
- Motion.div: slide up from bottom (initial y: "100%", animate y: 0)
- States: isRecording, transcript (string), meetingSummary (MeetingSummary | null), isProcessing, timer (seconds)
- Timer: useEffect with setInterval when isRecording, format as MM:SS
- Recording: use continuous SpeechRecognition (create new instance within component)
  - Set continuous = true, interimResults = true, lang = "en-IN"
  - Append results to transcript
- Buttons:
  - Start Recording (red, Radio icon) / Stop Recording (cyan, Square icon)
  - End & Summarize: sends transcript to /api/meeting-summary, shows result
- Transcript area: scrollable, monospace text, live updating
- Summary display: clean cards for summary and action items list
- Save to Memory button: saves summary to memory via /api/memory

──────────────────────────────────────────
FILE 6: """ + PROJECT + """/src/components/MorningBrief.tsx
──────────────────────────────────────────
"use client"
- Import { motion, AnimatePresence } from "framer-motion"
- Import { X, Calendar, Youtube, TrendingUp, Volume2 } from "lucide-react"
- Import { useState, useEffect } from "react"
- Import { MorningBrief as MorningBriefType, CalendarEvent } from "@/types"
- Props: { isOpen: boolean, onClose: () => void }
- Full-screen modal overlay with AnimatePresence
- On open (isOpen changes to true), fetch /api/morning-brief
- Loading: skeleton placeholders with animate-pulse
- Three sections with headers and icons:
  1. Calendar (Calendar icon): timeline of today's events, each with time and title
  2. YouTube (Youtube icon): stats cards (subs, views, videos) + recent video list
  3. Market Brief (TrendingUp icon): rendered markdown-ish text with disclaimer badge
- "Read Aloud" button (Volume2 icon): sends the entire brief text to /api/tts, plays audio
- Error state handling
- Close button in top-right

──────────────────────────────────────────
FILE 7: """ + PROJECT + """/src/app/page.tsx
──────────────────────────────────────────
"use client"
Main page - the ULTRON interface.
- Import all components: UltronCore, MicButton, ChatHistory, Navbar, MeetingMode, MorningBrief
- Import { useSpeechRecognition } from "@/hooks/useSpeechRecognition"
- Import { useWakeWord } from "@/hooks/useWakeWord"
- Import { ChatMessage, UltronState } from "@/types"
- Import { useState, useCallback, useRef, useEffect } from "react"
- Import { v4 as uuidv4 } from "uuid"

States:
- ultronState: UltronState = "idle"
- messages: ChatMessage[] = []
- textInput: string = ""
- showMeetingMode: boolean = false
- showMorningBrief: boolean = false

Speech recognition:
- Destructure useSpeechRecognition()
- When transcript is finalized (isListening becomes false and transcript is non-empty), trigger sendMessage

Wake word:
- useWakeWord(() => startListening()) — auto-start listening when "Hey Ultron" detected

sendMessage function (async):
- Set ultronState = "thinking"
- Add user message to messages
- POST to /api/chat with { message, chatHistory: messages.slice(-10) }
- Get response, add assistant message to messages
- Set ultronState = "speaking"
- Call playTTS(response)

playTTS function (async):
- POST to /api/tts with { text }
- Get blob, create object URL
- Create new Audio(url), play it
- On "ended" event, set ultronState = "idle"
- On error, set ultronState = "idle"

handleMicClick:
- If listening, stopListening
- Else startListening, set ultronState = "listening"

handleTextSubmit:
- If textInput is non-empty, call sendMessage(textInput), clear textInput

useEffect watching isListening:
- When isListening becomes false and transcript is non-empty, sendMessage(transcript), resetTranscript

Layout:
- Full min-h-screen flex flex-col
- <Navbar onMeetingMode={() => setShowMeetingMode(true)} onMorningBrief={() => setShowMorningBrief(true)} />
- Main content area: flex-1 flex flex-col items-center pt-20
  - <UltronCore state={ultronState} />
  - Transcript display (when listening): text-ultron-cyan/60 text showing current transcript
  - <MicButton isListening={isListening} onClick={handleMicClick} disabled={ultronState === "thinking" || ultronState === "speaking"} />
  - <ChatHistory messages={messages} isLoading={ultronState === "thinking"} />
- Bottom text input bar: fixed bottom-0, full width, bg-ultron-dark/90 backdrop-blur, border-t border-ultron-border
  - Input field: flex-1, bg-ultron-panel, text-white, placeholder "Type a message..."
  - Send button: bg-ultron-red, arrow icon
- <MeetingMode isOpen={showMeetingMode} onClose={() => setShowMeetingMode(false)} />
- <MorningBrief isOpen={showMorningBrief} onClose={() => setShowMorningBrief(false)} />

──────────────────────────────────────────
FILE 8: """ + PROJECT + """/src/app/memory/page.tsx
──────────────────────────────────────────
"use client"
Memory management page:
- Import { useState, useEffect } from "react"
- Import { motion, AnimatePresence } from "framer-motion"
- Import { Brain, Pencil, Trash2, Plus, ArrowLeft, Search, User, Target, Heart, Users, CheckSquare, Tag } from "lucide-react"
- Import Link from "next/link"
- Import { Memory } from "@/types"

States:
- memories: Memory[] = []
- filteredMemories: Memory[]
- searchQuery: string
- editingId: string | null
- editText: string
- selectedCategory: string | "all"
- showAddForm: boolean
- newFact: string
- newCategory: Memory["category"]

On mount: fetch GET /api/memory, set memories

Category icons/colors map: name=User/blue, goal=Target/green, preference=Heart/pink, person=Users/purple, task=CheckSquare/orange, general=Tag/gray

Filter logic: filter by search query AND selected category

Layout:
- Navbar-style header: "ULTRON Memory" title with Brain icon, back arrow Link to "/"
- Search bar: input with Search icon, filters in real-time
- Category filter pills: "All" + each category, highlighted when selected
- Add button: Plus icon, opens add form
- Memory grid/list: each memory as a card with:
  - Category badge (colored)
  - Fact text (editable when editingId matches)
  - Date (formatted)
  - Source label
  - Edit (Pencil) and Delete (Trash2) action buttons
  - Edit mode: input + save/cancel buttons, PUT to /api/memory
  - Delete: confirm dialog, DELETE to /api/memory
- Add form: input for fact, select for category, save button, POST to /api/memory
- Empty state when no memories
- Use motion.div for list item animations (layout prop for reorder)

Create ALL 8 files. Make sure all components are properly typed and use the correct imports.
"""

api_result, ui_result = await parallel(
    ["api", "ui"],
    lambda item: agent(
        prompt=api_prompt if item == "api" else ui_prompt,
        schema=STRING_SCHEMA,
        role="API routes builder" if item == "api" else "UI components builder"
    )
)

log(f"API routes done: {api_result[:100]}")
log(f"UI components done: {ui_result[:100]}")
log("All source code created successfully!")
