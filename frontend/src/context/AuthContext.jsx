import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const API = axios.create({ baseURL: '/api' })

// Attach token to every request
API.interceptors.request.use(config => {
  const token = localStorage.getItem('ulf_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('ulf_user')
    const token = localStorage.getItem('ulf_token')
    if (stored && token) {
      setUser(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/auth/login', { email, password })
      if (data.success) {
        localStorage.setItem('ulf_token', data.token)
        localStorage.setItem('ulf_user', JSON.stringify(data.user))
        setUser(data.user)
        return { success: true, role: data.user.role }
      }
    } catch (err) {
      // Fallback demo login if API is down
      const demoUsers = {
        'admin@miralink.example.test':          { id:1, name:'Admin Authority', email:'admin@miralink.example.test',          role:'admin',       zone:'All Zones' },
        'supplier@rajeshexports.example.test':      { id:2, name:'Rajesh Kumar',    email:'supplier@rajeshexports.example.test',      role:'supplier',    zone:'Mira Road' },
        'transporter@vikramlogistics.example.test': { id:3, name:'Vikram Nair',     email:'transporter@vikramlogistics.example.test', role:'transporter', zone:'Mira Road' },
        'retailer@amitshahprovisions.example.test': { id:4, name:'Amit Shah',       email:'retailer@amitshahprovisions.example.test', role:'retailer',    zone:'Mira Road East' },
      }
      if (demoUsers[email] && password === 'password123') {
        const u = demoUsers[email]
        localStorage.setItem('ulf_token', 'demo-token')
        localStorage.setItem('ulf_user', JSON.stringify(u))
        setUser(u)
        return { success: true, role: u.role }
      }
      return { success: false, message: err.response?.data?.message || 'Login failed. Use demo credentials.' }
    }
  }

  const logout = () => {
    localStorage.removeItem('ulf_token')
    localStorage.removeItem('ulf_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, API }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
export { API }
