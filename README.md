# Cres-cent — AI-Powered Micro-Investment & Wealth Management Platform

## Live Demo
Website: https://crescent-microinvestment-app.vercel.app/

## Overview

Cres-cent is a full-stack fintech platform designed to help users build wealth through automated micro-investing and intelligent financial management. The platform rounds up everyday transactions, tracks investments, manages SIPs, monitors crypto holdings, and provides portfolio analytics through a luxury-inspired user experience.

The project combines a modern React frontend with a FastAPI backend, demonstrating full-stack development, API integration, financial dashboard design, and cloud deployment.

---

## Key Features

### Investment Dashboard
- Portfolio overview and performance tracking
- Profit & Loss analytics with interactive charts
- Asset allocation visualization
- Real-time portfolio insights

### Micro-Investing
- Automated spare-change roundups
- Investment allocation management
- Roundup transfer simulation
- Wealth accumulation tracking

### Stocks & Portfolio Management
- Stock portfolio management
- Asset creation, update, and deletion
- Portfolio allocation controls
- Investment monitoring dashboard

### Crypto Tracking
- Cryptocurrency price monitoring
- Holdings management
- Portfolio value calculation
- Multi-asset investment tracking

### Wallet System
- Wallet balance management
- UPI-based top-up simulation
- Transaction tracking
- Roundup fund transfers

### User Management
- OTP-based authentication workflow
- User profile management
- Preferences and notification settings
- KYC status tracking

### Gamification
- Achievement badges
- Reward points system
- Investment milestones
- Leaderboard functionality

---

## Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Recharts

### Backend
- FastAPI
- Pydantic
- Uvicorn

### Deployment
- Vercel (Frontend)
- Render (Backend)

---

## Project Architecture

text crescent-microinvestment-app/ ├── frontend/ │   ├── src/ │   ├── public/ │   └── React + Tailwind UI │ ├── backend/ │   ├── main.py │   ├── requirements.txt │   └── FastAPI APIs │ └── README.md 

## API Endpoints

### Core APIs
- GET /summary
- GET /portfolio
- GET /pnl
- GET /stocks
- POST /stocks
- PUT /stocks/{symbol}
- DELETE /stocks/{symbol}

### Wallet APIs
- POST /wallet/topup
- POST /roundups/transfer

### User APIs
- GET /user
- PUT /user
- GET /preferences
- PUT /preferences

### Crypto APIs
- GET /crypto
- GET /crypto/holdings

### Gamification APIs
- GET /gamification/points
- GET /gamification/badges
- GET /gamification/leaderboard

---

## Local Setup

### Backend

bash cd backend  python -m venv .venv  # Windows .venv\Scripts\activate  # Linux / Mac source .venv/bin/activate  pip install -r requirements.txt  uvicorn main:app --reload --port 8000 

Backend runs at:

text http://127.0.0.1:8000 

### Frontend

bash cd frontend  npm install  npm run dev 

Frontend runs at:

text http://127.0.0.1:5173 

---

## Deployment

### Frontend
Hosted on Vercel

https://crescent-microinvestment-app.vercel.app/

### Backend
Hosted on Render

https://crescent-microinvestment-app.onrender.com/

API Documentation:

https://crescent-microinvestment-app.onrender.com/docs

---

## Future Enhancements

- Real stock market API integration
- Real-time market data streaming
- AI-powered investment recommendations
- Mutual fund integration
- Goal-based investing
- Advanced risk analysis
- Transaction history persistence
- User authentication with JWT

---

## Author

Prerna Patil

Computer Science Undergraduate | Full-Stack Developer

GitHub: https://github.com/prerna-patil01
