import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function useCounter(target, duration = 1800) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0; const step = target / (duration / 16)
    const t = setInterval(() => {
      start = Math.min(start + step, target)
      setVal(Math.round(start))
      if (start >= target) clearInterval(t)
    }, 16)
    return () => clearInterval(t)
  }, [target])
  return val
}

export default function Home() {
  const navigate = useNavigate()
  const c1 = useCounter(412)
  const c2 = useCounter(2847)
  const c3 = useCounter(48)
  const c4 = useCounter(34)

  return (
    <div className="page-fade" style={{ minHeight: 'calc(100vh - 60px)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'4rem 2rem', position:'relative', overflow:'hidden' }}>
      {/* Grid background */}
      <div style={{ position:'absolute', inset:0, opacity:0.05, backgroundImage:'linear-gradient(#00D4FF 1px,transparent 1px),linear-gradient(90deg,#00D4FF 1px,transparent 1px)', backgroundSize:'40px 40px', pointerEvents:'none' }} />

      <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'6px 16px', borderRadius:20, border:'1px solid #00D4FF', color:'#00D4FF', fontSize:12, fontWeight:600, marginBottom:'2rem', background:'rgba(0,212,255,0.08)' }}>
        <span style={{ width:6, height:6, borderRadius:'50%', background:'#00FFB3', animation:'pulse 2s infinite', display:'inline-block' }} />
        Smart City Logistics Platform — Mira Bhayandar
      </div>

      <h1 style={{ fontSize:'clamp(2.2rem,6vw,4.5rem)', fontWeight:700, lineHeight:1.1, letterSpacing:'-2px', marginBottom:'1.5rem', textAlign:'center', maxWidth:900 }}>
        Urban Logistics,{' '}
        <span style={{ background:'linear-gradient(90deg,#00D4FF,#00FFB3)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Reimagined</span>
        {' '}for Smarter Cities
      </h1>

      <p style={{ fontSize:'1.15rem', color:'#9BBDD4', maxWidth:580, lineHeight:1.7, marginBottom:'2.5rem', textAlign:'center' }}>
        Connecting suppliers, transporters, retailers, and municipal authorities to eliminate delivery duplication, reduce emissions, and build smarter urban supply chains in Mira Bhayandar.
      </p>

      <div style={{ display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center', marginBottom:'3.5rem' }}>
        <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ fontSize:15, padding:'12px 28px' }}>Launch Platform</button>
        <button onClick={() => navigate('/login', { state: { role:'admin' } })} className="btn btn-ghost" style={{ fontSize:15, padding:'12px 28px' }}>View Admin Demo</button>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1.5rem', width:'100%', maxWidth:880, marginBottom:'3rem' }}>
        {[
          { val: c1, label: 'Trips Reduced', color: '#00D4FF' },
          { val: c2, label: 'CO₂ Saved (kg)', color: '#00FFB3' },
          { val: c3, label: 'Active Vehicles', color: '#FF6B35' },
          { val: `${c4}%`, label: 'Efficiency Gain', color: '#9B5DE5' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign:'center' }}>
            <div style={{ fontSize:'2.2rem', fontWeight:700, color:s.color, fontFamily:'JetBrains Mono,monospace' }}>{typeof s.val === 'number' ? s.val.toLocaleString() : s.val}</div>
            <div style={{ fontSize:12, color:'#5C7A96', marginTop:4, textTransform:'uppercase', letterSpacing:1 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Flow diagram */}
      <div className="card" style={{ width:'100%', maxWidth:820 }}>
        <div style={{ fontSize:12, color:'#5C7A96', textTransform:'uppercase', letterSpacing:1, marginBottom:'1.5rem' }}>Logistics Flow — Mira Bhayandar Urban Network</div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap' }}>
          {[
            { icon:'🏭', label:'Supplier', sub:'Adds delivery requests' },
            { arrow: true },
            { icon:'🧠', label:'Urban Link Flow', sub:'Optimizes & consolidates', highlight: true },
            { arrow: true },
            { icon:'🚚', label:'Transporter', sub:'Runs optimized routes' },
            { arrow: true },
            { icon:'🏪', label:'Retailer', sub:'Receives goods' },
            { arrow: true },
            { icon:'🏛', label:'Authority', sub:'Monitors & governs' },
          ].map((n, i) => n.arrow
            ? <div key={i} style={{ color:'#00D4FF', fontSize:20 }}>→</div>
            : <div key={i} style={{ flex:1, background:n.highlight?'rgba(0,212,255,0.08)':'#141B2D', border:`1px solid ${n.highlight?'#00D4FF':'#2D3F58'}`, borderRadius:10, padding:'1rem', textAlign:'center', minWidth:100 }}>
                <div style={{ fontSize:24, marginBottom:4 }}>{n.icon}</div>
                <div style={{ fontSize:12, fontWeight:600 }}>{n.label}</div>
                <div style={{ fontSize:10, color:'#5C7A96', marginTop:2 }}>{n.sub}</div>
              </div>
          )}
        </div>
      </div>

      {/* Features */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', width:'100%', maxWidth:820, marginTop:'2rem' }}>
        {[
          { icon:'🛣', title:'Route Optimization', desc:'Dijkstra algorithm finds shortest multi-stop routes, consolidating trips by up to 40%' },
          { icon:'📦', title:'Shared Logistics', desc:'Load consolidation merges multiple delivery requests into single efficient trips' },
          { icon:'🌱', title:'Sustainability', desc:'Real-time CO₂, fuel, and efficiency tracking with sustainability KPIs' },
        ].map(f => (
          <div key={f.title} className="card">
            <div style={{ fontSize:28, marginBottom:8 }}>{f.icon}</div>
            <div style={{ fontWeight:600, marginBottom:6 }}>{f.title}</div>
            <div style={{ fontSize:13, color:'#9BBDD4', lineHeight:1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  )
}
