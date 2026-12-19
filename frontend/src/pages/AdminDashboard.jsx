import React, { useState, useEffect } from 'react'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useAuth } from '../context/AuthContext'

const weeklyData = [
  { day:'Mon', deliveries:142, reduced:38 },
  { day:'Tue', deliveries:158, reduced:42 },
  { day:'Wed', deliveries:131, reduced:35 },
  { day:'Thu', deliveries:175, reduced:48 },
  { day:'Fri', deliveries:189, reduced:52 },
  { day:'Sat', deliveries:201, reduced:56 },
  { day:'Sun', deliveries:167, reduced:44 },
]
const routeData = [
  { month:'Jan', before:85, after:60 },
  { month:'Feb', before:90, after:63 },
  { month:'Mar', before:88, after:61 },
  { month:'Apr', before:92, after:65 },
  { month:'May', before:95, after:67 },
  { month:'Jun', before:89, after:63 },
]
const statusData = [
  { name:'Delivered', value:65, color:'#00FFB3' },
  { name:'In Transit', value:20, color:'#00D4FF' },
  { name:'Pending',    value:12, color:'#FFD166' },
  { name:'Cancelled',  value:3,  color:'#EF233C' },
]
const users = [
  { name:'Rajesh Kumar',  role:'Supplier',    zone:'Mira Road',      deliveries:142, active:true  },
  { name:'Sunita Patel',  role:'Transporter', zone:'Bhayander W.',   deliveries:89,  active:true  },
  { name:'Amit Shah',     role:'Retailer',    zone:'Mira Road E.',   deliveries:203, active:true  },
  { name:'Priya Mehta',   role:'Supplier',    zone:'Bhayander E.',   deliveries:67,  active:false },
  { name:'Vikram Nair',   role:'Transporter', zone:'Mira Road',      deliveries:311, active:true  },
]

const HeatCell = ({ value }) => {
  const colors = ['#1A3A2A','#1D5C40','#0D9E75','#FFD166','#FF6B35','#EF233C']
  const idx = Math.min(Math.floor(value / 20), 5)
  return <div style={{ background:colors[idx], borderRadius:3, aspectRatio:'1', minWidth:14 }} title={`Congestion: ${value}`} />
}

