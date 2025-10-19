const Feature = ({title, desc}) => (
  <div className="card hover:shadow-lg transition">
    <div className="font-semibold">{title}</div>
    <div className="text-sm text-charcoal/70">{desc}</div>
  </div>
)

export default function Features(){
  return (
    <section className="py-14">
      <h2 className="font-serif text-4xl">Features</h2>
      <div className="mt-8 grid md:grid-cols-3 gap-4">
        <Feature title="Roundup System" desc="Auto-save spare change from every purchase." />
        <Feature title="Wallet & Razorpay" desc="Add funds instantly with Razorpay (sandbox)." />
        <Feature title="Portfolio Tracking" desc="Know allocation and performance at a glance." />
        <Feature title="Gamified Badges" desc="Celebrate milestones like Penny Saver." />
        <Feature title="Smart Recommendations" desc="Risk-based auto allocations that adapt to you." />
        <Feature title="Elegant UI" desc="Luxury aesthetic, calm interactions." />
      </div>
    </section>
  )
}
