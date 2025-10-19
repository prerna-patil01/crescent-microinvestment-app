import { NavLink } from 'react-router-dom'
export default function Home(){
  return (
    <section className="relative overflow-hidden py-24 bg-gradient-to-b from-[#f7f3e9] via-[#f0eadc] to-[#e6f4ef]">
      {/* Floating luxe 3D visuals (coins/banknotes) */}
      <div className="pointer-events-none absolute inset-0 opacity-60">
        {/* Parallax layer 1: gold coins */}
        <div className="absolute top-16 left-8 w-16 h-16 rounded-full border border-gold/60 bg-white/50 backdrop-blur-sm shadow-[0_0_30px_rgba(212,175,55,0.18)] animate-[spin_28s_linear_infinite]" />
        <div className="absolute bottom-24 right-24 w-24 h-24 rounded-full border border-gold/40 bg-white/40 backdrop-blur-sm shadow-[0_0_40px_rgba(212,175,55,0.12)] animate-[spin_40s_linear_infinite_reverse]" />
        {/* Parallax layer 2: banknote */}
        <div className="absolute top-1/3 right-8 w-44 h-28 rotate-12 border border-gold/30 bg-gradient-to-br from-emerald-800/20 to-emerald-600/10 backdrop-blur-sm shadow-[0_10px_40px_rgba(0,0,0,0.12)] animate-[pulse_6s_ease-in-out_infinite]" />
        {/* Parallax layer 3: gold bar silhouette */}
        <div className="absolute left-1/3 -bottom-10 w-48 h-24 -rotate-6 border border-gold/50 bg-[#F5F1E6]/60 shadow-[0_10px_40px_rgba(212,175,55,0.15)]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        {/* Centered hero */}
        <div className="text-center">
          <h1 className="font-serif text-5xl md:text-6xl leading-tight text-cream">
            Build lasting wealth with quiet elegance.
          </h1>
          <div className="mt-6 max-w-3xl mx-auto card relative">
            <div className="absolute -left-3 -top-3 w-8 h-8 rounded-full border border-gold/60 bg-white/60 flex items-center justify-center text-gold text-xl">“</div>
            <div className="pl-2 pr-1">
              <div className="font-serif text-xl leading-relaxed">
                Crescent pairs Traditional investments with modern micro-investing. Round up your daily spends, automate SIPs, and grow with AI-guided insights.
              </div>
            </div>
          </div>
          <div className="mt-9 flex items-center justify-center gap-4">
            <NavLink to="/investments" className="btn-gold px-7 py-3">Start Investing</NavLink>
            <NavLink to="/dashboard" className="px-7 py-3 rounded-full border border-gold text-cream hover:bg-white/10 transition">Preview Dashboard</NavLink>
          </div>
        </div>

        {/* SCAMPER notes: modern wealth building */}
        <section id="modern" className="mt-16">
          <h3 className="font-serif text-3xl text-cream text-center">How Crescent Makes Wealth Building Modern</h3>
          <div className="mt-2 mx-auto w-28 h-px gold-divider" />
          <p className="mt-3 text-cream/85 text-center max-w-3xl mx-auto">Our SCAMPER-driven approach blends traditional finance and micro-investing for technical, financial, and social impact.</p>
          <div className="mt-8 grid-wide">
            {[ 
              {k:'Substitute', ico:'✒️', d:'Automate roundups and investing to replace friction with quiet, daily progress.'},
              {k:'Combine', ico:'📈', d:'Unite SIPs, spare‑change invests, and AI insights for balanced momentum.'},
              {k:'Adapt', ico:'🧭', d:'Tune frequency, risk, and goals gracefully as your life evolves.'},
              {k:'Modify / Magnify', ico:'🔭', d:'Boost small inputs—bonus roundups and market‑aware top‑ups magnify growth.'},
              {k:'Put to Another Use', ico:'♻️', d:'Redeploy rewards and unused balances into diversified assets.'},
              {k:'Eliminate', ico:'🧹', d:'Remove noise—clean dashboards, auto‑rebalancing, and crisp insights.'},
              {k:'Reverse / Rearrange', ico:'🔁', d:'Invest first, spend after; reorder allocations for resilience.'},
            ].map((c)=> (
              <div key={c.k} className="card lift-3d genie-enter">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full border border-gold/60 flex items-center justify-center text-gold">{c.ico}</div>
                  <div className="font-serif text-xl">{c.k}</div>
                </div>
                <p className="mt-3 text-black/85 text-sm">{c.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Feature glass cards with money icons */}
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {t:'Roundups', d:'Auto-save spare change', i:'💰'},
            {t:'Wallet', d:'Top-up and manage', i:'👛'},
            {t:'Portfolio', d:'Smart allocation', i:'📈'},
            {t:'Badges', d:'Gamified milestones', i:'🏛️'}
          ].map((c) => (
            <div key={c.t} className="relative rounded-xl border border-gold/30 bg-white/5 backdrop-blur-sm p-5 shadow-[0_8px_30px_rgba(0,0,0,0.25)] hover:shadow-[0_0_28px_rgba(212,175,55,0.18)] transition">
              {/* shimmer */}
              <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition">
                <div className="absolute -left-8 top-0 h-full w-24 bg-gradient-to-r from-transparent via-white/10 to-transparent rotate-12 animate-[pulse_4s_ease-in-out_infinite]" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full border border-gold/60 text-gold flex items-center justify-center bg-white/10 text-xl">{c.i}</div>
                <div>
                  <div className="font-serif text-xl text-cream">{c.t}</div>
                  <div className="text-sm text-cream/70">{c.d}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 3D Phone mock with luxe accent + coin video */}
        <div className="mt-20 flex justify-center">
          <div className="relative aspect-[9/16] w-72 md:w-80 rounded-[32px] border border-gold/40 bg-white/70 backdrop-blur-sm p-5 shadow-[0_30px_80px_rgba(0,0,0,0.18)]">
            <div className="h-10 rounded-xl bg-emerald-800/60 mb-5 border border-gold/30" />
            <div className="space-y-3">
              <div className="h-4 bg-emerald-900/10 rounded w-3/4" />
              <div className="h-4 bg-emerald-900/10 rounded w-2/3" />
              <div className="h-4 bg-emerald-900/10 rounded w-1/2" />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="h-16 bg-emerald-900/10 rounded border border-gold/20" />
              <div className="h-16 bg-[#f3e8c4]/60 rounded border border-gold/30" />
              <div className="h-16 bg-emerald-900/10 rounded border border-gold/20" />
            </div>
            {/* gold glow ring */}
            <div className="pointer-events-none absolute -inset-1 rounded-[36px] bg-[radial-gradient(closest-side,rgba(212,175,55,0.08),transparent)]" />
            {/* floating coin video near phone */}
            <div className="absolute -right-10 -bottom-6 w-14 h-14 rounded-full border border-gold/60 overflow-hidden shadow-[0_0_18px_rgba(212,175,55,0.25)]">
              <video src="https://cdn.pixabay.com/video/2019/07/16/25738-345804929_large.mp4" muted playsInline autoPlay loop className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
