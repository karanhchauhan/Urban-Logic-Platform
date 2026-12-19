import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'

const stops = [
  { x:0.12, y:0.50, label:'Depot',        name:'Depot (Mira Road)',    color:'#00D4FF' },
  { x:0.30, y:0.25, label:'1',            name:'Bhayander West',       color:'#FFD166' },
  { x:0.55, y:0.20, label:'2',            name:'Mira Road East',       color:'#FFD166' },
  { x:0.78, y:0.45, label:'3',            name:'Nalasopara',           color:'#FFD166' },
  { x:0.62, y:0.75, label:'4',            name:'Vasai West',           color:'#FFD166' },
  { x:0.35, y:0.80, label:'5',            name:'Kashimira',            color:'#FFD166' },
]

const deliveries = [
  { stop:1, address:'Bhayander W., Sect 4',  weight:'120 kg', status:'delivered' },
  { stop:2, address:'Mira Road E., MG Rd',   weight:'80 kg',  status:'in_transit' },
  { stop:3, address:'Nalasopara, Opp Mall',  weight:'200 kg', status:'pending' },
  { stop:4, address:'Vasai West, Link Rd',   weight:'95 kg',  status:'pending' },
  { stop:5, address:'Kashimira, NH8',        weight:'185 kg', status:'pending' },
]

function RouteMap({ optimized }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = 280

    ctx.fillStyle = '#0F1525'; ctx.fillRect(0, 0, W, H)

    // Grid
    ctx.strokeStyle = 'rgba(45,63,88,0.6)'; ctx.lineWidth = 0.5
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke() }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke() }

    const px = s => s.x * W, py = s => s.y * H

    // Old route (red dashed)
    if (!optimized) {
      ctx.strokeStyle = 'rgba(239,35,60,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([6,4])
      ctx.beginPath()
      stops.forEach((s,i) => i === 0 ? ctx.moveTo(px(s),py(s)) : ctx.lineTo(px(s),py(s)))
      ctx.lineTo(px(stops[0]), py(stops[0])); ctx.stroke(); ctx.setLineDash([])
    }

    // Optimized route (green)
    const order = optimized ? [0,1,2,3,4,5,0] : [0,2,4,1,5,3,0]
    ctx.strokeStyle = optimized ? '#00FFB3' : 'rgba(0,255,179,0.5)'; ctx.lineWidth = optimized ? 3 : 2
    ctx.beginPath()
    order.forEach((i,idx) => idx === 0 ? ctx.moveTo(px(stops[i]),py(stops[i])) : ctx.lineTo(px(stops[i]),py(stops[i])))
    ctx.stroke()

    // Stops
    stops.forEach((s, i) => {
      ctx.beginPath(); ctx.arc(px(s), py(s), i === 0 ? 10 : 7, 0, Math.PI*2)
      ctx.fillStyle = s.color; ctx.fill()
      ctx.fillStyle = '#0A0E1A'; ctx.font = 'bold 9px monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'
      ctx.fillText(i === 0 ? 'D' : i, px(s), py(s))
      ctx.fillStyle = 'rgba(232,244,253,0.8)'; ctx.font = '10px monospace'
      ctx.fillText(s.name, px(s), py(s)+18)
    })

    // Vehicle
    const vIdx = optimized ? 2 : 1
    const nIdx = optimized ? 3 : 2
    const vx = px(stops[vIdx])*0.55 + px(stops[nIdx])*0.45
    const vy = py(stops[vIdx])*0.55 + py(stops[nIdx])*0.45
    ctx.beginPath(); ctx.arc(vx, vy, 7, 0, Math.PI*2)
    ctx.fillStyle = '#00D4FF'; ctx.fill()
    ctx.fillStyle = '#00D4FF'; ctx.font = '14px sans-serif'; ctx.textAlign='center'
    ctx.fillText('🚚', vx, vy+22)
  }, [optimized])

  return <canvas ref={canvasRef} style={{ width:'100%', height:280, display:'block', borderRadius:'8px 8px 0 0' }} />
}