export default function AdminDashboard() {
  const { user, API } = useAuth()
  const [aiData, setAiData] = useState({ pred:'+14%', zone:'Bhayander W.', pools:'8 trips' })
  const [notif, setNotif] = useState('')

  const showNotif = (msg) => { setNotif(msg); setTimeout(() => setNotif(''), 3000) }

  const refreshAI = () => {
    const preds = ['+11%','+14%','+18%','+8%','+22%']
    const zones = ['Bhayander W.','Mira Road','Nalasopara','Kashimira']
    const pools = ['6 trips','8 trips','10 trips','12 trips']
    setAiData({
      pred: preds[Math.floor(Math.random()*preds.length)],
      zone: zones[Math.floor(Math.random()*zones.length)],
      pools: pools[Math.floor(Math.random()*pools.length)],
    })
    showNotif('AI predictions refreshed with latest data')
  }

  const heatRows = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const heatHours = [6,8,9,10,11,12,14,16,17,18,19,20]
  const hotHours = [9,10,11,17,18,19]

  const tooltipStyle = { background:'#1E2A3D', border:'1px solid #2D3F58', color:'#E8F4FD', fontSize:12, borderRadius:8 }

  return (
    <div className="page-fade" style={{ padding:'2rem', maxWidth:1400, margin:'0 auto' }}>
      {notif && <div style={{ position:'fixed', top:70, right:20, background:'#243248', border:'1px solid #00D4FF', borderRadius:10, padding:'12px 16px', fontSize:13, zIndex:999 }}>✓ {notif}</div>}

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
        <div>
          <div style={{ fontSize:'1.5rem', fontWeight:700, letterSpacing:'-0.5px' }}>Authority Analytics Dashboard</div>
          <div style={{ fontSize:13, color:'#5C7A96', marginTop:4 }}>Mira Bhayandar Urban Logistics — Live Overview</div>
        </div>
        <span style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, background:'rgba(0,255,179,0.12)', color:'#00FFB3', border:'1px solid rgba(0,255,179,0.3)' }}>Admin / Authority</span>
      </div>

      {/* Eco bar */}
      <div style={{ background:'linear-gradient(90deg,rgba(0,255,179,0.08),rgba(0,212,255,0.08))', border:'1px solid rgba(0,255,179,0.2)', borderRadius:10, padding:'1rem 1.5rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
        {[
          { icon:'🌱', val:'2,847 kg', label:'CO₂ Saved This Month' },
          { icon:'🚫', val:'412',      label:'Duplicate Trips Eliminated' },
          { icon:'⛽', val:'1,240 L',  label:'Fuel Saved' },
          { icon:'📈', val:'34%',      label:'Efficiency Increase' },
        ].map(e => (
          <div key={e.label} style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:22 }}>{e.icon}</span>
            <div>
              <div style={{ fontSize:'1.1rem', fontWeight:700, color:'#00FFB3', fontFamily:'JetBrains Mono,monospace' }}>{e.val}</div>
              <div style={{ fontSize:11, color:'#5C7A96' }}>{e.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
        {[
          { label:'Total Deliveries', val:'1,847', change:'↑ 12% vs last month', up:true,  color:'#00D4FF' },
          { label:'Active Vehicles',  val:'48',    change:'↑ 3 new today',        up:true,  color:'#00FFB3' },
          { label:'Avg Route Saving', val:'23 km', change:'↑ 8% optimized',       up:true,  color:'#FF6B35' },
          { label:'System Uptime',    val:'99.8%', change:'All systems nominal',   up:true,  color:'#9B5DE5' },
        ].map(m => (
          <div key={m.label} className="metric-card">
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color:m.color }}>{m.val}</div>
            <div className={`metric-change ${m.up?'up':''}`}>{m.change}</div>
          </div>
        ))}
      </div>

      {/* AI Panel */}
      <div className="card" style={{ marginBottom:'1.5rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:'1rem' }}>
          <div style={{ width:32, height:32, background:'linear-gradient(135deg,#9B5DE5,#00D4FF)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>🤖</div>
          <div>
            <div style={{ fontSize:14, fontWeight:600 }}>AI Demand Prediction Engine</div>
            <div style={{ fontSize:11, color:'#5C7A96' }}>Based on historical patterns + seasonal analysis</div>
          </div>
          <button onClick={refreshAI} className="btn btn-ghost" style={{ fontSize:12, padding:'6px 14px', marginLeft:'auto' }}>Refresh Predictions</button>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
          {[
            { label:'Predicted Deliveries Tomorrow', val:aiData.pred, note:'Higher than avg — pre-weekend surge', color:'#9B5DE5' },
            { label:'Congestion Risk Zone',           val:aiData.zone, note:'Peak: 9–11 AM, 5–7 PM',             color:'#FF6B35' },
            { label:'Recommended Load Pool',          val:aiData.pools,note:'Can be merged → 3 consolidated runs',color:'#00FFB3' },
          ].map(a => (
            <div key={a.label} style={{ background:'#141B2D', border:'1px solid #2D3F58', borderRadius:8, padding:'1rem' }}>
              <div style={{ fontSize:11, color:'#5C7A96', marginBottom:4 }}>{a.label}</div>
              <div style={{ fontSize:'1.1rem', fontWeight:700, color:a.color, fontFamily:'JetBrains Mono,monospace' }}>{a.val}</div>
              <div style={{ fontSize:11, color:'#9BBDD4', marginTop:4 }}>{a.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem', marginBottom:'1.5rem' }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Weekly Delivery Trends</span><span className="card-action">Export</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" tick={{ fill:'#5C7A96', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#5C7A96', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="deliveries" fill="#00D4FF" radius={[4,4,0,0]} name="Deliveries" />
              <Bar dataKey="reduced" fill="#00FFB3" radius={[4,4,0,0]} name="Trips Reduced" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Route Optimization Impact (km)</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={routeData}>
              <XAxis dataKey="month" tick={{ fill:'#5C7A96', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#5C7A96', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="before" stroke="#EF233C" strokeWidth={2} dot={{ r:3 }} name="Before" />
              <Line type="monotone" dataKey="after"  stroke="#00FFB3" strokeWidth={2} dot={{ r:3 }} name="After" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status pie + Heatmap */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:'1.5rem', marginBottom:'1.5rem' }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Delivery Status</span></div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                {statusData.map((s, i) => <Cell key={i} fill={s.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [`${v}%`, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center' }}>
            {statusData.map(s => (
              <div key={s.name} style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'#9BBDD4' }}>
                <div style={{ width:8, height:8, borderRadius:2, background:s.color }} />
                {s.name} {s.value}%
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Congestion Heatmap — Hourly (Mon–Sun)</span></div>
          <div style={{ display:'grid', gridTemplateColumns:`40px repeat(${heatHours.length},1fr)`, gap:3 }}>
            <div />
            {heatHours.map(h => <div key={h} style={{ textAlign:'center', color:'#5C7A96', fontSize:9, padding:'2px 0' }}>{h}h</div>)}
            {heatRows.map(day => (
              <React.Fragment key={day}>
                <div style={{ color:'#5C7A96', fontSize:10, display:'flex', alignItems:'center' }}>{day}</div>
                {heatHours.map(h => {
                  const hot = hotHours.includes(h)
                  const val = hot ? 60 + Math.random()*40 : Math.random()*40
                  return <HeatCell key={h} value={val} />
                })}
              </React.Fragment>
            ))}
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:8 }}>
            <span style={{ fontSize:11, color:'#5C7A96' }}>Low</span>
            <div style={{ display:'flex', gap:4 }}>
              {['#1A3A2A','#1D5C40','#0D9E75','#FFD166','#FF6B35','#EF233C'].map(c => <div key={c} style={{ width:12, height:12, borderRadius:2, background:c }} />)}
            </div>
            <span style={{ fontSize:11, color:'#5C7A96' }}>High</span>
          </div>
        </div>
      </div>

      {/* User Management */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">User Management</span>
          <button onClick={() => showNotif('Invite sent!')} className="btn btn-primary" style={{ fontSize:12, padding:'6px 14px' }}>+ Invite User</button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>User</th><th>Role</th><th>Zone</th><th>Deliveries</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.name}>
                  <td>{u.name}</td>
                  <td style={{ color:'#9BBDD4' }}>{u.role}</td>
                  <td style={{ color:'#5C7A96' }}>{u.zone}</td>
                  <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:12 }}>{u.deliveries}</td>
                  <td><span className={`status-badge ${u.active ? 'status-delivered' : 'status-pending'}`}>{u.active ? 'Active' : 'Pending'}</span></td>
                  <td><span onClick={() => showNotif(`Managing ${u.name}`)} style={{ color:'#00D4FF', cursor:'pointer', fontSize:12 }}>Manage</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
