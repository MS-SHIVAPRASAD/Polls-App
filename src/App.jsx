import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import Header from '@/components/Header'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import PollList from '@/pages/PollList'
import PollDetail from '@/pages/PollDetail'
import CreatePoll from '@/pages/CreatePoll'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }
  
  return user ? children : <Navigate to="/login" replace />
}

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }
  
  return !user ? children : <Navigate to="/polls" replace />
}

const AppRoutes = () => {
  const { user } = useAuth()
  
  return (
    <>
      {user && <Header />}
      <Routes>
        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } />
        <Route path="/polls" element={
          <ProtectedRoute>
            <PollList />
          </ProtectedRoute>
        } />
        <Route path="/poll/:id" element={
          <ProtectedRoute>
            <PollDetail />
          </ProtectedRoute>
        } />
        <Route path="/create-poll" element={
          <ProtectedRoute>
            <CreatePoll />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/polls" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <AppRoutes />
      </div>
    </AuthProvider>
  )
}

export default App
