import { NavLink, useNavigate } from 'react-router-dom'

export default function Invest(){
  const navigate = useNavigate()
  const cards = [
    { key:'sips', title:'SIP (Systematic Investment Plans)', desc:'Automate disciplined investing with a fixed amount and frequency.', to:'/sips', icon:'₹' },
    { key:'crypto', title:'Crypto Assets', desc:'Track and add digital assets with live price updates and charts.', to:'/crypto', icon:'◷' },
    { key:'shares', title:'Shares / Stocks', desc:'Search, add and manage stocks with performance analytics.', to:'/investments', icon:'▦' },
  ]

  return (
    <section className="relative overflow-hidden py-16 bg-gradient-to-b from-[#F5F1E6] via-[#F0EADA] to-[#E6F0EA]">
      {/* Subtle background finance accents */}
      <div className="pointer-events-none absolute inset-0 opacity-50">
        <div className="absolute -left-10 top-20 w-24 h-24 rounded-full border border-gold/60 bg-white/40 backdrop-blur-sm shadow-[0_0_36px_rgba(212,175,55,0.18)] animate-[spin_28s_linear_infinite]" />
        <div className="absolute right-10 bottom-24 w-32 h-20 rotate-12 border border-gold/40 bg-white/40 backdrop-blur-sm shadow-[0_10px_40px_rgba(0,0,0,0.12)] animate-[pulse_6s_ease-in-out_infinite]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="text-center">
          <h2 className="font-serif text-5xl">Invest</h2>
          <div className="mt-3 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
          <p className="mt-3 text-black/70 max-w-2xl mx-auto">Choose a path to grow wealth with elegance—automated SIPs, dynamic crypto, or classic equities. All in Crescent’s premium experience.</p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cards.map(c => (
            <button key={c.key} onClick={()=>navigate(c.to)} className="group text-left rounded-2xl border border-gold/40 bg-white/50 backdrop-blur-sm p-6 shadow-[0_8px_30px_rgba(0,0,0,0.10)] hover:shadow-[0_0_28px_rgba(212,175,55,0.18)] transition lift-3d">
              {/* shimmer */}
              <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition">
                <div className="absolute -left-10 top-0 h-full w-24 bg-gradient-to-r from-transparent via-white/15 to-transparent rotate-12 animate-[pulse_4s_ease-in-out_infinite]" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full border border-gold/60 text-gold flex items-center justify-center bg-white/30 text-xl">{c.icon}</div>
                <div>
                  <div className="font-serif text-2xl">{c.title}</div>
                  <div className="text-sm text-black/70 mt-1">{c.desc}</div>
                </div>
              </div>
              <div className="mt-5">
                <span className="btn-gold px-5 py-2 inline-block hover-magnify">Explore</span>
              </div>
            </button>
          ))}
        </div>

        {/* Helpful links */}
        <div className="mt-12 text-center">
          <NavLink to="/portfolio" className="text-gold hover:underline">View Portfolio</NavLink>
          <span className="mx-3 text-black/40">•</span>
          <NavLink to="/achievements" className="text-gold hover:underline">See Badges</NavLink>
        </div>
      </div>
    </section>
  )
}
