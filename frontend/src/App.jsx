import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import SupplierDashboard from './pages/SupplierDashboard'
import TransporterDashboard from './pages/TransporterDashboard'
import RetailerDashboard from './pages/RetailerDashboard'

function ProtectedRoute({ children, role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={`/dashboard/${user.role}`} replace />
  return children
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard/admin" element={
          <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/dashboard/supplier" element={
          <ProtectedRoute role="supplier"><SupplierDashboard /></ProtectedRoute>
        } />
        <Route path="/dashboard/transporter" element={
          <ProtectedRoute role="transporter"><TransporterDashboard /></ProtectedRoute>
        } />
        <Route path="/dashboard/retailer" element={
          <ProtectedRoute role="retailer"><RetailerDashboard /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
