import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchJSON } from '../lib/api'

function Avatar(){
  return (
    <div className="w-8 h-8 rounded-full border border-gold/60 bg-white/60 text-emerald-900 flex items-center justify-center font-serif">C</div>
  )
}

function Bubble({role, children}){
  const isUser = role === 'user'
  return (
    <div className={"max-w-[80%] rounded-xl px-4 py-3 " + (isUser? 'ml-auto bg-emerald-900 text-cream':'mr-auto bg-white/70 text-emerald-900 border border-gold/30 backdrop-blur-sm')}>{children}</div>
  )
}

export default function CresaChat(){
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [list, setList] = useState([
    { role: 'assistant', text: 'Hello, I am Cresa. How may I assist you today?' }
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [speakOut, setSpeakOut] = useState(true)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const recogRef = useRef(null)
  const bodyRef = useRef(null)

  // Lightweight knowledgebase (expandable). This keeps everything private/local.
  const kb = useMemo(() => ({
    sip: {
      title: 'Systematic Investment Plans (SIPs)',
      text: 'SIPs let you invest a fixed amount at regular intervals into mutual funds. Benefits include rupee-cost averaging, discipline, and compounding. To start, choose frequency (monthly/weekly), amount, and a fund aligned to your risk profile.'
    },
    tax: {
      title: 'Taxes (India) — Basics',
      text: 'In India, capital gains tax depends on asset class and holding period. Equity LTCG beyond ₹1L is taxed at 10% without indexation; STCG on equity at 15%. Debt funds are taxed per slab on gains. Always verify with current CBDT/IT rules.'
    },
    crypto: {
      title: 'Crypto Regulations (India)',
      text: 'Currently, VDA gains in India face a 30% tax plus 4% cess; 1% TDS applies on certain transfers. No set-off of losses between coins. Consider risk, custody, and compliance. Policies evolve—review the latest notifications.'
    },
    budgeting: {
      title: 'Budgeting & Savings',
      text: 'Adopt a 50/30/20 or pay-yourself-first approach. Automate savings, maintain a 6–12 month emergency fund, and track spends. Roundups convert micro-spends into micro-investments seamlessly.'
    },
    fintrend: {
      title: 'Fintech Trends',
      text: 'Embedded finance, real-time payments, UPI innovations, tokenized assets, and AI-driven financial advice are shaping modern personal finance.'
    }
  }), [])

  function speak(text){
    try {
      if(!speakOut) return
      const synth = window.speechSynthesis
      if(!synth) return
      const u = new SpeechSynthesisUtterance(text)
      u.rate = 1
      u.pitch = 1
      u.lang = 'en-IN'
      synth.cancel()
      synth.speak(u)
    } catch {}
  }

  useEffect(() => {
    if(open && bodyRef.current){
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [open, list])

  // Listen for global open/close events dispatched by navbar CTA
  useEffect(() => {
    function onOpen(){ setOpen(true) }
    function onClose(){ setOpen(false) }
    window.addEventListener('cresa:open', onOpen)
    window.addEventListener('cresa:close', onClose)
    return () => {
      window.removeEventListener('cresa:open', onOpen)
      window.removeEventListener('cresa:close', onClose)
    }
  }, [])

  useEffect(() => {
    const s = (window.SpeechRecognition || window.webkitSpeechRecognition)
    if(s){
      setVoiceSupported(true)
      recogRef.current = new s()
      recogRef.current.lang = 'en-IN'
      recogRef.current.interimResults = false
      recogRef.current.maxAlternatives = 1
      recogRef.current.onresult = (e) => {
        const t = e.results[0][0].transcript
        setInput(t)
        onSend(t)
      }
    }
  }, [])

  async function fetchPortfolio(){
    const p = await fetchJSON('/portfolio').catch(()=>({ total:0, allocations:[] }))
    return p
  }
  async function fetchUser(){
    const u = await fetchJSON('/user').catch(()=>null)
    const prefs = await fetchJSON('/preferences').catch(()=>null)
    return { u, prefs }
  }
  async function fetchMarkets(){
    const c = await fetchJSON('/crypto').catch(()=>[])
    const s = await fetchJSON('/stocks').catch(()=>[])
    return { c, s }
  }

  function polite(text){
    return `Certainly. ${text}`
  }

  async function handleIntentAndAnswer(q){
    const lower = q.toLowerCase()

    // Navigation intents
    const navMap = [
      { kw: ['portfolio'], to: '/portfolio', msg: 'Opening your portfolio.' },
      { kw: ['sip','sips'], to: '/sips', msg: 'Taking you to SIPs.' },
      { kw: ['crypto'], to: '/crypto', msg: 'Opening the crypto dashboard.' },
      { kw: ['share','stock','stocks','investments'], to: '/investments', msg: 'Opening the shares/stocks page.' },
      { kw: ['dashboard'], to: '/dashboard', msg: 'Showing your dashboard.' },
      { kw: ['login','sign in'], to: '/login', msg: 'Redirecting to login.' },
      { kw: ['pay','scan','qr'], to: '/payments/scan-qr', msg: 'Opening the Pay · Scan QR section.' },
    ]
    for(const m of navMap){
      if(m.kw.some(k => lower.includes(k))){
        navigate(m.to)
        return polite(m.msg)
      }
    }

    // Knowledgebase lookups
    if(lower.includes('sip')) return polite(`${kb.sip.title}: ${kb.sip.text}`)
    if(lower.includes('tax')) return polite(`${kb.tax.title}: ${kb.tax.text}`)
    if(lower.includes('crypto')) return polite(`${kb.crypto.title}: ${kb.crypto.text}`)
    if(lower.includes('budget') || lower.includes('save')) return polite(`${kb.budgeting.title}: ${kb.budgeting.text}`)
    if(lower.includes('trend') || lower.includes('fintech')) return polite(`${kb.fintrend.title}: ${kb.fintrend.text}`)

    // Default helpful response
    return polite('I can navigate to Portfolio, SIPs, Crypto, and more; or explain SIPs, taxes, budgeting, and fintech trends. What shall we do next?')
  }

  async function onSend(forced){
    const text = (forced ?? input).trim()
    if(!text) return
    setInput('')
    setList(l => [...l, { role: 'user', text }])
    setBusy(true)
    try{
      const reply = await handleIntentAndAnswer(text)
      setList(l => [...l, { role: 'assistant', text: reply }])
      speak(reply)
    } catch(err){
      setList(l => [...l, { role: 'assistant', text: 'Apologies, something went wrong. Please try again or rephrase your request.' }])
    } finally {
      setBusy(false)
    }
  }

  function toggle(){ setOpen(v=>!v) }
  function startVoice(){ if(recogRef.current){ recogRef.current.start() } }

  return (
    <>
      {open && (
        <div className="fixed top-20 right-4 w-[360px] max-w-[90vw] z-40 rounded-2xl border border-gold/50 bg-white/60 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.15)] genie-enter">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gold/30">
            <Avatar />
            <div className="font-serif text-lg text-emerald-900">Cresa</div>
            <div className="ml-auto flex items-center gap-2">
              <div className="text-xs text-emerald-900/70">Your financial guide</div>
              {/* Mini header coin loop */}
              <div className="rounded-full overflow-hidden w-6 h-6 border border-gold/60 shadow-[0_0_12px_rgba(212,175,55,0.25)]">
                <video src="https://cdn.pixabay.com/video/2019/07/16/25738-345804929_large.mp4" muted playsInline autoPlay loop className="w-full h-full object-cover" />
              </div>
              <button aria-label="Close chat" onClick={()=>setOpen(false)} className="ml-2 px-2 py-1 rounded border border-gold/40 hover:bg-white/70">✕</button>
            </div>
          </div>
          <div ref={bodyRef} className="h-80 overflow-y-auto space-y-3 px-4 py-3">
            {list.map((m, i) => (
              <div key={i} className="flex items-start gap-2">
                {m.role==='assistant' && <Avatar />}
                <Bubble role={m.role}>{m.text}</Bubble>
              </div>
            ))}
            {busy && (
              <div className="text-xs text-emerald-900/70 animate-pulse">Analyzing...</div>
            )}
          </div>
          <div className="border-t border-gold/30 px-4 py-3 flex items-center gap-2">
            {voiceSupported && <button onClick={startVoice} className="px-3 py-2 rounded border border-gold/50 hover:bg-white/70 gold-pulse" title="Speak to Cresa">🎙️</button>}
            <input
              value={input}
              onChange={e=>setInput(e.target.value)}
              placeholder="Ask about SIPs, taxes, crypto… or say ‘Open my portfolio’."
              className="flex-1 input-cream rounded px-3 py-2"
            />
            <button onClick={()=>onSend()} className="btn-gold">Send</button>
            <label className="ml-2 text-xs flex items-center gap-1"><input type="checkbox" checked={speakOut} onChange={e=>setSpeakOut(e.target.checked)} /> Speak</label>
          </div>
        </div>
      )}
    </>
  )
}
