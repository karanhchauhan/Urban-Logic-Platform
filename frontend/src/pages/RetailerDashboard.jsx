import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const initDeliveries = [
  { id:'#D-901', supplier:'Rajesh Exports',  item:'Electronics (120kg)', eta:'42 min',       status:'in_transit' },
  { id:'#D-902', supplier:'Priya Foods',     item:'FMCG (80kg)',         eta:'2.5 hrs',      status:'in_transit' },
  { id:'#D-903', supplier:'Global Textiles', item:'Fabrics (95kg)',      eta:'Tomorrow 10am', status:'pending'   },
  { id:'#D-904', supplier:'Metro Supplies',  item:'FMCG (200kg)',        eta:'Tomorrow 3pm',  status:'pending'   },
]

const initInventory = [
  { name:'Electronics',  current:68,  max:100, reorder:20 },
  { name:'FMCG Goods',   current:22,  max:200, reorder:40 },
  { name:'Textiles',     current:45,  max:80,  reorder:15 },
  { name:'Furniture',    current:12,  max:30,  reorder:5  },
  { name:'Stationery',   current:5,   max:50,  reorder:10 },
  { name:'Appliances',   current:80,  max:90,  reorder:20 },
]

function InventoryBar({ current, max, reorder }) {
  const pct = Math.round((current / max) * 100)
  const color = pct < 20 ? '#EF233C' : pct < 50 ? '#FFD166' : '#00FFB3'
  return (
    <div>
      <div style={{ height:4, background:'#0A0E1A', borderRadius:2, overflow:'hidden', marginBottom:4 }}>
        <div style={{ height:'100%', width:`${pct}%`, background:color, borderRadius:2, transition:'width 0.5s' }} />
      </div>
      <div style={{ display:'flex', justifyContent:'space-between' }}>
        <span style={{ fontSize:10, color:'#5C7A96' }}>{current}/{max}</span>
        <span style={{ fontSize:10, fontFamily:'JetBrains Mono,monospace', color }}>{pct}%</span>
      </div>
    </div>
  )
}

export default function RetailerDashboard() {
  const { user } = useAuth()
  const [deliveries] = useState(initDeliveries)
  const [inventory] = useState(initInventory)
  const [form, setForm] = useState({ item:'', qty:'', supplier:'', urgency:'normal' })
  const [notif, setNotif] = useState('')

  const showNotif = msg => { setNotif(msg); setTimeout(() => setNotif(''), 3000) }

  const sendRequest = (e) => {
    e.preventDefault()
    if (!form.item) return showNotif('Please enter item name')
    showNotif(`Replenishment request for "${form.item}" sent to supplier!`)
    setForm({ item:'', qty:'', supplier:'', urgency:'normal' })
  }

  const lowStock = inventory.filter(i => i.current <= i.reorder).length

  return (
    <div className="page-fade" style={{ padding:'2rem', maxWidth:1400, margin:'0 auto' }}>
      {notif && <div style={{ position:'fixed', top:70, right:20, background:'#243248', border:'1px solid #00D4FF', borderRadius:10, padding:'12px 16px', fontSize:13, zIndex:999 }}>✓ {notif}</div>}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
        <div>
          <div style={{ fontSize:'1.5rem', fontWeight:700, letterSpacing:'-0.5px' }}>Retailer Delivery Tracker</div>
          <div style={{ fontSize:13, color:'#5C7A96', marginTop:4 }}>{user?.name} — {user?.zone}</div>
        </div>
        <span style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, background:'rgba(155,93,229,0.15)', color:'#9B5DE5', border:'1px solid rgba(155,93,229,0.3)' }}>Retailer</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
        {[
          { label:'Incoming Today',    val: deliveries.filter(d=>d.status==='in_transit').length, color:'#00D4FF', change:'In transit now' },
          { label:'ETA Next Delivery', val:'42 min', color:'#00FFB3', change:'On schedule' },
          { label:'Monthly Received',  val:'203',    color:'#FF6B35', change:'↑ 11% vs last month' },
          { label:'Low Stock Items',   val: lowStock, color: lowStock > 0 ? '#EF233C' : '#00FFB3', change: lowStock > 0 ? '↑ Action needed' : 'All stocked' },
        ].map(m => (
          <div key={m.label} className="metric-card">
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color:m.color }}>{m.val}</div>
            <div className={`metric-change ${m.color === '#EF233C' ? 'down' : 'up'}`}>{m.change}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem', marginBottom:'1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Incoming Deliveries</span>
            <button onClick={() => showNotif('Request sent to supplier!')} className="btn btn-primary" style={{ fontSize:12, padding:'6px 14px' }}>Request New</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Order</th><th>Supplier</th><th>Item</th><th>ETA</th><th>Status</th></tr></thead>
              <tbody>
                {deliveries.map(d => (
                  <tr key={d.id}>
                    <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11 }}>{d.id}</td>
                    <td style={{ fontSize:12 }}>{d.supplier}</td>
                    <td style={{ fontSize:12 }}>{d.item}</td>
                    <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11, color:'#00D4FF' }}>{d.eta}</td>
                    <td><span className={`status-badge status-${d.status}`}>{d.status.replace('_',' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Inventory Levels</span>
            <button onClick={() => showNotif('Report exported!')} className="btn btn-ghost" style={{ fontSize:12, padding:'6px 14px' }}>Export</button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {inventory.map(inv => (
              <div key={inv.name} style={{ background:'#141B2D', border:'1px solid #2D3F58', borderRadius:8, padding:'0.8rem' }}>
                <div style={{ fontSize:13, fontWeight:600, marginBottom:2 }}>{inv.name}</div>
                {inv.current <= inv.reorder && <div style={{ fontSize:10, color:'#EF233C', marginBottom:4 }}>⚠ Reorder needed</div>}
                <InventoryBar current={inv.current} max={inv.max} reorder={inv.reorder} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Request Inventory Replenishment</span></div>
        <form onSubmit={sendRequest} style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <input className="form-input" style={{ flex:2, minWidth:180 }} placeholder="Item name (e.g. FMCG Goods)" value={form.item} onChange={e => setForm(f=>({...f, item:e.target.value}))} />
          <input className="form-input" type="number" style={{ width:150 }} placeholder="Quantity needed" value={form.qty} onChange={e => setForm(f=>({...f, qty:e.target.value}))} />
          <input className="form-input" style={{ flex:1, minWidth:180 }} placeholder="Preferred supplier (optional)" value={form.supplier} onChange={e => setForm(f=>({...f, supplier:e.target.value}))} />
          <select className="form-input" style={{ width:140 }} value={form.urgency} onChange={e => setForm(f=>({...f, urgency:e.target.value}))}>
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
            <option value="critical">Critical</option>
          </select>
          <button type="submit" className="btn btn-primary" style={{ whiteSpace:'nowrap' }}>Send Request</button>
        </form>
      </div>
    </div>
  )
}
