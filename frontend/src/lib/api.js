export const API_BASE = 'https://crescent-microinvestment-app.onrender.com'

// ---- Local mock state helpers ----
const SKEY = {
  stocks: 'crescent.mock.stocks',
  user: 'crescent.mock.user',
  prefs: 'crescent.mock.prefs',
  wallet: 'crescent.mock.wallet.balance',
  txns: 'crescent.mock.wallet.txns',
  watch: 'crescent.mock.watchlist',
  orders: 'crescent.mock.orders'
}

function readLS(key, fallback){
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback } catch { return fallback }
}
function writeLS(key, val){
  try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
}
function emit(evt){ try{ window.dispatchEvent(new Event(evt)) }catch{} }

function seedIfEmpty(){
  const stocks = readLS(SKEY.stocks, null)
  if(!stocks){
    writeLS(SKEY.stocks, [
      { symbol:'TCS', name:'Tata Consultancy Services', type:'equity', sector:'IT Services', price:3675.25, change_pct:0.8, allocation: 10, tags: ['it','largecap'] },
      { symbol:'INFY', name:'Infosys', type:'equity', sector:'IT Services', price:1498.90, change_pct:-0.3, allocation: 5, tags: ['it'] },
      { symbol:'RELIANCE', name:'Reliance Industries', type:'equity', sector:'Energy & Materials', price:2435.10, change_pct:0.5, allocation: 8, tags:['conglomerate'] },
    ])
  }
  const user = readLS(SKEY.user, null)
  if(!user){
    writeLS(SKEY.user, { name:'Aarav Mehta', email:'aarav@example.com', phone:'+91 90000 12345', kyc_status:'pending' })
  }
  const prefs = readLS(SKEY.prefs, null)
  if(!prefs){
    writeLS(SKEY.prefs, { roundup_increment: 10, notifications: { email:true, push:true, sms:false } })
  }
  if(readLS(SKEY.wallet, null) === null){
    writeLS(SKEY.wallet, 2845.5)
  }
  if(!readLS(SKEY.txns, null)){
    writeLS(SKEY.txns, [
      { id:1, type:'topup', method:'UPI', amount:1000, date:'2025-10-10' },
      { id:2, type:'roundup', method:'auto', amount:156.2, date:'2025-10-11' },
    ])
  }
  if(!readLS(SKEY.orders, null)){
    writeLS(SKEY.orders, [])
  }
}
seedIfEmpty()

