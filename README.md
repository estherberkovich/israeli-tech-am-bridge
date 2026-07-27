# Israeli Tech AM Bridge

A tool addressing two communication gaps specific to account managers at Israeli tech companies working with international clients: the Sunday–Thursday vs Monday–Friday work-week mismatch, and translating technical updates into client-ready language.

## What it does

- **Live timezone display**: shows real-time Israel time alongside the client's local time (London for the fintech example, New York for SaaS, Chicago for IT), with a day/night indicator — genuinely functional, not simulated.
- **Weekend Bridge Update**: takes raw account status notes and generates a client-ready email meant to be sent Thursday afternoon (Israel time), proactively covering what's in progress and setting clear expectations before the weekend gap.
- **Technical → Client Translator**: takes a raw engineering/technical note and rewrites it as a plain-language, client-facing update with a one-line business impact statement.
- Includes a working **add-account form** with persistent storage.

## Why this project is different from the rest of the portfolio

Unlike the Account Health Dashboard, QBR Assistant, and Call Intelligence tool — which each reproduce the core logic of an existing category of CS platform (Gainsight, Totango, Gong) — this tool addresses a gap that doesn't have a direct off-the-shelf equivalent: the specific friction of managing international B2B relationships from an Israeli tech company's work-week and communication norms.

## Tech

- React + Vite
- Anthropic Claude API for live generation
- `Intl.DateTimeFormat` for accurate, real-time timezone display (handles DST automatically)
- No backend — account data is fictional; custom accounts are stored client-side for demo purposes

## Notes on live features outside Claude.ai

- **AI generation**: works inside Claude.ai (which proxies the API request). In a standalone deployment, the pre-loaded example accounts fall back to a pre-written example output, clearly labeled. Custom accounts or edited notes will show a message directing you to try it inside Claude.ai.
- **Persistent storage**: new accounts added via the form use a storage API available inside Claude.ai artifacts. In a standalone deployment, new accounts work within the current session but won't persist after a page reload.

## Run locally

```bash
npm install
npm run dev
```

---

*All account names, companies, and figures in this project are fictional, created for portfolio demonstration purposes.*
