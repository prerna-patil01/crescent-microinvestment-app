import { NavLink } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { postJSON, fetchJSON } from '../lib/api'

function Tabs(){
  const base = 'px-3 py-2 rounded border'
  return (
    <div className="flex gap-2 text-sm">
      <NavLink to="/wallet/add-funds" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Add Funds</NavLink>
      <NavLink to="/wallet/round-up" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Round Up</NavLink>
      <NavLink to="/payments/scan-qr" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Scan QR</NavLink>
      <NavLink to="/payments/contacts" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Pay Contacts</NavLink>
    </div>
  )
}

const MOCK_TXNS = [
  { id: 1, merchant: 'Cafe Aura', amount: 172.50, date: '2025-10-10' },
  { id: 2, merchant: 'MetroCard', amount: 49.00, date: '2025-10-11' },
  { id: 3, merchant: 'Green Grocer', amount: 313.75, date: '2025-10-12' },
  { id: 4, merchant: 'Book Nook', amount: 589.20, date: '2025-10-13' },
]

function roundupTo(n, inc){
  // round up to the next multiple of inc (10/100/1000)
  const target = Math.ceil(n / inc) * inc
  return Number((target - n).toFixed(2))
}

export default function RoundUp(){
  const [selected, setSelected] = useState([]) // ids
  const [increment, setIncrement] = useState(10) // 10 | 100 | 1000
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    // Load preferred increment if available
    fetchJSON('/preferences').then(p => {
      if([1,5,10,100].includes(p.roundup_increment)){
        setIncrement(p.roundup_increment)
      }
    }).catch(()=>{})
  }, [])

  const rows = useMemo(() => MOCK_TXNS.map(t => ({ ...t, spare: roundupTo(t.amount, increment) })), [increment])
  const total = rows.filter(r=>selected.includes(r.id)).reduce((acc, r) => acc + r.spare, 0)

  function toggle(id){
    setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id])
  }

  function openConfirm(){
    if(total === 0) return
    setConfirmOpen(true)
  }

  async function confirmTransfer(){
    setConfirmOpen(false)
    const items = rows.filter(r=>selected.includes(r.id)).map(r => ({ id: r.id, amount: r.amount, spare: r.spare }))
    const json = await postJSON('/roundups/transfer', { increment, items })
    alert(`Success. Transferred ₹${json.transferred.toFixed(2)}. New balance: ₹${json.balance.toFixed(2)}`)
  }

  return (
    <section className="py-16 bg-gradient-to-b from-[#F5F1E6] via-[#F0EADA] to-[#E6F0EA]">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-4xl">Wallet</h2>
        <Tabs />
      </div>

      <div className="mt-8 card">
        <div className="font-semibold text-lg">Round Up Recent Transactions</div>
        <div className="mt-3 text-sm">
          <div className="text-charcoal/80 mb-1">Round up to next:</div>
          <div className="flex gap-2">
            {[10,100,1000].map(v => (
              <label key={v} className="flex items-center gap-2 px-3 py-2 rounded border cursor-pointer " style={{borderColor: (increment===v? 'rgba(212,175,55,0.6)':'rgba(31,41,55,0.2)')}}>
                <input type="radio" name="inc" checked={increment===v} onChange={()=>setIncrement(v)} /> ₹{v}
              </label>
            ))}
          </div>
        </div>
        <div className="mt-4 divide-y divide-gold/20">
          {rows.map(r => (
            <label key={r.id} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={selected.includes(r.id)} onChange={()=>toggle(r.id)} />
                <div>
                  <div className="font-medium">{r.merchant}</div>
                  <div className="text-xs text-charcoal/70">{r.date}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm">₹ {r.amount.toFixed(2)}</div>
                <div className="text-xs text-emerald-700">Roundup: ₹ {r.spare.toFixed(2)}</div>
              </div>
            </label>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-charcoal/70">Total Roundup</div>
          <div className="font-semibold">₹ {total.toFixed(2)}</div>
        </div>
        <button className="mt-4 btn-gold" disabled={total===0} onClick={openConfirm}>Confirm Transfer</button>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <div className="card w-full max-w-md">
            <div className="font-serif text-xl">Confirm Roundup Transfer</div>
            <div className="mt-2 text-sm text-charcoal/80">{selected.length} transactions selected. Increment: ₹{increment}</div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-charcoal/70">Total</div>
              <div className="font-semibold">₹ {total.toFixed(2)}</div>
            </div>
            <div className="mt-5 flex gap-2 justify-end">
              <button className="px-3 py-2 rounded border border-charcoal/20" onClick={()=>setConfirmOpen(false)}>Cancel</button>
              <button className="btn-gold" onClick={confirmTransfer}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
