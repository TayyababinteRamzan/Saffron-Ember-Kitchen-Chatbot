# Saffron & Ember Kitchen & Catering

A full-stack Pakistani restaurant and catering web application built with React, TypeScript, Tailwind CSS, Express, and the Google GenAI SDK (`@google/genai`). Features an interactive AI culinary concierge with dish photography cards, an affordable Pakistani menu and catering package estimator in Pakistani Rupees (PKR / Rs.), human support escalation, and a persistent Admin Panel.

## Key Features

- **Authentic Pakistani Menu & Catering (PKR / Rs.)**:
  - Biryani & Pulao, Desi Chicken Karahi & Handi, Charcoal BBQ Platters, Tadka Daal & Seasonal Sabzi, Fresh Tandoori Roti, Roghni Naan, Raita & Salads, Desserts & Drinks.
  - Three affordable catering tiers (`Family & Office Deal`, `Daawat Buffet Package`, and `Mehfil Full-Service Catering`) with interactive guest-count cost estimation.
  - All prices are clearly marked as illustrative sample prices editable in the Admin Panel.
- **AI Culinary Concierge (`POST /api/chat`)**:
  - Answers customer questions about menu items, schedules, portions, prices in PKR, food quality, customer reviews, allergens/precautions, complaints, and catering availability.
  - Returns matching dish photo cards, quick-reply follow-up chips, and automatic human-staff handoff prompts when needed.
- **Persistent Admin Panel**:
  - Full Create / Edit / Delete management for chatbot Q&A knowledge-base entries (`/api/kb`).
  - Live editing and reset for menu & catering sample prices in PKR (`/api/pricing`).
  - Customer inquiry & complaint inbox with status tracking (`/api/inquiries`) and a live concierge test bench.
- **Human Support & AI Transparency**:
  - Dedicated modal for event quotes, dietary escalations, and customer complaints.
  - Clear explanation of chatbot strengths, limitations, and human culinary staff oversight.

## Project Structure

```text
.
├── .env.example                 # Environment variable template (no real secrets)
├── .gitignore                   # Ignores node_modules, dist, .env*, logs
├── index.html                   # HTML entry point and metadata
├── metadata.json                # Application manifest and capabilities
├── package.json                 # Dependencies and scripts
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite build config + asset copy plugin
├── server.ts                    # Express API server + Gemini AI + Vite/static hosting
├── data/
│   └── store.json               # Persistent JSON store for Q&As, PKR pricing, and inquiries
└── src/
    ├── main.tsx                 # React entry point
    ├── App.tsx                  # Root state, navigation, and persistence sync
    ├── index.css                # Tailwind CSS v4 styles and typography tokens
    ├── types/
    │   └── restaurant.ts        # Shared TypeScript interfaces
    ├── data/
    │   └── seedData.ts          # Default Pakistani menu, packages, reviews, and Q&As
    ├── assets/images/           # Local food & hero photography assets
    └── components/
        ├── Navbar.tsx
        ├── HeroSection.tsx
        ├── MenuAndCatering.tsx
        ├── ChatbotSection.tsx
        ├── DishVisual.tsx
        ├── ReviewsAndTransparency.tsx
        ├── SupportModal.tsx
        ├── AdminPanel.tsx
        └── Footer.tsx
```

## Prerequisites

- **Node.js 22+** (required to run `node server.ts` directly in production, or use `tsx server.ts` in development)
- **npm**
- A **Gemini API Key** from Google AI Studio

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (already excluded by `.gitignore` so secrets are never committed):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your own key:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app and Express API run together on `http://localhost:3000`.

## Production Build & Deployment

1. **Typecheck and build the frontend bundle:**
   ```bash
   npm run lint
   npm run build
   ```
   `vite build` outputs the compiled SPA to `dist/` and copies `src/assets/` into `dist/src/assets/` automatically.

2. **Run in production mode:**
   ```bash
   NODE_ENV=production npm start
   ```
   Set `GEMINI_API_KEY`, `APP_URL`, and optionally `PORT` (defaults to `3000`) in your hosting provider's environment/secrets manager (Cloud Run, Render, Railway, Fly.io, etc.).

## API Endpoints

- `GET /api/health` — Server health check (`{ ok: true, currency: "PKR" }`)
- `GET /api/kb`, `POST /api/kb`, `PUT /api/kb/:id`, `DELETE /api/kb/:id` — Chatbot Q&A CRUD
- `GET /api/pricing`, `PUT /api/pricing`, `POST /api/pricing/reset` — Menu & catering PKR pricing management
- `GET /api/inquiries`, `POST /api/inquiries`, `PATCH /api/inquiries/:id` — Support & complaint inbox
- `POST /api/chat` — Gemini-powered culinary concierge grounded in `data/store.json`

## Security Notes

- Never commit `.env` files, API keys, or credentials. `.gitignore` blocks `.env*` while keeping `.env.example` tracked.
- `GEMINI_API_KEY` is read exclusively on the backend inside `server.ts` and is never exposed to the browser bundle.
