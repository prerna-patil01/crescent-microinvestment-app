import { NavLink } from 'react-router-dom'
import { useState } from 'react'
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

export default function AddFunds(){
  const [amount, setAmount] = useState('1000')
  const [method, setMethod] = useState('UPI')
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [result, setResult] = useState(null)

  function onSubmit(){
    const val = Number(amount)
    if(isNaN(val) || val <= 0){
      setError('Enter a valid positive amount.')
      return
    }
    setError('')
    setConfirmOpen(true)
  }

  async function confirmTopup(){
    setConfirmOpen(false)
    const json = await postJSON('/wallet/topup', { amount: Number(amount), method })
    setResult(json)
  }

  return (
    <section className="py-16 bg-gradient-to-b from-[#F5F1E6] via-[#F0EADA] to-[#E6F0EA]">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-4xl">Wallet</h2>
        <Tabs />
      </div>

      <div className="mt-8 max-w-xl card bg-cream">
        <div className="font-semibold text-lg">Add Funds</div>
        <div className="mt-4">
          <div className="text-sm mb-1">Amount (₹)</div>
          <input value={amount} onChange={e=>setAmount(e.target.value)} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" />
          {error && <div className="text-xs text-red-600 mt-1">{error}</div>}
        </div>
        <div className="mt-4">
          <div className="text-sm mb-1">Payment Method</div>
          <select value={method} onChange={e=>setMethod(e.target.value)} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60">
            <option>UPI</option>
            <option>Card</option>
            <option>Netbanking</option>
          </select>
        </div>
        <button className="mt-6 btn-gold" onClick={onSubmit}>Confirm Top-up</button>
        {result && (
          <div className="mt-3 text-sm text-emerald-700">Success. New balance: ₹ {Number(result.balance).toFixed(2)}</div>
        )}
      </div>
      {confirmOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <div className="card w-full max-w-md">
            <div className="font-serif text-xl">Confirm Top-up</div>
            <div className="mt-2 text-sm text-charcoal/80">Amount: ₹{Number(amount).toFixed(2)} via {method}</div>
            <div className="mt-5 flex gap-2 justify-end">
              <button className="px-3 py-2 rounded border border-charcoal/20" onClick={()=>setConfirmOpen(false)}>Cancel</button>
              <button className="btn-gold" onClick={confirmTopup}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
