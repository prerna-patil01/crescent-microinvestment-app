import { NavLink } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { postJSON } from '../lib/api'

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

const CONTACTS = [
  { name: 'Aarav Mehta', upi: 'aarav@okicici' },
  { name: 'Diya Shah', upi: 'diyashah@okaxis' },
  { name: 'Karan Gupta', upi: 'karan.g@okhdfc' },
  { name: 'Meera Iyer', upi: 'meera@oksbi' },
  { name: 'Rohit Kumar', upi: 'rohitk@okpaytm' },
]

export default function PayContacts(){
  const [query, setQuery] = useState('')
  const [amount, setAmount] = useState('250')
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return CONTACTS.filter(c => c.name.toLowerCase().includes(q) || c.upi.toLowerCase().includes(q))
  }, [query])

  async function sendPayment(){
    if(!selected) return
    const json = await postJSON('/payments/upi/initiate', { name: selected.name, upi: selected.upi, amount: Number(amount), note: 'Crescent' })
    if(json.upi_link){
      window.location.href = json.upi_link
    }
  }

  return (
    <section className="py-14">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-4xl">Payments</h2>
        <Tabs />
      </div>

      <div className="mt-8 grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 card bg-cream">
          <div className="flex items-center justify-between">
            <div className="font-semibold text-lg">Contacts</div>
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name or UPI ID" className="px-3 py-2 rounded border border-gold/30 bg-white/60 text-sm" />
          </div>
          <div className="mt-4 divide-y divide-gold/20">
            {filtered.map(c => (
              <label key={c.upi} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-charcoal/70">{c.upi}</div>
                </div>
                <input type="radio" name="contact" checked={selected?.upi===c.upi} onChange={()=>setSelected(c)} />
              </label>
            ))}
          </div>
        </div>
        <div className="card bg-cream">
          <div className="font-semibold mb-2">Send Payment</div>
          <div className="text-sm mb-1">Amount (₹)</div>
          <input value={amount} onChange={e=>setAmount(e.target.value)} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" />
          <button className="mt-4 btn-gold w-full" disabled={!selected} onClick={sendPayment}>Send</button>
          <div className="mt-3 text-xs text-charcoal/70">UPI payment simulation placeholder.</div>
        </div>
      </div>
    </section>
  )
}
