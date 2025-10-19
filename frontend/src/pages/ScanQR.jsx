import { NavLink } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

function Tabs(){
  const base = 'px-3 py-2 rounded border'
  return (
    <div className="flex gap-2 text-sm">
      <NavLink to="/wallet/add-funds" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Add Funds</NavLink>
      <NavLink to="/wallet/round-up" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Round Up</NavLink>
      <NavLink to="/payments/scan-qr" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Scan QR</NavLink>
      <NavLink to="/payments/contacts" className={({isActive})=> isActive? base+' border-gold text-charcoal' : base+' border-charcoal/20 text-charcoal/70'}>Pay Contacts</NavLink>
    </div>
  )
}

export default function ScanQR(){
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const jsqrRef = useRef(null)
  const [permission, setPermission] = useState('pending') // pending/granted/denied
  const [result, setResult] = useState('')

  useEffect(() => {
    async function setup(){
      try{
        // Dynamically import jsQR to avoid ESM/CJS interop issues
        if(!jsqrRef.current){
          const mod = await import('jsqr')
          jsqrRef.current = mod.default || mod
        }
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        if(videoRef.current){
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        setPermission('granted')
        requestAnimationFrame(scanLoop)
      }catch(e){
        setPermission('denied')
      }
    }
    setup()
    return () => {
      if(videoRef.current && videoRef.current.srcObject){
        const tracks = videoRef.current.srcObject.getTracks()
        tracks.forEach(t=>t.stop())
      }
    }
  }, [])

  function scanLoop(){
    const video = videoRef.current
    const canvas = canvasRef.current
    if(!video || !canvas || !jsqrRef.current){ requestAnimationFrame(scanLoop); return }
    const w = video.videoWidth
    const h = video.videoHeight
    if(w && h){
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, w, h)
      const imageData = ctx.getImageData(0, 0, w, h)
      const code = jsqrRef.current(imageData.data, w, h)
      if(code && code.data){
        setResult(code.data)
      }
    }
    requestAnimationFrame(scanLoop)
  }

  function simulateScan(){
    const upiLink = 'upi://pay?pa=merchant@bank&pn=Crescent%20Cafe&am=250.00&cu=INR&tn=Coffee'
    setResult(upiLink)
  }

  function initiatePayment(){
    if(!result) return
    if(result.startsWith('upi://')){
      // On mobile, this should open UPI intent
      window.location.href = result
    } else {
      alert('Scanned code is not a UPI link.')
    }
  }

  return (
    <section className="py-16 bg-gradient-to-b from-[#F5F1E6] via-[#F0EADA] to-[#E6F0EA]">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-4xl">Payments</h2>
        <Tabs />
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="card">
          <div className="font-semibold mb-3">Scan QR Code</div>
          <div className="aspect-video rounded overflow-hidden border border-gold/40 bg-white/60 backdrop-blur-sm">
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <div className="mt-3 text-sm text-charcoal/70">
            {permission==='pending' && 'Requesting camera permission...'}
            {permission==='denied' && 'Camera permission denied. Use simulated scan.'}
          </div>
          <div className="mt-4 flex gap-2">
            <button className="btn-gold" onClick={simulateScan}>Simulate Scan</button>
            <button className="px-4 py-2 rounded border border-gold" disabled={!result} onClick={initiatePayment}>Pay</button>
          </div>
          {result && (
            <div className="mt-3 text-xs text-charcoal/70 break-all">Detected: {result}</div>
          )}
        </div>
        <div className="card">
          <div className="font-semibold mb-3">How it works</div>
          <ol className="list-decimal pl-6 text-sm space-y-1 text-charcoal/80">
            <li>Point your camera at a UPI QR code.</li>
            <li>We parse the UPI link and show a preview.</li>
            <li>Tap Pay to initiate a secure UPI payment (placeholder).</li>
          </ol>
        </div>
      </div>
    </section>
  )
}
