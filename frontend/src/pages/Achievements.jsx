import { useEffect, useState } from 'react'
import { fetchJSON } from '../lib/api'

function Icon({type, className=''}){
  // Minimal, refined icons to match luxe aesthetic
  if(type==='coin'){
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="8"/>
        <path d="M8 12h8M12 8v8"/>
      </svg>
    )
  }
  if(type==='arrow'){
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 16l6-8 6 8"/>
      </svg>
    )
  }
  if(type==='streak'){
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 3c2 3 2 5 0 8-2 3-1 5 2 7 3-2 5-5 5-8a7 7 0 0 0-7-7z"/>
      </svg>
    )
  }
  if(type==='grid'){
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="5" y="5" width="6" height="6"/>
        <rect x="13" y="5" width="6" height="6"/>
        <rect x="5" y="13" width="6" height="6"/>
        <rect x="13" y="13" width="6" height="6"/>
      </svg>
    )
  }
  return null
}

export default function Achievements(){
  const [points, setPoints] = useState(0)
  const [badges, setBadges] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    async function load(){
      try{
        const [p, b] = await Promise.all([
          fetchJSON('/gamification/points'),
          fetchJSON('/gamification/badges')
        ])
        setPoints(p?.points || 0)
        setBadges(b?.badges || [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <section className="py-16 min-h-screen bg-gradient-to-b from-[#f7f3e9] via-[#f0eadc] to-[#e6f4ef]">
      {/* Minimal top nav */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-end gap-6 text-sm text-cream/80">
          <a href="/achievements" className="hover:text-gold transition">Badges</a>
          <a href="/dashboard" className="hover:text-gold transition">Dashboard</a>
          <a href="/profile" className="hover:text-gold transition">Profile</a>
        </div>

        {/* Centered title */}
        <div className="mt-10 text-center">
          <h2 className="font-serif text-5xl md:text-6xl text-cream tracking-tight">Badges & Learner Points</h2>
          <div className="mt-4 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
        </div>

        {/* Learner Points card */}
        <div className="mt-10 flex justify-center">
          <div className="relative rounded-2xl border border-gold/40 bg-white/40 backdrop-blur-sm px-6 py-4 text-gold shadow-[0_8px_30px_rgba(212,175,55,0.08)] hover:shadow-[0_8px_40px_rgba(212,175,55,0.15)] transition">
            <div className="absolute -inset-px rounded-2xl pointer-events-none bg-gradient-to-b from-white/5 to-transparent" />
            <div className="flex items-center gap-3">
              <Icon type="coin" className="w-7 h-7" />
              <div className="text-cream/90">Learner Points</div>
              <div className="font-serif text-3xl text-gold">{points}</div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2">
          <button onClick={()=>setFilter('all')} className={("px-4 py-2 rounded-full border ") + (filter==='all' ? 'border-gold text-gold' : 'border-gold/40 text-cream/80')}>All</button>
          <button onClick={()=>setFilter('unlocked')} className={("px-4 py-2 rounded-full border ") + (filter==='unlocked' ? 'border-gold text-gold' : 'border-gold/40 text-cream/80')}>Unlocked</button>
          <button onClick={()=>setFilter('locked')} className={("px-4 py-2 rounded-full border ") + (filter==='locked' ? 'border-gold text-gold' : 'border-gold/40 text-cream/80')}>Locked</button>
        </div>

        {/* Badges grid */}
        <div className="mt-6 grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10">
          {loading ? (
            <div className="text-cream/70">Loading...</div>
          ) : (badges.filter(b => filter==='all' ? true : filter==='unlocked' ? !!b.unlocked : !b.unlocked)).map(b => {
            const pct = Math.min(100, Math.round((b.progress||0) / (b.goal||1) * 100))
            const unlocked = !!b.unlocked
            return (
              <div key={b.key || b.name} className="group relative">
                {/* Card */}
                <div className={
                  "rounded-2xl border px-6 py-6 backdrop-blur-sm transition shadow-[0_8px_30px_rgba(0,0,0,0.12)] lift-3d " +
                  (unlocked ? "border-gold/60 bg-white/40 hover:shadow-[0_0_24px_rgba(212,175,55,0.25)]" : "border-gold/30 bg-white/30 hover:shadow-[0_0_16px_rgba(212,175,55,0.15)]")
                }>
                  {/* Image/Icon */}
                  <div className="flex justify-center">
                    <div className={"w-14 h-14 rounded-full flex items-center justify-center border " + (unlocked? 'border-gold text-gold bg-white/10':'border-gold/40 text-gold/80 bg-white/5')}>
                      <Icon type={b.icon} className="w-7 h-7" />
                    </div>
                  </div>

                  {/* Title & Desc */}
                  <div className="mt-5 text-center">
                    <div className="font-serif text-xl text-cream">{b.name}</div>
                    <div className="mt-1 text-sm text-cream/80">{b.desc}</div>
                  </div>

                  {/* Progress */}
                  {!unlocked && (
                    <div className="mt-5">
                      <div className="h-[3px] rounded bg-gold/20 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-gold/70 to-gold" style={{width: pct + '%'}} />
                      </div>
                      <div className="mt-1 text-xs text-cream/70 text-center">{pct}% towards unlock</div>
                    </div>
                  )}

                  {/* Shine on hover */}
                  <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition">
                    <div className="absolute -left-10 top-0 h-full w-28 bg-gradient-to-r from-transparent via-white/15 to-transparent rotate-12 animate-[pulse_3s_ease-in-out_infinite]" />
                  </div>
                </div>

                {/* Unlocked tag */}
                {unlocked && <div className="absolute -top-2 -right-2 text-[10px] tracking-wider bg-gold text-charcoal px-2 py-1 rounded">UNLOCKED</div>}
              </div>
            )
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 flex justify-center">
          <a href="/features" className="px-6 py-3 rounded-full border border-gold text-gold hover:bg-white/10 transition">Explore Premium Lessons</a>
        </div>
      </div>
    </section>
  )
}
