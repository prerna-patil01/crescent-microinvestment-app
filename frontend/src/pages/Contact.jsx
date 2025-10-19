export default function Contact(){
  return (
    <section className="py-14 max-w-lg">
      <h2 className="font-serif text-4xl">Join the waitlist</h2>
      <form className="mt-6 card bg-cream">
        <div className="mb-4">
          <label className="block text-sm mb-1">Full Name</label>
          <input className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" placeholder="Your name" />
        </div>
        <div className="mb-4">
          <label className="block text-sm mb-1">Email</label>
          <input type="email" className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" placeholder="you@domain.com" />
        </div>
        <div className="mb-4">
          <label className="block text-sm mb-1">Message</label>
          <textarea className="w-full px-3 py-2 rounded border border-gold/30 bg-white/60" rows="4" placeholder="Tell us what excites you" />
        </div>
        <button type="button" className="btn-gold">Submit</button>
      </form>
    </section>
  )
}