export default function TransporterDashboard() {
  const { user } = useAuth()
  const [optimized, setOptimized] = useState(false)
  const [deliveryList, setDeliveryList] = useState(deliveries)
  const [notif, setNotif] = useState('')

  const showNotif = msg => { setNotif(msg); setTimeout(() => setNotif(''), 3000) }

  const handleOptimize = () => {
    setOptimized(true)
    showNotif('Dijkstra algorithm ran — route optimized by 33%!')
  }

  const updateStatus = (idx, status) => {
    setDeliveryList(prev => prev.map((d, i) => i === idx ? { ...d, status } : d))
    showNotif(status === 'delivered' ? 'Delivery marked as delivered!' : 'Navigation started!')
  }

  return (
    <div className="page-fade" style={{ padding:'2rem', maxWidth:1400, margin:'0 auto' }}>
      {notif && <div style={{ position:'fixed', top:70, right:20, background:'#243248', border:'1px solid #00D4FF', borderRadius:10, padding:'12px 16px', fontSize:13, zIndex:999 }}>✓ {notif}</div>}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
        <div>
          <div style={{ fontSize:'1.5rem', fontWeight:700, letterSpacing:'-0.5px' }}>Transporter Control Center</div>
          <div style={{ fontSize:13, color:'#5C7A96', marginTop:4 }}>{user?.name} — Vehicle MH-04 FL 2233</div>
        </div>
        <span style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, background:'rgba(0,212,255,0.12)', color:'#00D4FF', border:'1px solid rgba(0,212,255,0.3)' }}>Transporter</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
        {[
          { label:"Today's Deliveries", val:'5',      color:'#00D4FF', change:'2 completed' },
          { label:'Route Distance',     val: optimized ? '47 km' : '70 km', color:'#00FFB3', change: optimized ? '↓ 23 km optimized' : 'Not yet optimized' },
          { label:'Load Capacity',      val:'78%',    color:'#FF6B35', change:'680 / 870 kg filled' },
          { label:'Earnings Today',     val:'₹3,420', color:'#9B5DE5', change:'↑ vs ₹2,800 avg' },
        ].map(m => (
          <div key={m.label} className="metric-card">
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color:m.color }}>{m.val}</div>
            <div className="metric-change up">{m.change}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
        <div>
          <div className="card" style={{ marginBottom:'1.5rem' }}>
            <div className="card-header">
              <span className="card-title">Route Map — Dijkstra Engine</span>
              <button onClick={handleOptimize} className="btn btn-primary" style={{ fontSize:12, padding:'6px 14px' }}>
                {optimized ? '✓ Optimized' : 'Optimize Route'}
              </button>
            </div>
            <div style={{ background:'#0F1525', border:'1px solid #2D3F58', borderRadius:8, overflow:'hidden' }}>
              <RouteMap optimized={optimized} />
            </div>
            <div style={{ display:'flex', gap:'1rem', marginTop:'0.8rem', flexWrap:'wrap' }}>
              {[
                { color:'#EF233C', label:'Original Route' },
                { color:'#00FFB3', label:'Optimized Route' },
                { color:'#00D4FF', label:'Current Position' },
                { color:'#FFD166', label:'Delivery Stop' },
              ].map(l => (
                <div key={l.label} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:'#9BBDD4' }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:l.color }} />
                  {l.label}
                </div>
              ))}
            </div>

            {/* Route comparison */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginTop:'1rem' }}>
              <div style={{ background:'#141B2D', border:'1px solid #2D3F58', borderRadius:8, padding:'1rem' }}>
                <div style={{ fontSize:11, color:'#5C7A96', textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:6 }}>Original</div>
                <div style={{ fontSize:'1.4rem', fontWeight:700, color:'#EF233C', fontFamily:'JetBrains Mono,monospace' }}>70 km</div>
                <div style={{ fontSize:12, color:'#9BBDD4', marginTop:4 }}>4 separate trips · 5.2 hrs</div>
              </div>
              <div style={{ background:'#141B2D', border:'1px solid #2D3F58', borderRadius:8, padding:'1rem' }}>
                <div style={{ fontSize:11, color:'#5C7A96', textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:6 }}>Optimized</div>
                <div style={{ fontSize:'1.4rem', fontWeight:700, color:'#00FFB3', fontFamily:'JetBrains Mono,monospace' }}>47 km</div>
                <div style={{ fontSize:12, color:'#9BBDD4', marginTop:4 }}>1 consolidated · 3.1 hrs</div>
              </div>
            </div>
            <div style={{ background:'rgba(0,255,179,0.07)', border:'1px solid rgba(0,255,179,0.2)', borderRadius:8, padding:'0.8rem', marginTop:'0.8rem', textAlign:'center' }}>
              <div style={{ fontSize:'1.3rem', fontWeight:700, color:'#00FFB3', fontFamily:'JetBrains Mono,monospace' }}>23 km saved · 2.1 hrs saved</div>
              <div style={{ fontSize:11, color:'#5C7A96', marginTop:2 }}>↓ 33% fuel · ↓ 41% CO₂ emissions · ₹840 cost reduction</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Assigned Deliveries</span><span className="card-action" onClick={() => showNotif('All accepted!')}>Accept All</span></div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Stop</th><th>Address</th><th>Weight</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {deliveryList.map((d, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:12 }}>{d.stop}</td>
                    <td style={{ fontSize:12 }}>{d.address}</td>
                    <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:12 }}>{d.weight}</td>
                    <td><span className={`status-badge status-${d.status}`}>{d.status.replace('_',' ')}</span></td>
                    <td>
                      {d.status === 'in_transit' && <button onClick={() => updateStatus(i,'delivered')} className="btn btn-primary" style={{ fontSize:11, padding:'4px 10px' }}>Deliver</button>}
                      {d.status === 'pending' && <button onClick={() => updateStatus(i,'in_transit')} className="btn btn-ghost" style={{ fontSize:11, padding:'4px 10px' }}>Navigate</button>}
                      {d.status === 'delivered' && <span style={{ color:'#5C7A96', fontSize:12 }}>Done ✓</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
