import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('cvmp_token')
    if (token) {
      fetchCurrentUser()
    } else {
      setLoading(false)
    }
  }, [])

  // Fetch current user from backend
  const fetchCurrentUser = async () => {
    try {
      const data = await api.me()
      setUser(data.user)
      setIsAuthenticated(true)
    } catch (err) {
      console.error('Failed to fetch user:', err)
      logout()
    } finally {
      setLoading(false)
    }
  }

  // Login function
  const login = async (email, password) => {
    try {
      const data = await api.login(email, password)
      localStorage.setItem('cvmp_token', data.token)
      setUser(data.user)
      setIsAuthenticated(true)
      return { success: true, user: data.user }
    } catch (err) {
      return { 
        success: false, 
        error: err.error || err.message || 'Login failed' 
      }
    }
  }

  // Signup function
  const signup = async (userData) => {
    try {
      const data = await api.register(
        userData.name, 
        userData.email, 
        userData.password, 
        userData.role,
        userData.registrationNumber || null
      )
      localStorage.setItem('cvmp_token', data.token)
      setUser(data.user)
      setIsAuthenticated(true)
      return { success: true, user: data.user }
    } catch (err) {
      return { 
        success: false, 
        error: err.error || err.message || 'Signup failed' 
      }
    }
  }

  // Logout function
  const logout = () => {
    localStorage.removeItem('cvmp_token')
    setUser(null)
    setIsAuthenticated(false)
  }

  // Update user profile
  const updateUser = (updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }))
  }

  // Check if user has specific role
  const hasRole = (roles) => {
    if (!user) return false
    const roleArray = Array.isArray(roles) ? roles : [roles]
    return roleArray.includes(user.role)
  }

  // Check if user is admin
  const isAdmin = () => hasRole('Admin')

  // Check if user is organizer or NGO (can create events)
  const canCreateEvents = () => hasRole(['Organizer', 'NGO', 'Admin'])

  // Check if user is volunteer
  const isVolunteer = () => hasRole('Volunteer')

  // Get token
  const getToken = () => localStorage.getItem('cvmp_token')

  const value = {
    user,
    loading,
    isAuthenticated,
    token: getToken(),
    login,
    signup,
    logout,
    updateUser,
    fetchCurrentUser,
    hasRole,
    isAdmin,
    canCreateEvents,
    isVolunteer,
    getToken
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
