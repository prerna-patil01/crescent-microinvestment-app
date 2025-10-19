import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { postJSON } from '../lib/api'
import { login } from '../lib/auth'

function Shield({className=''}){
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3l7 3v6c0 5-3.5 9-7 9s-7-4-7-9V6l7-3z"/>
      <path d="M9.5 12.5l1.7 1.7 3.3-3.4"/>
    </svg>
  )
}

function Apple({className=''}){
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.456 2.2-1.2 2.99-.768.82-2.036 1.44-3.096 1.32-.144-1.08.48-2.24 1.2-3.02.792-.86 2.184-1.52 3.096-1.29zM21 17.29c-.588 1.34-1.332 2.67-2.388 3.85-1.02 1.14-2.304 2.14-3.84 2.16-1.68.04-2.232-1.04-4.152-1.04-1.92 0-2.52 1.02-4.176 1.06-1.56.06-2.748-1.18-3.768-2.32C1.8 19.38.6 16.75.6 14.28c0-2.82 1.764-4.32 3.504-4.36 1.512-.06 2.796 1.02 3.72 1.02.9 0 2.46-1.24 4.26-1.06.72.04 2.76.28 4.068 2.14-.108.06-2.424 1.42-2.4 4.16.024 3.3 2.928 4.38 3.24 4.48z"/>
    </svg>
  )
}

function Google({className=''}){
  return (
    <svg className={className} viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C33.64,6.053,29.084,4,24,4C12.955,4,4,12.955,4,24 s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,16.108,18.961,14,24,14c3.059,0,5.842,1.154,7.961,3.039 l5.657-5.657C33.64,6.053,29.084,4,24,4C16.318,4,9.676,8.337,6.306,14.691z"/>
      <path fill="#4CAF50" d="M24,44c4.997,0,9.549-1.915,13.018-5.042l-6.01-4.993C29.012,35.318,26.671,36,24,36 c-5.202,0-9.616-3.317-11.283-7.946l-6.49,5.005C9.551,39.556,16.227,44,24,44z"/>
      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.085,5.589 c0.001-0.001,0.002-0.001,0.003-0.002l6.01,4.993C36.896,39.251,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
    </svg>
  )
}

function Fingerprint({className=''}){
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2a7 7 0 0 0-7 7"/>
      <path d="M19 9a7 7 0 0 0-7-7"/>
      <path d="M5 12a7 7 0 0 0 7 7"/>
      <path d="M12 22a7 7 0 0 0 7-7"/>
      <path d="M8 12a4 4 0 0 0 4 4"/>
      <path d="M12 16a4 4 0 0 0 4-4"/>
    </svg>
  )
}

