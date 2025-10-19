# Cres-cent — Micro-Investment Platform (Luxury Fintech UI)

## Overview
Cres-cent is a luxury-themed micro-investment platform UI that rounds up daily transactions and invests the spare change. The stack includes a React + Tailwind frontend and a FastAPI backend with mock APIs.

## Tech
- Frontend: React (Vite), Tailwind CSS, React Router, Recharts
- Backend: FastAPI, Uvicorn

## Prerequisites
- Node.js 18+
- Python 3.10+

## Setup
### 1) Backend
```
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Backend runs at http://127.0.0.1:8000

### 2) Frontend
```
cd frontend
npm install
npm run dev
```
Frontend runs at http://127.0.0.1:5173

## Pages
- Home `/` — Hero, feature highlights
- About `/about` — Story, roundups explainer
- Features `/features` — Key capabilities
- Dashboard `/dashboard` — Wallet, invested, roundups, P&L (Line), Portfolio (Pie)
- Investments `/investments` — Asset cards, Invest modal (Razorpay sandbox placeholder)
- Achievements `/achievements` — Milestone badges
- Contact `/contact` — Waitlist form

## Configuration
- Tailwind theme (emerald, cream, gold, charcoal) in `frontend/tailwind.config.js`
- Fonts loaded in `frontend/index.html` (Playfair Display + Inter)
- API base in `frontend/src/lib/api.js`

## Notes
- Razorpay flow is a placeholder; `/invest` returns mock response.
- CORS enabled for local dev.
