import { useEffect, useMemo, useState } from 'react'
import { fetchJSON } from '../lib/api'
import { PieChart, Pie, Cell, Tooltip, LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts'

const COLORS = ['#065f46', '#d4af37', '#6b7280'] // emerald, gold, gray

export default function Portfolio(){
  const [data, setData] = useState({ total: 0, allocations: [] })
  const [pnl, setPnl] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load(){
    try{
      setLoading(true)
      const [res, line] = await Promise.all([
        fetchJSON('/portfolio'),
        fetchJSON('/pnl')
      ])
      setData(res)
      setPnl(line)
      setError('')
    }catch(e){
      setError('Failed to load portfolio')
    }finally{
      setLoading(false)
    }
  }
  useEffect(()=>{ load() }, [])

  const pie = useMemo(() => (data.allocations||[]).map(a => ({ name: a.label, value: Number(a.value)||0 })), [data])
  const totalValue = Number(data.total||0)
  const insights = useMemo(() => {
    const allocs = (data.allocations||[]).filter(a=>Number(a.value)>0)
    if(allocs.length===0) return []
    const max = allocs.reduce((p,c)=> c.value>p.value? c:p, allocs[0])
    const min = allocs.reduce((p,c)=> c.value<p.value? c:p, allocs[0])
    const diversification = allocs.length
    const maxPct = totalValue? (max.value/totalValue*100):0
    return [
      `Top allocation: ${max.label} (${maxPct.toFixed(1)}%)`,
      `Least allocation: ${min.label}`,
      `Diversification: ${diversification} asset classes`,
      totalValue>0 ? `Projected corpus: steady SIPs could 12–18% grow YoY (illustrative)` : `Add funds to start compounding`
    ]
  }, [data, totalValue])

  return (
    <section className="py-16 bg-gradient-to-b from-[#F5F1E6] via-[#F0EADA] to-[#E6F0EA]">
      <div className="text-center">
        <h2 className="font-serif text-5xl">Portfolio Overview</h2>
        <div className="mt-3 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      </div>

      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="font-semibold mb-2">Allocation</div>
          {loading ? (
            <div className="text-sm text-charcoal/70">Loading...</div>
          ) : pie.length===0 ? (
            <div className="text-sm text-charcoal/70">No allocation data yet.</div>
          ) : (
            <div className="w-full flex items-center justify-center">
              <PieChart width={360} height={260}>
                <Pie data={pie} dataKey="value" nameKey="name" outerRadius={100} innerRadius={50} paddingAngle={2}>
                  {pie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </div>
          )}
        </div>
        <div className="card">
          <div className="font-semibold mb-2">Summary</div>
          {loading ? (
            <div className="text-sm text-charcoal/70">Loading...</div>
          ) : (
            <>
              <div className="text-sm text-charcoal/70">Total value (est.):</div>
              <div className="text-2xl font-serif">₹ {totalValue.toFixed(2)}</div>
            </>
          )}
          <div className="mt-4 divide-y divide-gold/20">
            {(data.allocations||[]).map(a => (
              <div key={a.label} className="flex items-center justify-between py-2 text-sm">
                <div>{a.label}</div>
                <div>₹ {Number(a.value||0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="font-semibold mb-2">Insights</div>
          {loading ? (
            <div className="text-sm text-charcoal/70">Crunching numbers…</div>
          ) : insights.length===0 ? (
            <div className="text-sm text-charcoal/70">Start by adding funds to see insights.</div>
          ) : (
            <ul className="list-disc pl-5 text-sm text-charcoal/90 space-y-2">
              {insights.map((t,i)=>(<li key={i}>{t}</li>))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-8 card">
        <div className="font-semibold mb-2">Performance (PnL)</div>
        {loading ? (
          <div className="text-sm text-charcoal/70">Loading chart…</div>
        ) : pnl.length===0 ? (
          <div className="text-sm text-charcoal/70">No PnL data yet.</div>
        ) : (
          <div style={{width:'100%', height:260}}>
            <ResponsiveContainer>
              <LineChart data={pnl} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <XAxis dataKey="date" hide tick={{fontSize:10}} />
                <YAxis hide />
                <Tooltip formatter={(v)=>[`₹ ${Number(v).toFixed(2)}`, 'Value']} labelFormatter={(l)=>`Date: ${l}`} />
                <Line type="monotone" dataKey="value" stroke="#0E5A3A" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  )
}
