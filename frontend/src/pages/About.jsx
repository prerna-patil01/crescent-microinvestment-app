export default function About(){
  return (
    <section className="py-14 content-wrap">
      <h2 className="font-serif text-4xl">Our Story</h2>
      <p className="mt-5 max-w-prose text-charcoal/80">
        Crescent democratizes wealth by making micro-investing effortless. Your purchases are rounded up and invested into a smart, risk-aware portfolio — quietly compounding in the background.
      </p>
      <div className="mt-8 card">
        <div className="font-semibold mb-2">How roundups work</div>
        <ol className="list-decimal pl-6 space-y-1 text-sm">
          <li>Pay normally via UPI or card.</li>
          <li>We round up each transaction to the nearest ₹ and save the difference.</li>
          <li>Your spare change is invested into diversified assets.</li>
        </ol>
      </div>
      <div className="mt-8 card">
        <div className="font-semibold mb-2">From ₹1 → ₹1000</div>
        <p className="text-sm text-charcoal/70">Small savings, over time, create meaningful wealth.</p>
      </div>

      {/* Local table of contents */}
      <div className="mt-12 flex items-center gap-4 text-sm">
        <a href="#innovation" className="btn-outline-gold">Our Innovative Approach</a>
      </div>

      {/* SCAMPER Section */}
      <section id="innovation" className="mt-12">
        <h3 className="font-serif text-3xl">Our Innovative Approach</h3>
        <div className="mt-2 w-28 h-px gold-divider" />
        <p className="mt-3 text-black/70 max-w-3xl">We apply SCAMPER to make everyday finance elegant, intelligent, and impactful.</p>

        <div className="mt-8 grid-wide">
          {[ 
            {k:'Substitute', ico:'✒️', d:'Replace friction with automation—link spends, round up, and invest without manual steps.'},
            {k:'Combine', ico:'📊', d:'Blend traditional instruments with micro-investing and AI insights for balanced growth.'},
            {k:'Adapt', ico:'🧭', d:'Personalize amounts, frequencies, and risk to suit changing goals and markets.'},
            {k:'Modify / Magnify', ico:'🔭', d:'Amplify small actions via boosts, bonus roundups, and SIP top‑ups when markets dip.'},
            {k:'Put to Another Use', ico:'♻️', d:'Turn spare change and rewards into purposeful, diversified investments.'},
            {k:'Eliminate', ico:'🧹', d:'Remove clutter—clean UI, clear analytics, and auto‑rebalancing reduce decision fatigue.'},
            {k:'Reverse / Rearrange', ico:'🔁', d:'Invert the “save later” habit—invest first, spend after; reorder allocations as life evolves.'},
          ].map((c)=> (
            <div key={c.k} className="card lift-3d">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-gold/60 flex items-center justify-center">{c.ico}</div>
                <div className="font-serif text-xl">{c.k}</div>
              </div>
              <p className="mt-3 text-black/80 text-sm">{c.d}</p>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}
