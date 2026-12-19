import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roles = [
  { id:'admin',       icon:'🏛', label:'Admin / Authority', desc:'Analytics & system management', email:'admin@miralink.example.test' },
  { id:'supplier',    icon:'🏭', label:'Supplier',           desc:'Manage shipments & requests',   email:'supplier@rajeshexports.example.test' },
  { id:'transporter', icon:'🚚', label:'Transporter',        desc:'View routes & update status',   email:'transporter@vikramlogistics.example.test' },
  { id:'retailer',    icon:'🏪', label:'Retailer',           desc:'Track deliveries & inventory',  email:'retailer@amitshahprovisions.example.test' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const defaultRole = location.state?.role || 'admin'

  const [selected, setSelected] = useState(defaultRole)
  const [email, setEmail] = useState(roles.find(r => r.id === defaultRole)?.email || '')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const selectRole = (id) => {
    setSelected(id)
    setEmail(roles.find(r => r.id === id).email)
    setError('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    const result = await login(email, password)
    setLoading(false)
    if (result?.success) navigate(`/dashboard/${result.role}`)
    else setError(result?.message || 'Login failed')
  }

  const currentRole = roles.find(r => r.id === selected)

  return (
    <div className="page-fade" style={{ minHeight:'calc(100vh - 60px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem', maxWidth:960, width:'100%' }}>

        {/* Left: info + role cards */}
        <div style={{ display:'flex', flexDirection:'column', justifyContent:'center' }}>
          <h2 style={{ fontSize:'2rem', fontWeight:700, letterSpacing:'-1px', marginBottom:'1rem' }}>Select Your Role</h2>
          <p style={{ color:'#9BBDD4', lineHeight:1.7, marginBottom:'2rem' }}>
            Urban Link Flow provides dedicated dashboards for each stakeholder in the urban logistics ecosystem.
          </p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {roles.map(r => (
              <div key={r.id} onClick={() => selectRole(r.id)} style={{
                background: selected === r.id ? '#243248' : '#1E2A3D',
                border: `1px solid ${selected === r.id ? '#00D4FF' : '#2D3F58'}`,
                borderRadius:10, padding:'1rem', cursor:'pointer', transition:'all 0.2s'
              }}>
                <div style={{ fontSize:20, marginBottom:4 }}>{r.icon}</div>
                <div style={{ fontSize:13, fontWeight:600 }}>{r.label}</div>
                <div style={{ fontSize:11, color:'#5C7A96', marginTop:2 }}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: login form */}
        <div className="card" style={{ padding:'2.5rem' }}>
          <div style={{ marginBottom:'2rem' }}>
            <h3 style={{ fontSize:'1.3rem', fontWeight:700, marginBottom:4 }}>{currentRole?.icon} {currentRole?.label} Login</h3>
            <p style={{ fontSize:13, color:'#9BBDD4' }}>{currentRole?.desc}</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email Address</label>
              <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            {error && <div style={{ background:'rgba(239,35,60,0.1)', border:'1px solid rgba(239,35,60,0.3)', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#EF233C', marginBottom:'1rem' }}>{error}</div>}

            <button type="submit" className="btn btn-primary" style={{ width:'100%', padding:12, fontSize:15 }} disabled={loading}>
              {loading ? 'Signing in…' : `Sign In as ${currentRole?.label}`}
            </button>
          </form>

          <div style={{ marginTop:'1rem', padding:10, background:'#141B2D', borderRadius:8, fontSize:12, color:'#5C7A96' }}>
            <strong style={{ color:'#9BBDD4' }}>Demo credentials:</strong><br/>
            Email: {currentRole?.email}<br/>
            Password: password123
          </div>

          <div style={{ marginTop:'1.5rem', borderTop:'1px solid #2D3F58', paddingTop:'1.5rem' }}>
            <p style={{ fontSize:13, color:'#9BBDD4', marginBottom:'0.8rem' }}>Quick access — click to prefill:</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {roles.map(r => (
                <button key={r.id} onClick={() => { selectRole(r.id); setPassword('password123') }} className="btn btn-ghost" style={{ fontSize:11, padding:'5px 10px' }}>
                  {r.icon} {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