// ---- Mock implementations ----
async function mockGET(path){
  if(path === '/summary'){
    return { wallet_balance: 2845.5, total_invested: 15230.75, total_roundups: 987.4, pnl: 532.1 }
  }
  if(path === '/portfolio'){
    const stocks = readLS(SKEY.stocks, [])
    const stocks_total = stocks.reduce((s,a)=>s+(Number(a.price)||0), 0)
    const crypto_total = 0
    const sips_year = 1000 * 12
    const total = stocks_total + crypto_total + sips_year
    return { total, allocations:[
      { label:'Stocks', value: stocks_total },
      { label:'SIPs (yr)', value: sips_year },
      { label:'Crypto', value: crypto_total },
    ]}
  }
  if(path === '/pnl'){
    return [
      { date:'2025-09-01', value:100 },
      { date:'2025-09-10', value:220 },
      { date:'2025-09-20', value:180 },
      { date:'2025-10-01', value:350 },
      { date:'2025-10-10', value:420 },
    ]
  }
  if(path === '/stocks'){
    return readLS(SKEY.stocks, [])
  }
  if(path === '/stocks/catalog'){
    return [
      { symbol:'TCS', name:'Tata Consultancy Services', sector:'IT', price:3675.25, change_pct:0.8, pe:30.1, mcap:'₹13.4T', high52: 4200, low52: 3050 },
      { symbol:'RELIANCE', name:'Reliance Industries', sector:'Energy', price:2435.10, change_pct:0.5, pe:28.2, mcap:'₹16.0T', high52: 2650, low52: 2005 },
      { symbol:'HDFCBANK', name:'HDFC Bank', sector:'Banking', price:1502.45, change_pct:0.2, pe:22.9, mcap:'₹11.3T', high52: 1705, low52: 1400 },
      { symbol:'INFY', name:'Infosys', sector:'IT', price:1498.90, change_pct:-0.3, pe:27.5, mcap:'₹6.3T', high52: 1680, low52: 1210 },
      { symbol:'ITC', name:'ITC', sector:'FMCG', price:456.50, change_pct:-0.2, pe:26.4, mcap:'₹5.7T', high52: 499, low52: 380 },
      { symbol:'BAJFINANCE', name:'Bajaj Finance', sector:'NBFC', price:7250.40, change_pct:1.1, pe:35.2, mcap:'₹4.4T', high52: 8000, low52: 5400 },
      { symbol:'SBIN', name:'State Bank of India', sector:'Banking', price:610.25, change_pct:0.6, pe:14.8, mcap:'₹5.4T', high52: 650, low52: 500 },
      { symbol:'ICICIBANK', name:'ICICI Bank', sector:'Banking', price:980.30, change_pct:0.4, pe:20.5, mcap:'₹7.0T', high52: 1040, low52: 830 },
      { symbol:'WIPRO', name:'Wipro', sector:'IT', price:478.60, change_pct:0.3, pe:23.1, mcap:'₹2.6T', high52: 545, low52: 380 },
      { symbol:'LT', name:'Larsen & Toubro', sector:'Engineering', price:3260.10, change_pct:0.9, pe:29.4, mcap:'₹4.7T', high52: 3400, low52: 2450 },
    ]
  }
  if(path.startsWith('/stocks/details')){
    const q = new URLSearchParams(path.split('?')[1]||'')
    const sym = (q.get('symbol')||'').toUpperCase()
    const cat = await mockGET('/stocks/catalog')
    const found = cat.find(s=>s.symbol===sym)
    return found || { symbol:sym, name:sym, sector:'—', price:0, change_pct:0, pe:0, mcap:'—', high52:0, low52:0 }
  }
  if(path.startsWith('/stocks/history')){
    const q = new URLSearchParams(path.split('?')[1]||'')
    const sym = (q.get('symbol')||'').toUpperCase()
    // generate deterministic mock history
    const base = (await mockGET('/stocks/details?symbol='+sym)).price || 100
    const arr = Array.from({length:24}, (_,i)=>({ t:`D-${24-i}`, p: Number((base * (1 + Math.sin(i/4)/25 + (i-12)/600)).toFixed(2)) }))
    return { symbol:sym, series: arr }
  }
  if(path === '/stocks/live'){
    const stocks = readLS(SKEY.stocks, [])
    // simulate small random price moves
    return stocks.map(s => {
      const jitter = (Math.random()-0.5) * 0.01 // ±1%
      const price = Math.max(1, Number(s.price||0) * (1 + jitter))
      const change_pct = Math.max(-9.9, Math.min(9.9, (s.change_pct||0) + jitter*100))
      return { ...s, price: Number(price.toFixed(2)), change_pct: Number(change_pct.toFixed(2)) }
    })
  }
  if(path === '/market/sectors'){
    return ['IT Services','Banks','Energy & Materials','FMCG','Auto','Telecom','Pharma']
  }
  if(path === '/user'){
    return readLS(SKEY.user, { name:'', email:'', phone:'', kyc_status:'pending' })
  }
  if(path === '/preferences'){
    return readLS(SKEY.prefs, { roundup_increment:10, notifications:{ email:true, push:true, sms:false } })
  }
  if(path === '/crypto'){
    return [
      {symbol:'BTC', name:'Bitcoin', price:58500.12, change_pct:1.2, market_cap:'$1.14T'},
      {symbol:'ETH', name:'Ethereum', price:2950.55, change_pct:2.1, market_cap:'$354B'},
      {symbol:'ADA', name:'Cardano', price:0.42, change_pct:-0.6, market_cap:'$14B'},
      {symbol:'MATIC', name:'Polygon', price:0.78, change_pct:0.9, market_cap:'$7B'},
      {symbol:'SOL', name:'Solana', price:165.30, change_pct:-0.8, market_cap:'$75B'},
    ]
  }
  if(path === '/crypto/holdings'){
    return [{symbol:'BTC', qty:0.01, value:585.0}, {symbol:'ETH', qty:0.5, value:1475.275}]
  }
  if(path === '/roundups'){
    return { today: 23.4, this_week:156.2, this_month:612.85 }
  }
  if(path === '/wallet/txns'){
    return readLS(SKEY.txns, [])
  }
  if(path === '/wallet/balance'){
    return { balance: Number(readLS(SKEY.wallet, 0)) }
  }
  if(path === '/gamification/points'){
    return { points: 420 }
  }
  if(path === '/gamification/badges'){
    return { badges: [
      { key:'penny_saver', name:'Penny Saver', desc:'First ₹100 saved', icon:'coin', unlocked:true, progress:100, goal:100 },
      { key:'wealth_builder', name:'Wealth Builder', desc:'₹5,000 invested', icon:'arrow', unlocked:false, progress:1200, goal:5000 },
      { key:'consistent', name:'Consistent', desc:'30 days streak', icon:'streak', unlocked:false, progress:12, goal:30 },
      { key:'diversifier', name:'Diversifier', desc:'Hold 4+ assets', icon:'grid', unlocked:true, progress:4, goal:4 },
    ] }
  }
  if(path === '/gamification/leaderboard'){
    return { leaders: [ {name:'Aarav', points:420}, {name:'Diya', points:380}, {name:'Karan', points:340} ] }
  }
  if(path === '/orders'){
    return readLS(SKEY.orders, [])
  }
  return { ok:true }
}

