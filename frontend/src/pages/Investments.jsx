import { useEffect, useRef, useState } from 'react'
import { fetchJSON, API_BASE, postJSON, putJSON, del } from '../lib/api'

export default function Investments(){
  const [assets, setAssets] = useState([])
  const [live, setLive] = useState([])
  const [investModal, setInvestModal] = useState(null) // {symbol, name}
  const [source, setSource] = useState('wallet')
  const [amount, setAmount] = useState('500')
  const [q, setQ] = useState('')
  const [sectors, setSectors] = useState([])
  const [sector, setSector] = useState('All')
  const [watch, setWatch] = useState(()=>{
    try{ return new Set(JSON.parse(localStorage.getItem('crescent.mock.watchlist')||'[]')) }catch{ return new Set() }
  })
  const [catalog, setCatalog] = useState([])
  const [showSuggest, setShowSuggest] = useState(false)

  // New state for management features
  const [importOpen, setImportOpen] = useState(false)
  const [manualSymbol, setManualSymbol] = useState('')
  const [manualName, setManualName] = useState('')
  // Inline edit state
  const [editingSymbol, setEditingSymbol] = useState(null)
  const [editAllocation, setEditAllocation] = useState('10')
  const [editTags, setEditTags] = useState('')
  // Validation / errors
  const [importErrors, setImportErrors] = useState([])
  const [manualError, setManualError] = useState('')
  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null)
  const fileRef = useRef(null)

  useEffect(() => {
    async function init(){
      const [stockList, cats, sects] = await Promise.all([
        fetchJSON('/stocks').catch(()=>[]),
        fetchJSON('/stocks/catalog').catch(()=>[]),
        fetchJSON('/market/sectors').catch(()=>[]),
      ])
      setCatalog(cats)
      setSectors(sects)
      if(!stockList || stockList.length===0){
        // auto-seed top 10 from catalog
        await Promise.all((cats.slice(0,10)||[]).map(s => postJSON('/stocks', { symbol:s.symbol, name:s.name, price:s.price, type:'equity', change_pct:s.change_pct, sector:s.sector }).catch(()=>null)))
        const fresh = await fetchJSON('/stocks').catch(()=>[])
        setAssets(fresh)
      } else {
        setAssets(stockList)
      }
    }
    init()
    const loadLive = async ()=>{
      try{ const l = await fetchJSON('/stocks/live'); setLive(l) }catch{}
    }
    loadLive()
    const id = setInterval(loadLive, 10000)
    return () => clearInterval(id)
  }, [])

  const CATALOG = [
    { symbol:'TCS', name:'Tata Consultancy Services', price:3675.25, change_pct:0.8 },
    { symbol:'INFY', name:'Infosys', price:1498.90, change_pct:-0.3 },
    { symbol:'RELIANCE', name:'Reliance Industries', price:2435.10, change_pct:0.5 },
    { symbol:'HDFCBANK', name:'HDFC Bank', price:1502.45, change_pct:0.2 },
    { symbol:'ICICIBANK', name:'ICICI Bank', price:980.30, change_pct:0.4 },
    { symbol:'HINDUNILVR', name:'Hindustan Unilever', price:2499.10, change_pct:-0.1 },
    { symbol:'TATAMOTORS', name:'Tata Motors', price:715.60, change_pct:1.1 },
    { symbol:'SBIN', name:'State Bank of India', price:610.25, change_pct:0.6 },
    { symbol:'BHARTIARTL', name:'Bharti Airtel', price:920.80, change_pct:0.7 },
    { symbol:'ITC', name:'ITC', price:456.50, change_pct:-0.2 },
  ]

  async function addFromCatalog(){
    await Promise.all(CATALOG.map(s => postJSON('/stocks', { symbol:s.symbol, name:s.name, price:s.price, type:'equity', change_pct:s.change_pct }).catch(()=>null)))
    const fresh = await fetchJSON('/stocks')
    setAssets(fresh)
  }

  async function invest(){
    try {
      const json = await postJSON('/invest', { source, symbol: investModal.symbol, amount: Number(amount) })
      alert(`Simulated Razorpay flow: ${json?.status || 'success'}`)
    } catch (e) {
      alert('Investment failed. Please try again.')
    } finally {
      setInvestModal(null)
    }
  }

  function onImportCSV(e){
    const file = e.target.files?.[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || '')
      // CSV: symbol,name,price
      const rows = text.split(/\r?\n/).filter(Boolean)
      const errs = []
      const imported = []
      rows.forEach((row, idx) => {
        const parts = row.split(',')
        if(parts.length < 1){
          errs.push(`Row ${idx+1}: empty row`)
          return
        }
        const symbol = (parts[0]||'').trim()
        const name = (parts[1]||'').trim() || symbol
        const priceStr = (parts[2]||'').trim()
        if(!symbol){
          errs.push(`Row ${idx+1}: missing symbol`)
          return
        }
        const validSymbol = /^[A-Za-z0-9.-]{1,10}$/.test(symbol)
        if(!validSymbol){ errs.push(`Row ${idx+1}: invalid symbol '${symbol}'`) }
        const price = priceStr ? Number(priceStr) : 0
        if(priceStr && isNaN(price)){ errs.push(`Row ${idx+1}: invalid price '${priceStr}'`) }
        if(validSymbol){
          imported.push({ symbol: symbol.toUpperCase(), name: name || symbol.toUpperCase(), type: 'equity', price: isNaN(price)?0:price, change_pct: 0, allocation: 0, tags: [] })
        }
      })
      setImportErrors(errs)
      if(imported.length){
        // Create each on backend
        Promise.all(imported.map(item => postJSON('/stocks', { symbol: item.symbol, name: item.name, price: item.price, type: item.type, change_pct: item.change_pct })))
          .then(async () => {
            const fresh = await fetchJSON('/stocks')
            setAssets(fresh)
          })
      }
      setImportOpen(false)
    }
    reader.readAsText(file)
  }

  function onAddManual(){
    const sym = manualSymbol.trim()
    const nm = manualName.trim()
    const valid = /^[A-Za-z0-9.-]{1,10}$/.test(sym)
    if(!sym || !valid){
      setManualError('Enter a valid symbol (A–Z, 0–9, dot or dash, up to 10 chars).')
      return
    }
    postJSON('/stocks', { symbol: sym.toUpperCase(), name: nm || sym.toUpperCase(), type: 'equity', price: 0, change_pct: 0 })
      .then(async () => {
        const fresh = await fetchJSON('/stocks')
        setAssets(fresh)
      })
    setManualSymbol(''); setManualName(''); setImportOpen(false)
    setManualError('')
  }

  function onDeleteConfirm(){
    if(!deleteTarget) return
    del(`/stocks/${deleteTarget.symbol}`)
      .then(async () => {
        const fresh = await fetchJSON('/stocks')
        setAssets(fresh)
      })
    setDeleteTarget(null)
  }

  function onEditSave(symbol){
    putJSON(`/stocks/${symbol}`, { allocation: Number(editAllocation)||0, tags: editTags.split(',').map(t=>t.trim()).filter(Boolean) })
      .then(async () => {
        const fresh = await fetchJSON('/stocks')
        setAssets(fresh)
      })
    setEditingSymbol(null)
  }

  async function ensureStock(sym){
    const up = String(sym||'').toUpperCase()
    const exists = assets.find(a=>a.symbol===up)
    if(exists) return exists
    const fromCat = (catalog||[]).find(x=>x.symbol===up) || CATALOG.find(x=>x.symbol===up)
    if(fromCat){
      await postJSON('/stocks', { symbol: fromCat.symbol, name: fromCat.name, price: fromCat.price||0, type:'equity', change_pct: fromCat.change_pct||0, sector: fromCat.sector||'Others' })
      const fresh = await fetchJSON('/stocks')
      setAssets(fresh)
      return fresh.find(a=>a.symbol===up)
    }
    return null
  }

  function toggleWatch(sym){
    setWatch(prev => {
      const next = new Set(Array.from(prev))
      if(next.has(sym)) next.delete(sym); else next.add(sym)
      try{ localStorage.setItem('crescent.mock.watchlist', JSON.stringify(Array.from(next))) }catch{}
      return next
    })
  }

  const filteredBase = assets
    .filter(a => sector==='All' || (a.sector||'')===sector)
    .filter(a => {
      const qq = q.trim().toLowerCase()
      if(!qq) return true
      return a.symbol.toLowerCase().includes(qq) || (a.name||'').toLowerCase().includes(qq)
    })

  const liveMap = Object.fromEntries((live||[]).map(s=>[s.symbol, s]))
  const filteredList = filteredBase.map(a => liveMap[a.symbol] ? { ...a, price: liveMap[a.symbol].price, change_pct: liveMap[a.symbol].change_pct } : a)

  return (
    <section className="py-16 relative bg-gradient-to-b from-[#F5F1E6] via-[#F0EADA] to-[#E6F0EA]">
      <div className="pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(ellipse_at_top,_rgba(238,234,223,0.08),transparent_60%)]" />
      <div className="relative">
        <div className="text-center">
          <h2 className="font-serif text-5xl text-emerald-900">Investments</h2>
          <div className="mt-3 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 relative">
            <input value={q} onChange={e=>{ setQ(e.target.value); setShowSuggest(true) }} onBlur={()=>setTimeout(()=>setShowSuggest(false),150)} placeholder="Search stocks..." className="px-4 py-2 rounded-full border border-gold/40 bg-white/70" />
            {showSuggest && q.trim().length>=2 && (
              <div className="absolute top-full left-0 mt-2 w-72 rounded-xl border border-gold/40 bg-white/90 backdrop-blur-sm shadow-[0_12px_28px_rgba(0,0,0,0.12)] z-40">
                {(catalog.filter(c => c.symbol.toLowerCase().includes(q.toLowerCase()) || c.name.toLowerCase().includes(q.toLowerCase())).slice(0,8)).map(c => (
                  <button key={c.symbol} className="w-full text-left px-3 py-2 hover:bg-amber-50/80 flex items-center justify-between" onMouseDown={async()=>{ await ensureStock(c.symbol); setQ(c.symbol); setShowSuggest(false) }}>
                    <span>{c.name} <span className="text-black/60">({c.symbol})</span></span>
                    <span className={(c.change_pct>=0? 'text-emerald-700':'text-red-600')+" text-sm"}>{c.change_pct}%</span>
                  </button>
                ))}
              </div>
            )}
            <select value={sector} onChange={e=>setSector(e.target.value)} className="px-4 py-2 rounded-full border border-gold/40 bg-white/70">
              <option>All</option>
              {sectors.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={addFromCatalog} className="px-5 py-2 rounded-full border border-gold text-gold hover:bg-white/10 transition">Add from Catalog</button>
            <button onClick={()=>setImportOpen(true)} className="px-5 py-2 rounded-full border border-gold text-gold hover:bg-white/10 transition">Import Stocks</button>
          </div>
        </div>
      </div>

      <div className="relative mt-10 grid md:grid-cols-2 gap-6">
        {filteredList.map(a => (
          <div key={a.symbol} className="rounded-xl border border-gold/30 bg-white/70 backdrop-blur-sm p-5 text-charcoal shadow-[0_8px_30px_rgba(0,0,0,0.10)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-serif text-xl text-emerald-900">{a.name} <span className="text-charcoal/60 text-sm">({a.symbol})</span></div>
                <div className={("text-sm mt-1 ") + (a.change_pct>=0? 'text-emerald-700':'text-red-600')}>
                  ₹ {a.price.toLocaleString()} ({a.change_pct}%)
                </div>
                {editingSymbol === a.symbol ? (
                  <div className="mt-3">
                    <div className="text-sm mb-1">Target Allocation (%)</div>
                    <input value={editAllocation} onChange={e=>setEditAllocation(e.target.value)} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70 text-charcoal" />
                    <div className="text-sm mb-1 mt-3">Custom Tags (comma separated)</div>
                    <input value={editTags} onChange={e=>setEditTags(e.target.value)} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70 text-charcoal" />
                    <div className="mt-3 flex gap-2">
                      <button className="btn-gold" onClick={()=>onEditSave(a.symbol)}>Save</button>
                      <button className="px-3 py-2 rounded border border-charcoal/20 text-charcoal/80 hover:bg-white/60" onClick={()=>setEditingSymbol(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mt-2 text-xs text-charcoal/70">Allocation: {a.allocation}%</div>
                    {a.tags?.length>0 && <div className="mt-1 text-xs text-charcoal/70">Tags: {a.tags.join(', ')}</div>}
                  </>
                )}
              </div>
              <div className="flex gap-2 items-center">
                <button aria-label="Watch" title="Watch" className={(watch.has(a.symbol)? 'text-gold':'text-charcoal/40')+" px-2 text-xl"} onClick={()=>toggleWatch(a.symbol)}>★</button>
                {editingSymbol === a.symbol ? null : (
                  <button className="px-3 py-2 rounded border border-gold/40 text-charcoal hover:bg-white/90" onClick={() => { setEditingSymbol(a.symbol); setEditAllocation(String(a.allocation || 0)); setEditTags((a.tags || []).join(', ')); }}>Edit</button>
                )}
                <button className="px-3 py-2 rounded border border-red-300 text-red-700 hover:bg-red-50" onClick={()=>setDeleteTarget(a)}>Delete</button>
                <button className="btn-gold" onClick={() => setInvestModal(a)}>Invest</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Invest Modal */}
      {investModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <div className="rounded-xl border border-gold/40 bg-cream w-full max-w-md p-5">
            <div className="flex items-center justify-between">
              <div className="font-serif text-2xl">Invest in {investModal.name}</div>
              <button onClick={() => setInvestModal(null)} className="text-charcoal/60">✕</button>
            </div>
            <div className="mt-4">
              <div className="text-sm mb-2">Source</div>
              <div className="flex gap-2">
                <button onClick={()=>setSource('wallet')} className={"px-3 py-2 rounded border " + (source==='wallet'?'border-gold text-charcoal':'border-charcoal/20 text-charcoal/70')}>Wallet</button>
                <button onClick={()=>setSource('roundups')} className={"px-3 py-2 rounded border " + (source==='roundups'?'border-gold text-charcoal':'border-charcoal/20 text-charcoal/70')}>Roundups</button>
              </div>
              <div className="mt-4">
                <div className="text-sm mb-1">Amount (₹)</div>
                <input value={amount} onChange={e=>setAmount(e.target.value)} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" />
              </div>
              <button className="mt-6 btn-gold w-full" onClick={invest}>Proceed with Razorpay (Sandbox)</button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {importOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <div className="rounded-xl border border-gold/40 bg-cream w-full max-w-lg p-5">
            <div className="flex items-center justify-between">
              <div className="font-serif text-2xl">Import Stocks</div>
              <button onClick={() => setImportOpen(false)} className="text-charcoal/60">✕</button>
            </div>
            <div className="mt-4 grid md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold mb-2">Upload CSV</div>
                <input ref={fileRef} type="file" accept=".csv" onChange={onImportCSV} className="block w-full text-sm" />
                <div className="text-xs text-charcoal/70 mt-2">Format: symbol,name,price</div>
              </div>
              <div>
                <div className="font-semibold mb-2">Add Manually</div>
                <input value={manualSymbol} onChange={e=>setManualSymbol(e.target.value)} placeholder="Symbol (e.g. TCS)" className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60 mb-2" />
                <input value={manualName} onChange={e=>setManualName(e.target.value)} placeholder="Name (optional)" className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" />
                <button onClick={onAddManual} className="mt-3 btn-gold">Add</button>
                {manualError && <div className="mt-2 text-xs text-red-600">{manualError}</div>}
              </div>
            </div>
            {importErrors.length>0 && (
              <div className="mt-4 p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700">
                <div className="font-semibold mb-1">Import warnings</div>
                <ul className="list-disc pl-5 space-y-0.5">
                  {importErrors.map((e,i)=>(<li key={i}>{e}</li>))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <div className="rounded-xl border border-gold/40 bg-cream w-full max-w-md p-5">
            <div className="font-serif text-xl">Delete {deleteTarget.name} ({deleteTarget.symbol})?</div>
            <div className="mt-3 text-sm text-charcoal/70">This will remove the stock from your list. You can re-import it later.</div>
            <div className="mt-5 flex gap-2 justify-end">
              <button className="px-3 py-2 rounded border border-charcoal/20" onClick={()=>setDeleteTarget(null)}>Cancel</button>
              <button className="px-3 py-2 rounded border border-red-300 text-red-700 hover:bg-red-50" onClick={onDeleteConfirm}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
