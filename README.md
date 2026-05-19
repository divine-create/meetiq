# MeetIQ — Enterprise Meeting Intelligence

> **Transforming Enterprise Through AI Hackathon** · Gemini Track

MeetIQ turns meeting recordings, audio files, and transcripts into structured enterprise intelligence — and surfaces patterns across your team's full meeting history that no individual analysis can reveal.

---

## What it does

### Single Meeting Analysis
Upload an audio/video file, paste a transcript, or **record directly in the browser**. Gemini 2.5 Flash returns:

- Executive summary + meeting sentiment
- Every concrete decision made (with owner + status)
- Action items with owner, deadline, and priority
- Blockers and risks
- **Efficiency scorecard** — A–F grade, 0–100 score, time wasted, decisions per hour
- Ready-to-send follow-up email
- Suggested next meeting agenda
- **Ask your meeting** — multi-turn chat against the full transcript

### Team Memory ← the killer feature
Upload 3–10 meetings from the same team. Gemini reads them **all in a single API call** using its 2M token context window and surfaces:

- **Commitment breach detector** — who promised what, how many times, was it delivered
- **Person accountability scores** — promise-to-delivery ratio per team member
- **Recurring dead-ends** — topics discussed 3+ times without resolution
- **Decision timeline** — every decision + current status (implemented / stalled / reversed)
- **Organizational patterns** — structural dysfunction made visible
- **Ask your organization** — chat interface across your entire meeting history

---

## Gemini capabilities used

| Feature | Where used |
|---|---|
| `gemini-2.5-flash` | All analysis |
| **Files API** (`GoogleAIFileManager`) | Native audio/video processing |
| **Response Schema** (`responseSchema`) | Guaranteed structured JSON output |
| **Multi-turn chat** (`startChat`) | Ask your meeting + Ask your organization |
| **2M token context window** | Team Memory — all meetings in one call |

---

## Tech stack

- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS**
- **@google/generative-ai** SDK
- **MediaRecorder API** — in-browser audio recording
- **localStorage** — action item persistence

---

## Getting started

```bash
git clone <repo>
cd meetiq
npm install
cp .env.local.example .env.local
# Add your GEMINI_API_KEY from https://aistudio.google.com
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project structure

```
app/
  page.tsx                  # Single meeting analysis
  memory/page.tsx           # Team Memory dashboard
  api/analyze/route.ts      # Gemini Files API + text analysis
  api/chat/route.ts         # Multi-turn meeting chat
  api/memory/analyze/route.ts  # Cross-meeting pattern analysis
  api/memory/query/route.ts    # Org-wide Q&A
lib/
  gemini.ts                 # Single meeting Gemini integration
  gemini-memory.ts          # Team Memory Gemini integration
components/
  MeetingResults.tsx        # Full single-meeting dashboard
  ScoreCard.tsx             # Efficiency A–F scorecard
  MeetingChat.tsx           # Ask your meeting
  ActionTracker.tsx         # Persistent action item board
  RecordingZone.tsx         # In-browser recording
  memory/TeamMemoryResults.tsx  # Team intelligence dashboard
```

---

## Demo

**Single meeting:** Click *Paste* tab → *Try sample meeting* → *Analyze Meeting*

**Team Memory:** Navigate to `/memory` → *Load 4 connected sample meetings* → *Analyze Team Memory*
