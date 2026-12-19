import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roleBadgeStyle = {
  admin:       { background:'rgba(0,255,179,0.12)',   color:'#00FFB3', border:'1px solid rgba(0,255,179,0.3)'   },
  supplier:    { background:'rgba(255,107,53,0.15)',  color:'#FF6B35', border:'1px solid rgba(255,107,53,0.3)'  },
  transporter: { background:'rgba(0,212,255,0.12)',   color:'#00D4FF', border:'1px solid rgba(0,212,255,0.3)'   },
  retailer:    { background:'rgba(155,93,229,0.15)',  color:'#9B5DE5', border:'1px solid rgba(155,93,229,0.3)'  },
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <nav style={{
      position:'sticky', top:0, zIndex:100,
      background:'rgba(10,14,26,0.95)', backdropFilter:'blur(12px)',
      borderBottom:'1px solid #2D3F58', padding:'0 2rem',
      display:'flex', alignItems:'center', justifyContent:'space-between', height:60
    }}>
      <div onClick={() => navigate('/')} style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
        <div style={{ width:32, height:32, background:'linear-gradient(135deg,#00D4FF,#00FFB3)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>🏙</div>
        <span style={{ fontSize:18, fontWeight:700, letterSpacing:'-0.5px' }}>Urban<span style={{color:'#00D4FF'}}>Link</span> Flow</span>
      </div>

      <div style={{ display:'flex', gap:4 }}>
        <button onClick={() => navigate('/')} className="btn btn-ghost" style={{ padding:'6px 14px', fontSize:13 }}>Home</button>
        {user && <button onClick={() => navigate(`/dashboard/${user.role}`)} className="btn btn-ghost" style={{ padding:'6px 14px', fontSize:13 }}>Dashboard</button>}
        {!user && <button onClick={() => navigate('/login')} className="btn btn-ghost" style={{ padding:'6px 14px', fontSize:13 }}>Login</button>}
      </div>

      <div style={{ display:'flex', gap:10, alignItems:'center' }}>
        {user ? (
          <>
            <span style={{ fontSize:12, color:'#9BBDD4' }}>{user.name}</span>
            <span style={{ padding:'4px 12px', borderRadius:20, fontSize:11, fontWeight:600, ...roleBadgeStyle[user.role] }}>{user.role}</span>
            <button onClick={handleLogout} className="btn btn-ghost" style={{ fontSize:12, padding:'6px 14px' }}>Logout</button>
          </>
        ) : (
          <>
            <button onClick={() => navigate('/login')} className="btn btn-ghost" style={{ fontSize:13 }}>Sign In</button>
            <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ fontSize:13 }}>Get Started</button>
          </>
        )}
      </div>
    </nav>
  )
}
