<div align="center">

# Coron

**Turn any goal into a prioritized, time-boxed execution plan.**

[![Live App](https://img.shields.io/badge/Live%20App-coron.bpankaj.online-d4a853?style=for-the-badge&labelColor=0a0a0c)](https://coron.bpankaj.online)
[![Next.js](https://img.shields.io/badge/Next.js-16-0a0a0c?style=for-the-badge&logo=nextdotjs&logoColor=f4f3ee)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma%207-0a0a0c?style=for-the-badge&logo=postgresql&logoColor=f4f3ee)](https://www.prisma.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0a0a0c?style=for-the-badge&logo=typescript&logoColor=f4f3ee)](https://www.typescriptlang.org/)

[Open Live App → **coron.bpankaj.online**](https://coron.bpankaj.online)

</div>

---

## Overview

**Coron** takes a plain-language objective—like *"Launch my portfolio before Friday evening"*—and turns it into a structured, step-by-step execution timeline with **what to do**, **when to do it**, **how to execute it**, **realistic minute estimates**, and **priority rankings** (`high` / `medium` / `low`).

Built around a restrained 3-color Obsidian, Alabaster, and Champagne Gold design system, Coron pairs responsive editorial typography (`DM Sans`, `Newsreader`, `Space Mono`) with an interactive ASCII contour background, live completion tracking, and subtle Web Audio haptic feedback.

<p align="center">
  <img src="public/docs/hero.png" alt="Coron Hero & Live Plan Preview" width="100%" />
</p>

---

## Capabilities

<p align="center">
  <img src="public/docs/capabilities.png" alt="Coron Capabilities Grid" width="100%" />
</p>

### Multi-Provider AI Planning Engine
- **Resilient fallback chain**: Automatically routes across **Google Gemini** (`gemini-3.1-flash-lite` → `gemini-3.5-flash-lite` → `gemini-flash-latest` → `gemini-3.8-flash` → `gemini-4-hydrogen`), **Groq** (`llama-3.3-70b-versatile` → `llama-3.1-8b-instant`), and **OpenRouter** (`meta-llama/llama-3.3-70b-instruct:free` → `openrouter/free`).
- **Per-model timeout & strict normalization**: `12s` timeout per model attempt keeps responses inside serverless limits, while `normalizePlan()` validates and clamps every step (`4–10` steps, `5–600` min durations, valid priority enums).
- **Prompt-injection boundary**: Strips control characters and isolates user goal/deadline inputs inside untrusted data delimiters.

### Execution Workspace & Experience
- **Interactive plan timeline**: Highlights the active `"Up next"` step, tracks live completion percentage via SVG rings, supports safe inline plan deletion, and triggers completion confetti.
- **Responsive 3-color design system**: Self-hosted `.woff2` fonts (`next/font/local`) with zero external font build dependencies, responsive across mobile, tablet, and desktop.
- **Image-to-ASCII backdrop & Web Audio haptics**: Lightweight `<canvas>` topographic ASCII field (`BackgroundFX`) paired with 3 distinct Web Audio tactile clicks/pulses (`lib/sound.ts`).
- **User profiles**: Client-cropped `256×256` avatar uploads stored in PostgreSQL and display-name management.

### Security & Persistence
- **PostgreSQL + Prisma 7**: Backed by `@prisma/adapter-pg` and `pg.Pool` with automatic `sslmode=verify-full` normalization and idle pool error handling.
- **Session security**: `bcryptjs` (12 rounds, 72-byte ceiling), signed HS256 `httpOnly` / `sameSite=lax` JWT cookies via `jose`, and `tokenVersion` verification against PostgreSQL on every request so logout revokes active tokens server-side.
- **Defense in depth**: CSRF origin verification on all mutating routes, request body byte-size limits (`readJsonBody`), per-IP + per-email rate limiting, JPEG/PNG/WebP magic-byte avatar validation, open-redirect sanitization, and strict HTTP security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, `proxy.ts`) · React 19 · TypeScript 5 |
| Styling & Fonts | Tailwind CSS v4 · Self-hosted `DM Sans`, `Newsreader`, `Space Mono` |
| Animation & Audio | Framer Motion · `canvas-confetti` · Web Audio API haptics |
| Database / ORM | PostgreSQL · Prisma 7 (`@prisma/adapter-pg`, `pg`) |
| AI Providers | Google Gemini (`@google/generative-ai`) · Groq · OpenRouter |
| Auth & Validation | `jose` (JWT) · `bcryptjs` · `zod` |

---

## Project Structure

```text
app/
├── page.tsx                    # Landing page (hero, workflow, capabilities)
├── login/ · signup/            # Authentication pages
├── dashboard/                  # Plan generator, overview stats, plan cards
├── dashboard/plans/[id]/       # Interactive step-by-step execution timeline
├── dashboard/profile/          # Profile & avatar settings
├── fonts/                      # Self-hosted .woff2 fonts
└── api/
    ├── auth/                   # register, login, logout, profile
    └── plans/                  # list/create plans & get/toggle/delete by id
components/
├── landing/                    # Navbar, Hero, TerminalDemo, ValueRow, Features, Footer
├── dashboard/                  # DashboardClient, CreatePlan, ProgressOverview, PlanCard
├── plan/                       # PlanView, StepCard, ProgressRing, Confetti
├── auth/ · profile/            # AuthForm, ProfileForm
└── ui/                         # BackgroundFX (ASCII), Logo, HapticSoundProvider
lib/
├── prisma.ts · dal.ts          # PostgreSQL pool & verified session loader
├── session.ts · security.ts    # JWT signing, CSRF, avatar magic-bytes, rate-limit helpers
├── gemini.ts · prompt.ts       # Gemini / Groq / OpenRouter planner & normalization
├── sound.ts · serialize.ts     # Web Audio haptic engine & DTO serializers
proxy.ts                        # Next.js 16 route protection for /dashboard
prisma/schema.prisma            # User, Plan, and Step models
```

---

## API Overview

| Method | Endpoint | Purpose | Protection |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Create account & issue session cookie | CSRF · IP & email rate limit |
| `POST` | `/api/auth/login` | Authenticate & issue session cookie | CSRF · IP & email rate limit |
| `POST` | `/api/auth/logout` | Increment `tokenVersion` & clear cookie | CSRF · Server-side revocation |
| `PATCH` | `/api/auth/profile` | Update display name & avatar (`JPG`/`PNG`/`WebP`) | CSRF · Session · Magic-byte check |
| `GET` / `POST` | `/api/plans` | List plans / generate new AI plan | CSRF · Session · Rate limit |
| `GET` / `PATCH` / `DELETE` | `/api/plans/[id]` | Fetch plan / toggle step / delete plan | CSRF · Session · Ownership check |

---

## Getting Started

### Prerequisites
- **Node.js 20+**
- A **PostgreSQL** database URL (e.g., [Neon](https://neon.tech/))
- At least one AI provider key: [Google AI Studio](https://aistudio.google.com/), [Groq](https://console.groq.com/), or [OpenRouter](https://openrouter.ai/)

### Local Setup

```bash
# 1. Install dependencies & generate Prisma client
npm install

# 2. Copy the environment template
cp .env.example .env

# 3. Generate a 32+ character AUTH_SECRET and fill in .env
openssl rand -base64 32

# 4. Apply PostgreSQL migrations
npx prisma migrate deploy

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`?sslmode=require`) |
| `AUTH_SECRET` | Yes | 32+ character secret (`openssl rand -base64 32`) |
| `GEMINI_API_KEY` | One AI key required | Google AI Studio API key |
| `GEMINI_MODEL` | Optional | Preferred active Gemini model (default: `gemini-3.1-flash-lite`) |
| `GROQ_API_KEY` | Optional fallback | Groq API key for automatic fallback |
| `GROQ_MODEL` | Optional | Groq model (default: `llama-3.3-70b-versatile`) |
| `OPENROUTER_API_KEY` | Optional fallback | OpenRouter API key for secondary fallback |
| `OPENROUTER_MODEL` | Optional | OpenRouter model (default: `meta-llama/llama-3.3-70b-instruct:free`) |

---

## Scripts

```bash
npm run dev        # Start Next.js dev server (Turbopack)
npm run build      # Generate Prisma client & build for production
npm run start      # Serve production build
npm run lint       # Run ESLint
npx tsc --noEmit   # Run TypeScript typecheck
npm run db:deploy  # Apply Prisma migrations
```

---

<div align="center">
  <sub>Live at <a href="https://coron.bpankaj.online">coron.bpankaj.online</a> · Built with Next.js, PostgreSQL & Multi-Provider AI</sub>
</div>
