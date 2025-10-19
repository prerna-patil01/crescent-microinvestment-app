from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional

app = FastAPI(title="Cres-cent Mock API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Asset(BaseModel):
    symbol: str
    name: str
    type: str
    price: float
    change_pct: float

class Summary(BaseModel):
    wallet_balance: float
    total_invested: float
    total_roundups: float
    pnl: float

@app.get("/")
def root():
    return {
        "service": "Cres-cent Mock API",
        "status": "running",
        "endpoints": [
            "/",
            "/health",
            "/summary",
            "/portfolio",
            "/pnl",
            "/assets",
            "/roundups",
            "/invest",
            "/docs",
            "/redoc",
        ],
        "docs": "/docs"
    }

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/summary", response_model=Summary)
def get_summary():
    return Summary(
        wallet_balance=2845.50,
        total_invested=15230.75,
        total_roundups=987.40,
        pnl=532.10,
    )

@app.get("/portfolio")
def get_portfolio():
    # Pie data
    return [
        {"name": "Equity", "value": 55, "color": "#0f766e"},
        {"name": "Debt", "value": 20, "color": "#f59e0b"},
        {"name": "Gold", "value": 15, "color": "#d4af37"},
        {"name": "Crypto", "value": 10, "color": "#334155"},
    ]

@app.get("/pnl")
def get_pnl():
    # Simple line timeseries
    return [
        {"date": "2025-09-01", "value": 100},
        {"date": "2025-09-10", "value": 220},
        {"date": "2025-09-20", "value": 180},
        {"date": "2025-10-01", "value": 350},
        {"date": "2025-10-10", "value": 420},
    ]

@app.get("/assets", response_model=List[Asset])
def get_assets():
    return [
        Asset(symbol="TCS", name="Tata Consultancy Services", type="equity", price=3675.25, change_pct=0.8),
        Asset(symbol="INFY", name="Infosys", type="equity", price=1498.90, change_pct=-0.3),
        Asset(symbol="BTC", name="Bitcoin", type="crypto", price=58500.12, change_pct=1.2),
        Asset(symbol="ETH", name="Ethereum", type="crypto", price=2950.55, change_pct=2.1),
    ]

@app.get("/roundups")
def get_roundups():
    # Simulated daily roundup spare change
    return {
        "today": 23.40,
        "this_week": 156.20,
        "this_month": 612.85,
    }

class InvestRequest(BaseModel):
    source: str  # 'wallet' or 'roundups'
    symbol: str
    amount: float

@app.post("/invest")
def invest(req: InvestRequest):
    return {"status": "success", "payment": "razorpay_sandbox_placeholder", "details": req.dict()}

# -----------------------------
# Mock persistent state (in-memory)
stocks_db: Dict[str, Dict] = {
    "TCS": {"symbol": "TCS", "name": "Tata Consultancy Services", "type": "equity", "price": 3675.25, "change_pct": 0.8, "allocation": 0, "tags": []},
    "INFY": {"symbol": "INFY", "name": "Infosys", "type": "equity", "price": 1498.90, "change_pct": -0.3, "allocation": 0, "tags": []},
}
wallet_state = {"balance": 2845.50}
otp_store: Dict[str, str] = {}
user_state: Dict[str, Optional[str]] = {
    "name": "Aarav Mehta",
    "email": "aarav@example.com",
    "phone": "+91 90000 12345",
    "kyc_status": "pending",  # pending|verified|rejected
}
preferences_state: Dict[str, object] = {
    "roundup_increment": 10,
    "notifications": {"email": True, "push": True, "sms": False},
}
sips_db: List[Dict] = [
    {"id": 1, "symbol": "SBI", "name": "State Bank of India", "amount": 1000.0, "frequency": "monthly", "start_date": "2025-10-01", "active": True},
]
crypto_prices: Dict[str, float] = {"BTC": 58500.12, "ETH": 2950.55, "SOL": 165.3}
crypto_change: Dict[str, float] = {"BTC": 1.2, "ETH": 2.1, "SOL": -0.8}
crypto_holdings: Dict[str, float] = {"BTC": 0.01, "ETH": 0.5, "SOL": 3.0}
points_state: Dict[str, int] = {"points": 420}
badges_state: List[Dict] = [
    {"key": "penny_saver", "name": "Penny Saver", "desc": "First ₹100 saved", "icon": "coin", "unlocked": True, "progress": 100, "goal": 100},
    {"key": "wealth_builder", "name": "Wealth Builder", "desc": "₹5,000 invested", "icon": "arrow", "unlocked": False, "progress": 1200, "goal": 5000},
    {"key": "consistent", "name": "Consistent", "desc": "30 days streak", "icon": "streak", "unlocked": False, "progress": 12, "goal": 30},
    {"key": "diversifier", "name": "Diversifier", "desc": "Hold 4+ assets", "icon": "grid", "unlocked": True, "progress": 4, "goal": 4},
]
leaderboard_state: List[Dict] = [
    {"name": "Aarav", "points": 420},
    {"name": "Diya", "points": 380},
    {"name": "Karan", "points": 340},
]

class StockCreate(BaseModel):
    symbol: str
    name: Optional[str] = None
    type: Optional[str] = "equity"
    price: Optional[float] = 0
    change_pct: Optional[float] = 0

class StockUpdate(BaseModel):
    allocation: Optional[float] = None
    tags: Optional[List[str]] = None

@app.get("/stocks")
def list_stocks():
    return list(stocks_db.values())

@app.post("/stocks")
def create_stock(stock: StockCreate):
    sym = stock.symbol.upper()
    stocks_db[sym] = {
        "symbol": sym,
        "name": stock.name or sym,
        "type": stock.type or "equity",
        "price": stock.price or 0,
        "change_pct": stock.change_pct or 0,
        "allocation": 0,
        "tags": [],
    }
    return stocks_db[sym]

@app.put("/stocks/{symbol}")
def update_stock(symbol: str, upd: StockUpdate):
    sym = symbol.upper()
    if sym not in stocks_db:
        return {"error": "not_found"}
    if upd.allocation is not None:
        stocks_db[sym]["allocation"] = upd.allocation
    if upd.tags is not None:
        stocks_db[sym]["tags"] = upd.tags
    return stocks_db[sym]

@app.delete("/stocks/{symbol}")
def delete_stock(symbol: str):
    sym = symbol.upper()
    if sym in stocks_db:
        del stocks_db[sym]
    return {"status": "deleted"}

class TopupRequest(BaseModel):
    amount: float
    method: str

@app.post("/wallet/topup")
def wallet_topup(req: TopupRequest):
    wallet_state["balance"] += req.amount
    return {"status": "success", "balance": wallet_state["balance"], "method": req.method}

class RoundupItem(BaseModel):
    id: int
    amount: float
    spare: float

class RoundupTransferRequest(BaseModel):
    increment: int
    items: List[RoundupItem]

@app.post("/roundups/transfer")
def roundups_transfer(req: RoundupTransferRequest):
    total = sum(i.spare for i in req.items)
    wallet_state["balance"] += total
    return {"status": "success", "transferred": total, "balance": wallet_state["balance"]}

class PaymentInitiateRequest(BaseModel):
    name: str
    upi: str
    amount: float
    note: Optional[str] = None

@app.post("/payments/upi/initiate")
def payments_initiate(req: PaymentInitiateRequest):
    link = f"upi://pay?pa={req.upi}&pn={req.name}&am={req.amount:.2f}&cu=INR&tn={req.note or 'Cres-cent'}"
    return {"status": "ready", "upi_link": link}

class OTPRequest(BaseModel):
    phone: str

class OTPVerify(BaseModel):
    phone: str
    otp: str

@app.post("/auth/otp/request")
def otp_request(req: OTPRequest):
    # For sandbox, always set '1234'
    otp_store[req.phone] = "1234"
    return {"status": "sent"}

@app.post("/auth/otp/verify")
def otp_verify(req: OTPVerify):
    valid = otp_store.get(req.phone) == req.otp
    return {"status": "verified" if valid else "invalid"}

# -----------------------------
# User and Preferences
class UserProfile(BaseModel):
    name: str
    email: str
    phone: str
    kyc_status: str

class Preferences(BaseModel):
    roundup_increment: int
    notifications: Dict[str, bool]

@app.get("/user")
def get_user():
    return user_state

@app.put("/user")
def put_user(profile: UserProfile):
    user_state.update(profile.dict())
    return user_state

@app.get("/preferences")
def get_prefs():
    return preferences_state

@app.put("/preferences")
def put_prefs(prefs: Preferences):
    preferences_state.update(prefs.dict())
    return preferences_state

# -----------------------------
# SIPs CRUD
class SIPPlan(BaseModel):
    id: Optional[int] = None
    symbol: str
    name: str
    amount: float
    frequency: str  # daily|weekly|monthly
    start_date: str
    active: bool = True

@app.get("/sips")
def list_sips():
    return sips_db

@app.post("/sips")
def create_sip(plan: SIPPlan):
    nid = (max([p["id"] for p in sips_db]) + 1) if sips_db else 1
    data = plan.dict()
    data["id"] = nid
    sips_db.append(data)
    return data

@app.put("/sips/{sid}")
def update_sip(sid: int, plan: SIPPlan):
    for i, p in enumerate(sips_db):
        if p["id"] == sid:
            merged = {**p, **{k: v for k, v in plan.dict().items() if v is not None}}
            merged["id"] = sid
            sips_db[i] = merged
            return merged
    return {"error": "not_found"}

@app.delete("/sips/{sid}")
def delete_sip(sid: int):
    global sips_db
    sips_db = [p for p in sips_db if p["id"] != sid]
    return {"status": "deleted"}

# -----------------------------
# Crypto endpoints
@app.get("/crypto")
def crypto_list():
    return [{"symbol": s, "name": s, "price": crypto_prices[s], "change_pct": crypto_change.get(s, 0)} for s in crypto_prices]

@app.get("/crypto/holdings")
def crypto_get_holdings():
    return [{"symbol": s, "qty": q, "value": q * crypto_prices.get(s, 0)} for s, q in crypto_holdings.items()]

# -----------------------------
# Portfolio overview
@app.get("/portfolio")
def portfolio_overview():
    # Stocks total (allocation not monetary here, just price sum demo)
    stocks_total = sum(a["price"] for a in stocks_db.values())
    # SIP yearly projection (simplified 12x for monthly, 52x weekly, 365x daily)
    freq_mult = {"monthly": 12, "weekly": 52, "daily": 365}
    sips_total_year = sum(p["amount"] * freq_mult.get(p["frequency"], 12) for p in sips_db if p.get("active"))
    # Crypto total
    crypto_total = sum(q * crypto_prices.get(s, 0) for s, q in crypto_holdings.items())
    total = stocks_total + sips_total_year + crypto_total
    alloc = [
        {"label": "Stocks", "value": stocks_total},
        {"label": "SIPs (yr)", "value": sips_total_year},
        {"label": "Crypto", "value": crypto_total},
    ]
    return {"total": total, "allocations": alloc}

# -----------------------------
# Gamification endpoints
@app.get("/gamification/points")
def gam_points():
    return points_state

@app.get("/gamification/badges")
def gam_badges():
    return {"badges": badges_state}

@app.get("/gamification/leaderboard")
def gam_leaderboard():
    return {"leaders": leaderboard_state}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
