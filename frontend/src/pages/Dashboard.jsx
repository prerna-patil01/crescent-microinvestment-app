import { useEffect, useState } from 'react'
import { fetchJSON } from '../lib/api'
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function Dashboard(){
  const [summary, setSummary] = useState(null)
  const [pnl, setPnl] = useState([])
  const [portfolio, setPortfolio] = useState([])
  const [kpis, setKpis] = useState({ sips: 0, roundupsMonth: 0, top: null })

  useEffect(() => {
    fetchJSON('/summary').then(setSummary)
    fetchJSON('/pnl').then(setPnl)
    fetchJSON('/portfolio').then((p) => {
      // Accept both array-of-slices or object with allocations
      if (Array.isArray(p)) {
        setPortfolio(p)
      } else if (p && Array.isArray(p.allocations)) {
        const COLORS = ['#0f766e', '#f59e0b', '#d4af37', '#334155', '#6b7280']
        setPortfolio(p.allocations.map((a, i) => ({ name: a.label, value: a.value, color: COLORS[i % COLORS.length] })))
      } else {
        setPortfolio([])
      }
    })
    ;(async () => {
      const [sips, rnd, live] = await Promise.all([
        fetchJSON('/sips').catch(()=>[]),
        fetchJSON('/roundups').catch(()=>({this_month:0})),
        fetchJSON('/stocks/live').catch(()=>[]),
      ])
      const active = Array.isArray(sips) ? sips.filter(s=>s.active).length : 0
      const top = Array.isArray(live) && live.length ? live.reduce((p,c)=> (c.change_pct||0) > (p.change_pct||0) ? c : p, live[0]) : null
      setKpis({ sips: active, roundupsMonth: Number(rnd.this_month||0), top })
    })()
  }, [])

  return (
    <section className="py-16 bg-gradient-to-b from-[#f7f3e9] via-[#f0eadc] to-[#e6f4ef]">
      <h2 className="font-serif text-5xl text-emerald-900 text-center">Dashboard</h2>
      <div className="mt-3 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      {!summary ? (
        <div className="mt-8">Loading...</div>
      ) : (
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm p-5">
            <div className="text-sm text-emerald-900/80">Wallet</div>
            <div className="font-serif text-2xl text-emerald-900">₹ {summary.wallet_balance.toLocaleString()}</div>
          </div>
          <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm p-5">
            <div className="text-sm text-emerald-900/80">Invested</div>
            <div className="font-serif text-2xl text-emerald-900">₹ {summary.total_invested.toLocaleString()}</div>
          </div>
          <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm p-5">
            <div className="text-sm text-emerald-900/80">Roundups (lifetime)</div>
            <div className="font-serif text-2xl text-emerald-900">₹ {summary.total_roundups.toLocaleString()}</div>
            <div className="text-xs text-emerald-900/70 mt-1">This month: ₹ {Number(kpis.roundupsMonth||0).toFixed(2)}</div>
          </div>
        </div>
      )}

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm h-80 p-4">
          <div className="font-serif text-lg text-emerald-900 mb-3">P&L</div>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart data={pnl}>
              <CartesianGrid stroke="#eee" strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#0f766e" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm h-80 p-4">
          <div className="font-serif text-lg text-emerald-900 mb-3">Portfolio Allocation</div>
          <ResponsiveContainer width="100%" height="90%">
            <PieChart>
              <Pie dataKey="value" data={portfolio} innerRadius={60} outerRadius={90}>
                {portfolio.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color || ['#0f766e','#f59e0b','#d4af37','#334155','#6b7280'][idx % 5]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* KPIs row 2 */}
      <div className="mt-8 grid md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm p-5">
          <div className="text-sm text-emerald-900/80">Active SIPs</div>
          <div className="font-serif text-2xl text-emerald-900">{kpis.sips}</div>
        </div>
        <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm p-5">
          <div className="text-sm text-emerald-900/80">Top Performer</div>
          <div className="text-sm text-emerald-900/80">{kpis.top ? `${kpis.top.name} (${kpis.top.symbol})` : '—'}</div>
          {kpis.top && <div className={("font-serif text-xl ") + ((kpis.top.change_pct||0) >= 0 ? 'text-emerald-900' : 'text-red-700')}>{kpis.top.change_pct}%</div>}
        </div>
        <div className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm p-5">
          <div className="text-sm text-emerald-900/80">Badges</div>
          <a href="/achievements" className="font-serif text-lg text-gold hover:underline">View Achievements →</a>
        </div>
      </div>
    </section>
  )
}