async function mockPOST(path, body){
  if(path === '/auth/otp/request'){
    return { status:'sent' }
  }
  if(path === '/auth/otp/verify'){
    return { status: body?.otp === '1234' ? 'verified' : 'invalid' }
  }
  if(path === '/stocks'){
    const stocks = readLS(SKEY.stocks, [])
    const sym = String(body.symbol || '').toUpperCase()
    const exists = stocks.find(s=>s.symbol===sym)
    if(!exists){
      stocks.push({ symbol:sym, name: body.name || sym, type: body.type || 'equity', sector: body.sector || 'Others', price: Number(body.price)||0, change_pct: Number(body.change_pct)||0, allocation:0, tags:[] })
      writeLS(SKEY.stocks, stocks)
    }
    return exists || stocks.find(s=>s.symbol===sym)
  }
  if(path === '/invest'){
    return { status:'success', payment:'razorpay_sandbox_placeholder', details: body }
  }
  if(path === '/trade/crypto'){
    return { status:'success', details: body }
  }
  if(path === '/orders'){
    const orders = readLS(SKEY.orders, [])
    const nid = (orders.at(-1)?.id || 0) + 1
    const now = new Date().toISOString()
    const record = { id:nid, ts:now, ...body }
    orders.push(record)
    writeLS(SKEY.orders, orders)
    return { status:'accepted', order: record }
  }
  if(path === '/wallet/topup'){
    const bal = Number(readLS(SKEY.wallet, 0)) + Number(body?.amount||0)
    writeLS(SKEY.wallet, bal)
    const txns = readLS(SKEY.txns, [])
    const nid = (txns.at(-1)?.id || 0) + 1
    txns.push({ id:nid, type:'topup', method: String(body?.method||'UPI'), amount: Number(body?.amount||0), date: new Date().toISOString().slice(0,10) })
    writeLS(SKEY.txns, txns)
    emit('wallet:changed')
    return { status:'success', balance: bal, method: body?.method || 'UPI' }
  }
  if(path === '/roundups/transfer'){
    const amt = Array.isArray(body?.items)? body.items.reduce((s,i)=> s + Number(i.spare||0), 0) : 0
    const bal = Number(readLS(SKEY.wallet, 0)) + amt
    writeLS(SKEY.wallet, bal)
    const txns = readLS(SKEY.txns, [])
    const nid = (txns.at(-1)?.id || 0) + 1
    txns.push({ id:nid, type:'roundup', method:'auto', amount: Number(amt||0), date: new Date().toISOString().slice(0,10) })
    writeLS(SKEY.txns, txns)
    emit('wallet:changed')
    return { status:'success', transferred: amt, balance: bal }
  }
  return { ok:true }
}

async function mockPUT(path, body){
  if(path.startsWith('/stocks/')){
    const sym = path.split('/')[2].toUpperCase()
    const stocks = readLS(SKEY.stocks, [])
    const idx = stocks.findIndex(s=>s.symbol===sym)
    if(idx>=0){
      stocks[idx] = { ...stocks[idx], ...body, tags: body?.tags || stocks[idx].tags }
      writeLS(SKEY.stocks, stocks)
      return stocks[idx]
    }
    return { error:'not_found' }
  }
  if(path === '/user'){
    const next = { ...readLS(SKEY.user, {}), ...body }
    writeLS(SKEY.user, next)
    return next
  }
  if(path === '/preferences'){
    const next = { ...readLS(SKEY.prefs, {}), ...body }
    writeLS(SKEY.prefs, next)
    return next
  }
  return { ok:true }
}

async function mockDEL(path){
  if(path.startsWith('/stocks/')){
    const sym = path.split('/')[2].toUpperCase()
    const stocks = readLS(SKEY.stocks, [])
    const next = stocks.filter(s=>s.symbol!==sym)
    writeLS(SKEY.stocks, next)
    return { status:'deleted' }
  }
  return { ok:true }
}

// ---- Primary API with fallback ----
async function tryFetch(url, init){
  try {
    const res = await fetch(url, init)
    if(!res.ok) throw new Error('Network error')
    return await res.json()
  } catch(e) {
    return null
  }
}

export async function fetchJSON(path){
  const live = await tryFetch(`${API_BASE}${path}`)
  if(live !== null) return live
  return mockGET(path)
}

export async function postJSON(path, body){
  const live = await tryFetch(`${API_BASE}${path}`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
  if(live !== null) return live
  return mockPOST(path, body)
}

export async function putJSON(path, body){
  const live = await tryFetch(`${API_BASE}${path}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
  if(live !== null) return live
  return mockPUT(path, body)
}

export async function del(path){
  const live = await tryFetch(`${API_BASE}${path}`, { method:'DELETE' })
  if(live !== null) return live
  return mockDEL(path)
}
