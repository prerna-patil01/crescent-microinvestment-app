import { useEffect, useMemo, useState } from 'react'
import { fetchJSON, postJSON } from '../lib/api'
import { LineChart, Line, ResponsiveContainer } from 'recharts'

export default function Crypto(){
  const [prices, setPrices] = useState([])
  const [holdings, setHoldings] = useState([])
  const [trade, setTrade] = useState(null) // {symbol, side, amount}
  const [amt, setAmt] = useState('1000')

  async function load(){
    const [p, h] = await Promise.all([
      fetchJSON('/crypto'),
      fetchJSON('/crypto/holdings')
    ])
    setPrices(p)
    setHoldings(h)
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 10000)
    return () => clearInterval(id)
  }, [])

  const totalValue = holdings.reduce((a, h) => a + (h.value||0), 0)
  const series = useMemo(()=>{
    // generate small sparkline series for each coin deterministically from price
    return Object.fromEntries(prices.map(p => {
      const base = Number(p.price)||0
      const arr = Array.from({length:12}, (_,i)=>({ x:i, y: Number((base * (1 + Math.sin((i+1)/3)/50 + (i-6)/1200)).toFixed(2)) }))
      return [p.symbol, arr]
    }))
  }, [prices])

  async function onTradeConfirm(){
    const res = await postJSON('/trade/crypto', { symbol: trade.symbol, side: trade.side, amount: Number(amt)||0 })
    alert(`${res.status}: ${trade.side.toUpperCase()} ${trade.symbol} worth ₹${Number(amt).toFixed(2)}`)
    setTrade(null)
  }

  return (
    <section className="py-14">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-4xl">Crypto</h2>
      </div>

      <div className="mt-8 grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 card bg-cream">
          <div className="font-semibold mb-3">Market</div>
          <div className="divide-y divide-gold/20">
            {prices.map(c => (
              <div key={c.symbol} className="grid grid-cols-12 items-center py-3 gap-3">
                <div className="col-span-4">
                  <div className="font-medium">{c.name} <span className="text-charcoal/60 text-sm">({c.symbol})</span></div>
                  <div className="text-xs text-charcoal/70">MCap: {c.market_cap||'—'}</div>
                </div>
                <div className="col-span-4" style={{width:'100%', height:36}}>
                  <ResponsiveContainer>
                    <LineChart data={series[c.symbol]||[]}> 
                      <Line type="monotone" dataKey="y" stroke={c.change_pct>=0? '#0E5A3A':'#b91c1c'} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="col-span-2 text-right">
                  <div className={("text-sm ") + (c.change_pct>=0? 'text-emerald-700':'text-red-600')}>₹ {c.price.toLocaleString()}</div>
                  <div className={("text-xs ") + (c.change_pct>=0? 'text-emerald-700':'text-red-600')}>({c.change_pct}%)</div>
                </div>
                <div className="col-span-2 flex gap-2 justify-end">
                  <button className="px-3 py-1 rounded border border-gold/40" onClick={()=>{ setTrade({symbol:c.symbol, side:'buy'}); setAmt('1000') }}>Buy</button>
                  <button className="px-3 py-1 rounded border border-gold/40" onClick={()=>{ setTrade({symbol:c.symbol, side:'sell'}); setAmt('1000') }}>Sell</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card bg-cream">
          <div className="font-semibold mb-2">Your Holdings</div>
          <div className="text-sm text-charcoal/70">Total value: ₹ {totalValue.toFixed(2)}</div>
          <div className="mt-3 divide-y divide-gold/20">
            {holdings.map(h => (
              <div key={h.symbol} className="flex items-center justify-between py-2 text-sm">
                <div>{h.symbol}</div>
                <div className="text-charcoal/80">{h.qty} • ₹{(h.value||0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {trade && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="rounded-xl border border-gold/40 bg-cream w-full max-w-md p-5">
            <div className="flex items-center justify-between">
              <div className="font-serif text-2xl">{trade.side==='buy'?'Buy':'Sell'} {trade.symbol}</div>
              <button onClick={()=>setTrade(null)} className="text-charcoal/60">✕</button>
            </div>
            <div className="mt-4">
              <div className="text-sm mb-1">Amount (₹)</div>
              <input value={amt} onChange={e=>setAmt(e.target.value)} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70" />
            </div>
            <button className="mt-5 btn-gold" onClick={onTradeConfirm}>Confirm</button>
          </div>
        </div>
      )}
    </section>
  )
}
