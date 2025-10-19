import { useEffect, useMemo, useState } from 'react'
import { fetchJSON, postJSON, putJSON, del } from '../lib/api'

function valid(plan){
  const e = {}
  if(!plan.symbol?.trim()) e.symbol = 'Symbol is required'
  if(!plan.name?.trim()) e.name = 'Name is required'
  if(!(Number(plan.amount)>0)) e.amount = 'Amount must be > 0'
  if(!['daily','weekly','monthly'].includes(plan.frequency)) e.frequency = 'Choose daily/weekly/monthly'
  if(!plan.start_date) e.start_date = 'Start date required'
  return e
}

export default function SIPs(){
  const [list, setList] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ symbol:'', name:'', amount:'1000', frequency:'monthly', start_date:'', active:true })
  const [errors, setErrors] = useState({})

  async function load(){
    const data = await fetchJSON('/sips')
    setList(data)
  }
  useEffect(()=>{ load() }, [])

  function openNew(){
    setForm({ symbol:'', name:'', amount:'1000', frequency:'monthly', start_date:'', active:true })
    setErrors({}); setModal(true)
  }
  function openEdit(p){
    setForm({ ...p, amount: String(p.amount) })
    setErrors({}); setModal(true)
  }
  async function onSave(){
    const err = valid({ ...form, amount: Number(form.amount) })
    setErrors(err)
    if(Object.keys(err).length) return
    if(form.id){
      await putJSON(`/sips/${form.id}`, { ...form, amount: Number(form.amount) })
    }else{
      await postJSON('/sips', { ...form, amount: Number(form.amount) })
    }
    setModal(false); await load()
  }
  async function onDelete(id){
    await del(`/sips/${id}`)
    await load()
  }
  async function toggleActive(p){
    await putJSON(`/sips/${p.id}`, { active: !p.active, symbol:p.symbol, name:p.name, amount:p.amount, frequency:p.frequency, start_date:p.start_date })
    await load()
  }

  return (
    <section className="py-16 bg-gradient-to-b from-[#f7f3e9] via-[#f0eadc] to-[#e6f4ef]">
      <div className="text-center">
        <h2 className="font-serif text-5xl text-emerald-900">SIPs</h2>
        <div className="mt-3 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      </div>
      <div className="mt-6 flex items-center justify-end">
        <button className="px-5 py-2 rounded-full border border-gold text-gold hover:bg-white/30 transition" onClick={openNew}>New SIP</button>
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        {list.map(p => (
          <div key={p.id} className="rounded-xl border border-gold/30 bg-white/40 backdrop-blur-sm p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-serif text-xl text-emerald-900">{p.name} <span className="text-emerald-900/70 text-sm">({p.symbol})</span></div>
                <div className="text-sm text-emerald-900/80">₹{Number(p.amount).toFixed(2)} · {p.frequency} · start {p.start_date}</div>
                <div className={"mt-1 text-xs " + (p.active? 'text-emerald-700':'text-emerald-900/60')}>{p.active? 'Active':'Paused'}</div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-2 rounded border border-gold/40 text-emerald-900 hover:bg-white/40" onClick={()=>openEdit(p)}>Edit</button>
                <button className="px-3 py-2 rounded border border-emerald-900/20 text-emerald-900/80" onClick={()=>toggleActive(p)}>{p.active? 'Pause':'Resume'}</button>
                <button className="px-3 py-2 rounded border border-red-300 text-red-700 hover:bg-red-50" onClick={()=>onDelete(p.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="rounded-xl border border-gold/40 bg-cream w-full max-w-lg p-5">
            <div className="flex items-center justify-between">
              <div className="font-serif text-2xl">{form.id? 'Edit SIP':'New SIP'}</div>
              <button onClick={()=>setModal(false)} className="text-charcoal/60">✕</button>
            </div>
            <div className="mt-4 grid md:grid-cols-2 gap-3">
              <div>
                <div className="text-sm mb-1">Symbol</div>
                <input value={form.symbol} onChange={e=>setForm({...form, symbol:e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70" />
                {errors.symbol && <div className="text-xs text-red-600 mt-1">{errors.symbol}</div>}
              </div>
              <div>
                <div className="text-sm mb-1">Name</div>
                <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70" />
                {errors.name && <div className="text-xs text-red-600 mt-1">{errors.name}</div>}
              </div>
              <div>
                <div className="text-sm mb-1">Amount (₹)</div>
                <input value={form.amount} onChange={e=>setForm({...form, amount:e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70" />
                {errors.amount && <div className="text-xs text-red-600 mt-1">{errors.amount}</div>}
              </div>
              <div>
                <div className="text-sm mb-1">Frequency</div>
                <select value={form.frequency} onChange={e=>setForm({...form, frequency:e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
                {errors.frequency && <div className="text-xs text-red-600 mt-1">{errors.frequency}</div>}
              </div>
              <div className="md:col-span-2">
                <div className="text-sm mb-1">Start Date</div>
                <input type="date" value={form.start_date} onChange={e=>setForm({...form, start_date:e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/70" />
                {errors.start_date && <div className="text-xs text-red-600 mt-1">{errors.start_date}</div>}
              </div>
              <label className="flex items-center gap-2 md:col-span-2">
                <input type="checkbox" checked={!!form.active} onChange={e=>setForm({...form, active:e.target.checked})} /> Active
              </label>
            </div>
            <button className="mt-5 btn-gold" onClick={onSave}>{form.id? 'Save Changes':'Create SIP'}</button>
          </div>
        </div>
      )}
    </section>
  )
}
