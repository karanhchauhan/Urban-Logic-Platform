import React, { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../context/AuthContext'

const chartData = [
  { week:'W1', shipments:18 }, { week:'W2', shipments:22 }, { week:'W3', shipments:19 },
  { week:'W4', shipments:28 }, { week:'W5', shipments:24 }, { week:'W6', shipments:31 },
  { week:'W7', shipments:27 }, { week:'W8', shipments:35 },
]

const initOrders = [
  { id:'#S-001', destination:'Bhayander W., Sector 4', item:'Electronics', weight:'120 kg', priority:'Express',  status:'in_transit' },
  { id:'#S-002', destination:'Mira Road East, MG Road', item:'FMCG',       weight:'80 kg',  priority:'Standard', status:'delivered'  },
  { id:'#S-003', destination:'Nalasopara',              item:'Furniture',   weight:'340 kg', priority:'Standard', status:'pending'    },
  { id:'#S-004', destination:'Vasai West, Link Road',   item:'Textiles',    weight:'95 kg',  priority:'Standard', status:'pending'    },
]

export default function SupplierDashboard() {
  const { user } = useAuth()
  const [orders, setOrders] = useState(initOrders)
  const [form, setForm] = useState({ destination:'', item:'', weight:'', priority:'standard' })
  const [notif, setNotif] = useState('')
  let nextId = 5

  const showNotif = (msg) => { setNotif(msg); setTimeout(() => setNotif(''), 3000) }

  const addOrder = (e) => {
    e.preventDefault()
    if (!form.destination || !form.item || !form.weight) return showNotif('Please fill all fields')
    const newOrder = {
      id: `#S-00${nextId++}`, destination: form.destination, item: form.item,
      weight: `${form.weight} kg`, priority: form.priority, status: 'pending'
    }
    setOrders(prev => [newOrder, ...prev])
    setForm({ destination:'', item:'', weight:'', priority:'standard' })
    showNotif('Delivery request added — awaiting transporter assignment')
  }

  const tooltipStyle = { background:'#1E2A3D', border:'1px solid #2D3F58', color:'#E8F4FD', fontSize:12, borderRadius:8 }

  return (
    <div className="page-fade" style={{ padding:'2rem', maxWidth:1400, margin:'0 auto' }}>
      {notif && <div style={{ position:'fixed', top:70, right:20, background:'#243248', border:'1px solid #00D4FF', borderRadius:10, padding:'12px 16px', fontSize:13, zIndex:999 }}>✓ {notif}</div>}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
        <div>
          <div style={{ fontSize:'1.5rem', fontWeight:700, letterSpacing:'-0.5px' }}>Supplier Operations</div>
          <div style={{ fontSize:13, color:'#5C7A96', marginTop:4 }}>{user?.name} — {user?.zone} Zone</div>
        </div>
        <span style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, background:'rgba(255,107,53,0.15)', color:'#FF6B35', border:'1px solid rgba(255,107,53,0.3)' }}>Supplier</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
        {[
          { label:'Active Orders',    val: orders.filter(o=>o.status==='pending'||o.status==='in_transit').length, color:'#FF6B35', change:'Current open orders' },
          { label:'Delivered (Month)',val:'142', color:'#00FFB3', change:'↑ 18% vs last month' },
          { label:'Pending Pickup',   val: orders.filter(o=>o.status==='pending').length, color:'#00D4FF', change:'Awaiting transporter' },
          { label:'Shared Loads',     val:'28',  color:'#9B5DE5', change:'↑ Consolidated trips' },
        ].map(m => (
          <div key={m.label} className="metric-card">
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color:m.color }}>{m.val}</div>
            <div className="metric-change up">{m.change}</div>
          </div>
        ))}
      </div>

      {/* Add Delivery Form */}
      <div className="card" style={{ marginBottom:'1.5rem' }}>
        <div className="card-header"><span className="card-title">Add New Delivery Request</span></div>
        <form onSubmit={addOrder} style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <input className="form-input" style={{ flex:2, minWidth:200 }} placeholder="Destination (e.g. Bhayander W, Sector 4)" value={form.destination} onChange={e => setForm(f=>({...f, destination:e.target.value}))} />
          <input className="form-input" style={{ flex:1, minWidth:150 }} placeholder="Item (e.g. Electronics)" value={form.item} onChange={e => setForm(f=>({...f, item:e.target.value}))} />
          <input className="form-input" type="number" style={{ width:130 }} placeholder="Weight (kg)" value={form.weight} onChange={e => setForm(f=>({...f, weight:e.target.value}))} />
          <select className="form-input" style={{ width:140 }} value={form.priority} onChange={e => setForm(f=>({...f, priority:e.target.value}))}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
            <option value="fragile">Fragile</option>
          </select>
          <button type="submit" className="btn btn-primary" style={{ whiteSpace:'nowrap' }}>+ Add Request</button>
        </form>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
        <div className="card">
          <div className="card-header"><span className="card-title">My Delivery Requests</span><span className="card-action">Filter</span></div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>ID</th><th>Destination</th><th>Item</th><th>Weight</th><th>Priority</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11 }}>{o.id}</td>
                    <td style={{ maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{o.destination}</td>
                    <td>{o.item}</td>
                    <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:12 }}>{o.weight}</td>
                    <td><span style={{ fontSize:11, color:'#9BBDD4', textTransform:'capitalize' }}>{o.priority}</span></td>
                    <td><span className={`status-badge status-${o.status}`}>{o.status.replace('_',' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Shipment Volume (Last 8 Weeks)</span></div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <XAxis dataKey="week" tick={{ fill:'#5C7A96', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#5C7A96', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="shipments" stroke="#FF6B35" strokeWidth={2.5} dot={{ r:4, fill:'#FF6B35' }} name="Shipments" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
