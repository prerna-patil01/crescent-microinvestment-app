import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Home from './pages/Home'
import About from './pages/About'
import Features from './pages/Features'
import Dashboard from './pages/Dashboard'
import Achievements from './pages/Achievements'
import Contact from './pages/Contact'
import Login from './pages/Login'
import AddFunds from './pages/AddFunds'
import RoundUp from './pages/RoundUp'
import ScanQR from './pages/ScanQR'
import PayContacts from './pages/PayContacts'
import Profile from './pages/Profile'
import SIPs from './pages/SIPs'
import Crypto from './pages/Crypto'
import Portfolio from './pages/Portfolio'
import CresaChat from './components/CresaChat'
import Invest from './pages/Invest'
import Investments from './pages/Investments'
import Logo from './assets/logo-crescent.svg'
import ProtectedRoute from './components/ProtectedRoute'
import { isLoggedIn, logout } from './lib/auth'
import { fetchJSON } from './lib/api'

function Nav() {
  const linkBase = 'relative px-3 py-2 text-sm rounded-full transition hover:shadow-gold hover-magnify whitespace-nowrap'
  const [openProfile, setOpenProfile] = useState(false)
  const [openInvest, setOpenInvest] = useState(false)
  const profileRef = useRef(null)
  const investRef = useRef(null)
  const [authed, setAuthed] = useState(isLoggedIn())
  const [balance, setBalance] = useState(null)
  const location = useLocation()

  // Close menus when clicking outside
  useEffect(() => {
    function onDocClick(e){
      if(profileRef.current && !profileRef.current.contains(e.target)) setOpenProfile(false)
      if(investRef.current && !investRef.current.contains(e.target)) setOpenInvest(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('touchstart', onDocClick)
    function onAuth(){ setAuthed(isLoggedIn()) }
    async function loadBal(){ try{ const b = await fetchJSON('/wallet/balance'); setBalance(Number(b.balance||0)) }catch{} }
    loadBal()
    function onWallet(){ loadBal() }
    window.addEventListener('wallet:changed', onWallet)
    window.addEventListener('auth:changed', onAuth)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('touchstart', onDocClick)
      window.removeEventListener('wallet:changed', onWallet)
      window.removeEventListener('auth:changed', onAuth)
    }
  }, [])
  
  // Keep related dropdowns open when navigating within their sections
  useEffect(() => {
    const p = location.pathname || ''
    const investOpen = p.startsWith('/invest') || p.startsWith('/sips') || p.startsWith('/crypto') || p.startsWith('/investments')
    const profileOpen = p.startsWith('/profile') || p.startsWith('/portfolio') || p.startsWith('/login')
    setOpenInvest(investOpen)
    setOpenProfile(profileOpen)
  }, [location])
  return (
    <nav className="nav-float relative flex items-center justify-between gap-3 py-4 px-3 md:px-5 rounded-2xl border border-gold/30 bg-white/70 backdrop-blur-lg">
      <div className="flex flex-col items-start gap-2">
        <NavLink to="/" className="flex items-center gap-2" aria-label="Crescent Home">
          <img src={Logo} alt="Crescent logo" className="w-8 h-8 select-none" draggable="false" />
          <span className="hidden sm:inline-block font-serif tracking-[0.12em] text-emerald-900 text-lg">CRESCENT</span>
        </NavLink>
        <button type="button" className="btn-gold px-3 py-1 text-xs" aria-label="Ask Cresa chatbot"
          onClick={() => window.dispatchEvent(new Event('cresa:open'))}>Ask Cresa</button>
      </div>
      <div className="flex-1 flex items-center gap-2 md:gap-3 flex-nowrap overflow-x-auto overflow-y-visible no-scrollbar whitespace-nowrap">
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/">Home</NavLink>
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/about">About</NavLink>
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/features">Features</NavLink>
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/dashboard">Dashboard</NavLink>
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/achievements">Badges</NavLink>
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/contact">Join</NavLink>
        {/* Invest dropdown */}
        <div ref={investRef} className="relative" onMouseEnter={()=>setOpenInvest(true)} onMouseLeave={()=>setOpenInvest(false)}>
          <button onClick={()=>setOpenInvest(v=>!v)} onTouchStart={(e)=>{e.preventDefault(); setOpenInvest(v=>!v)}} className={linkBase + ' flex items-center gap-1'} aria-haspopup="menu" aria-expanded={openInvest}>Invest ▾</button>
          {openInvest && (
            <div className="dropdown-panel genie-enter z-50">
              <NavLink to="/invest" className="dropdown-item" onClick={()=>setOpenInvest(false)}>Invest Hub</NavLink>
              <NavLink to="/sips" className="dropdown-item" onClick={()=>setOpenInvest(false)}>SIPs</NavLink>
              <NavLink to="/crypto" className="dropdown-item" onClick={()=>setOpenInvest(false)}>Crypto</NavLink>
              <NavLink to="/investments" className="dropdown-item" onClick={()=>setOpenInvest(false)}>Shares / Stocks</NavLink>
              
            </div>
          )}
        </div>
        {/* Profile dropdown */}
        <div ref={profileRef} className="relative" onMouseEnter={()=>setOpenProfile(true)} onMouseLeave={()=>setOpenProfile(false)}>
          <button onClick={()=>setOpenProfile(v=>!v)} onTouchStart={(e)=>{e.preventDefault(); setOpenProfile(v=>!v)}} className={linkBase + ' flex items-center gap-1'} aria-haspopup="menu" aria-expanded={openProfile}>Profile ▾</button>
          {openProfile && (
            <div className="dropdown-panel genie-enter z-50">
              <NavLink to="/profile" className="dropdown-item" onClick={()=>setOpenProfile(false)}>Profile Home</NavLink>
              <NavLink to="/portfolio" className="dropdown-item" onClick={()=>setOpenProfile(false)}>Portfolio</NavLink>
              <NavLink to="/login" className="dropdown-item" onClick={()=>setOpenProfile(false)}>Login</NavLink>
            </div>
          )}
        </div>
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/wallet/add-funds">Wallet</NavLink>
        <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/payments/scan-qr">Pay</NavLink>
        {balance !== null && (
          <div className="hidden sm:block px-3 py-2 rounded-full border border-gold/40 bg-white/50 text-emerald-900 text-sm">Wallet: ₹ {balance.toLocaleString()}</div>
        )}
        {authed ? (
          <button onClick={()=>{ logout(); window.location.href='/' }} className={linkBase + ' text-emerald-900 border border-gold/30'}>Logout</button>
        ) : (
          <NavLink className={({isActive}) => isActive ? linkBase + ' text-gold' : linkBase} to="/login">Login</NavLink>
        )}
      </div>
      {/* Minimal coin accent */}
      <div className="hidden md:block absolute -bottom-2 left-6 coin" style={{animationDuration:'9s'}} />
    </nav>
  )
}

function Footer(){
  return (
    <footer className="mt-16 border-t border-gold/20 py-8 text-sm text-charcoal/70">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
        <div className="font-serif text-lg text-emerald-800">Crescent</div>
        <div>© {new Date().getFullYear()} Crescent. All rights reserved.</div>
      </div>
    </footer>
  )
}

export default function App(){
  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4">
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/invest" element={<Invest />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/wallet/add-funds" element={<ProtectedRoute><AddFunds /></ProtectedRoute>} />
          <Route path="/wallet/round-up" element={<ProtectedRoute><RoundUp /></ProtectedRoute>} />
          <Route path="/payments/scan-qr" element={<ProtectedRoute><ScanQR /></ProtectedRoute>} />
          <Route path="/payments/contacts" element={<ProtectedRoute><PayContacts /></ProtectedRoute>} />
          <Route path="/sips" element={<ProtectedRoute><SIPs /></ProtectedRoute>} />
          <Route path="/crypto" element={<ProtectedRoute><Crypto /></ProtectedRoute>} />
          <Route path="/investments" element={<ProtectedRoute><Investments /></ProtectedRoute>} />
          
          
          <Route path="/portfolio" element={<ProtectedRoute><Portfolio /></ProtectedRoute>} />
        </Routes>
        <CresaChat />
      </div>
      <Footer />
    </div>
  )
}
