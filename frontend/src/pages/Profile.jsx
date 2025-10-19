import { useEffect, useState } from 'react'
import { fetchJSON, putJSON } from '../lib/api'

export default function Profile(){
  const [user, setUser] = useState({ name:'', email:'', phone:'', kyc_status:'pending' })
  const [prefs, setPrefs] = useState({ roundup_increment: 10, notifications: { email:true, push:true, sms:false } })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    fetchJSON('/user').then(setUser).catch(()=>{})
    fetchJSON('/preferences').then(setPrefs).catch(()=>{})
  }, [])

  function validate(){
    const e = {}
    if(!user.name?.trim()) e.name = 'Name is required'
    const emailRe = /.+@.+\..+/
    if(!emailRe.test(user.email||'')) e.email = 'Enter a valid email'
    if(!user.phone?.trim() || user.phone.trim().length < 8) e.phone = 'Enter a valid phone'
    if(![1,5,10,100].includes(Number(prefs.roundup_increment))) e.roundup_increment = 'Choose 1, 5, 10, or 100'
    setErrors(e)
    return Object.keys(e).length===0
  }

  async function onSave(){
    if(!validate()) return
    setSaving(true); setMsg('')
    try{
      await putJSON('/user', user)
      await putJSON('/preferences', {
        roundup_increment: Number(prefs.roundup_increment),
        notifications: {
          email: !!prefs.notifications?.email,
          push: !!prefs.notifications?.push,
          sms: !!prefs.notifications?.sms,
        }
      })
      setMsg('Saved successfully')
    }finally{
      setSaving(false)
    }
  }

  return (
    <section className="py-14">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-4xl">Profile</h2>
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="card bg-cream">
          <div className="font-semibold text-lg">User Details</div>
          <div className="mt-4 grid gap-3">
            <div>
              <div className="text-sm mb-1">Name</div>
              <input value={user.name} onChange={e=>setUser({...user, name: e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" />
              {errors.name && <div className="text-xs text-red-600 mt-1">{errors.name}</div>}
            </div>
            <div>
              <div className="text-sm mb-1">Email</div>
              <input value={user.email} onChange={e=>setUser({...user, email: e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" />
              {errors.email && <div className="text-xs text-red-600 mt-1">{errors.email}</div>}
            </div>
            <div>
              <div className="text-sm mb-1">Phone</div>
              <input value={user.phone} onChange={e=>setUser({...user, phone: e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" />
              {errors.phone && <div className="text-xs text-red-600 mt-1">{errors.phone}</div>}
            </div>
            <div>
              <div className="text-sm mb-1">KYC Status</div>
              <select value={user.kyc_status} onChange={e=>setUser({...user, kyc_status: e.target.value})} className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60">
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
        <div className="card bg-cream">
          <div className="font-semibold text-lg">Preferences</div>
          <div className="mt-4">
            <div className="text-sm mb-1">Default Roundup Increment</div>
            <div className="flex gap-2">
              {[1,5,10,100].map(v => (
                <label key={v} className={"flex items-center gap-2 px-3 py-2 rounded border cursor-pointer " + (Number(prefs.roundup_increment)===v? 'border-gold':'border-charcoal/20')}>
                  <input type="radio" name="inc" checked={Number(prefs.roundup_increment)===v} onChange={()=>setPrefs({...prefs, roundup_increment: v})} /> ₹{v}
                </label>
              ))}
            </div>
            {errors.roundup_increment && <div className="text-xs text-red-600 mt-1">{errors.roundup_increment}</div>}
          </div>
          <div className="mt-4">
            <div className="text-sm mb-1">Notifications</div>
            <label className="flex items-center gap-2 py-1">
              <input type="checkbox" checked={!!prefs.notifications?.email} onChange={e=>setPrefs({...prefs, notifications:{...prefs.notifications, email:e.target.checked}})} /> Email
            </label>
            <label className="flex items-center gap-2 py-1">
              <input type="checkbox" checked={!!prefs.notifications?.push} onChange={e=>setPrefs({...prefs, notifications:{...prefs.notifications, push:e.target.checked}})} /> Push
            </label>
            <label className="flex items-center gap-2 py-1">
              <input type="checkbox" checked={!!prefs.notifications?.sms} onChange={e=>setPrefs({...prefs, notifications:{...prefs.notifications, sms:e.target.checked}})} /> SMS
            </label>
          </div>
          <button className="mt-6 btn-gold" disabled={saving} onClick={onSave}>{saving? 'Saving...' : 'Save Changes'}</button>
          {msg && <div className="mt-3 text-sm text-emerald-700">{msg}</div>}
        </div>
      </div>
    </section>
  )
}