export default function Login(){
  const navigate = useNavigate()
  const [step, setStep] = useState('phone') // 'phone' | 'otp'
  const [country, setCountry] = useState('+91')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['','','',''])
  const inputsRef = useRef([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if(step === 'phone'){
      const el = document.getElementById('phone')
      if(el) el.focus()
    } else {
      inputsRef.current?.[0]?.focus()
    }
  }, [step])

  function handleOtpChange(idx, val){
    if(/^[0-9]?$/.test(val)){
      const next = [...otp]
      next[idx] = val
      setOtp(next)
      if(val && idx < next.length-1){
        inputsRef.current[idx+1]?.focus()
      }
    }
  }

  function allDigitsFilled(){
    return otp.every(d => d && d.length === 1)
  }

  async function onContinue(){
    if(step==='phone'){
      if(!phone || phone.trim().length < 8){
        setError('Enter a valid phone number')
        return
      }
      setError('')
      setLoading(true)
      try {
        await postJSON('/auth/otp/request', { phone: `${country} ${phone.trim()}` })
        setStep('otp')
      } finally {
        setLoading(false)
      }
    } else if(allDigitsFilled()){
      setLoading(true)
      try {
        const code = otp.join('')
        const res = await postJSON('/auth/otp/verify', { phone: `${country} ${phone.trim()}`, otp: code })
        if(res.status === 'verified'){
          login({ phone: `${country} ${phone.trim()}` })
          navigate('/dashboard')
        } else {
          setError('Invalid OTP. Try 1234 (sandbox).')
        }
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <section className="min-h-screen w-full relative overflow-hidden bg-gradient-to-b from-[#F5F1E6] via-[#F0EADA] to-[#E6F0EA]">
      <div className="relative z-10 grid md:grid-cols-2 min-h-screen">
        {/* Left hero */}
        <div className="flex items-center justify-center p-10">
          <div className="max-w-md">
            <div className="font-serif text-5xl leading-tight">Crescent</div>
            <div className="mt-4 h-1 w-24 gold-divider" />
            <p className="mt-6 font-serif text-3xl">Turn spare change into lasting wealth.</p>
            <p className="mt-4 text-walnut/90">A luxury micro-investment experience blending trust, calm, and financial sophistication.</p>
            <div className="mt-10 flex items-center gap-4 text-walnut/90">
              <Shield className="w-6 h-6" /> <span>Bank-level encryption</span>
              <Shield className="w-6 h-6" /> <span>Secure login</span>
            </div>
          </div>
        </div>

        {/* Right login card */}
        <div className="flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-md card">
            <div className="font-serif text-3xl">Welcome back</div>
            <p className="text-sm mt-1">Sign in to continue</p>

            {step==='phone' && (
              <div className="mt-8">
                <label className="text-sm mb-2 block">Phone number</label>
                <div className="flex gap-2">
                  <select value={country} onChange={e=>setCountry(e.target.value)} className="px-3 py-3 rounded-lg input-cream focus:outline-none">
                    <option>+91</option>
                    <option>+1</option>
                    <option>+44</option>
                  </select>
                  <div className="relative flex-1">
                    <input id="phone" value={phone} onChange={e=>setPhone(e.target.value)} placeholder=" " className="peer w-full px-3 py-3 rounded-lg input-cream focus:outline-none" />
                    <label className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-walnut/80 text-sm transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-xs">Phone number</label>
                  </div>
                </div>
                {error && <div className="text-xs text-red-600 mt-2">{error}</div>}
                <button disabled={loading} onClick={onContinue} className="mt-6 btn-gold w-full disabled:opacity-70 hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition">{loading? 'Please wait...' : 'Continue'}</button>

                <div className="mt-6 flex items-center gap-3">
                  <div className="h-px bg-black/10 flex-1" />
                  <div className="text-black/70 text-xs">or</div>
                  <div className="h-px bg-black/10 flex-1" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button className="flex items-center justify-center gap-2 input-cream rounded-lg py-3 border hover:bg-white/80 transition">
                    <Google className="w-5 h-5" /> Continue with Google
                  </button>
                  <button className="flex items-center justify-center gap-2 input-cream rounded-lg py-3 border hover:bg-white/80 transition">
                    <Apple className="w-5 h-5" /> Continue with Apple
                  </button>
                </div>

                <div className="mt-6 flex items-center justify-center gap-6 text-black/80">
                  <div className="flex items-center gap-2"><Fingerprint className="w-5 h-5"/> Fingerprint</div>
                  <div className="flex items-center gap-2"><Fingerprint className="w-5 h-5"/> Face ID</div>
                </div>
              </div>
            )}

            {step==='otp' && (
              <div className="mt-8">
                <div className="text-sm text-black/70">We sent an OTP to {country} {phone || 'your phone'}</div>
                <div className="mt-4 flex gap-3">
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={el => inputsRef.current[i] = el}
                      value={d}
                      onChange={e=>handleOtpChange(i, e.target.value)}
                      className="w-12 h-12 text-center rounded-lg input-cream border-gold/40 focus:outline-none text-xl"
                      inputMode="numeric"
                      maxLength={1}
                    />
                  ))}
                </div>
                {error && <div className="text-xs text-red-600 mt-2">{error}</div>}
                <button onClick={onContinue} disabled={!allDigitsFilled() || loading} className="mt-6 btn-gold w-full disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition">{loading? 'Verifying...' : 'Verify & Continue'}</button>
                <div className="mt-3 text-xs text-black/70">Auto-read OTP <span className="opacity-60">(placeholder)</span></div>
                <button className="mt-3 text-sm text-gold hover:underline" onClick={()=>setStep('phone')}>Use a different number</button>
              </div>
            )}

            <div className="mt-10 text-sm text-black/80 flex items-center justify-between">
              <div>
                New to Crescent? <NavLink to="/" className="text-gold hover:underline">Sign Up</NavLink>
              </div>
              <div className="space-x-4">
                <a href="#" className="hover:underline">Privacy</a>
                <a href="#" className="hover:underline">Terms</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
