/**
 * src/context/AuthContext.jsx
 * ────────────────────────────
 * Provides authentication state and session persistence to the entire app.
 *
 * Token is stored in localStorage under 'access_token'.
 * User object is stored under 'user'.
 */

import { useState, useEffect, useCallback } from 'react'
import { AuthContext } from './authContextDef'
import { getMe } from '../services/authService'

function readStoredUser() {
  try {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  } catch {
    localStorage.removeItem('user')
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('access_token') ?? null)
  const [user, setUser]   = useState(() => readStoredUser())
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('access_token')))

  const clearSession = useCallback(() => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  // On mount (when a persisted token exists), verify it via GET /api/auth/me
  useEffect(() => {
    if (!token) return

    let active = true
    getMe()
      .then((res) => {
        if (!active) return
        setUser(res.data)
        localStorage.setItem('user', JSON.stringify(res.data))
      })
      .catch(() => {
        if (!active) return
        clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Listen for 401 unauthorized events from Axios and cross-tab storage changes
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession()
      setLoading(false)
    }

    const handleStorage = (event) => {
      if (event.key === 'access_token') {
        if (!event.newValue) {
          setToken(null)
          setUser(null)
        } else {
          setToken(event.newValue)
          setUser(readStoredUser())
        }
      } else if (event.key === 'user') {
        setUser(readStoredUser())
      }
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
      window.removeEventListener('storage', handleStorage)
    }
  }, [clearSession])

  const refreshUser = useCallback(async () => {
    const res = await getMe()
    setUser(res.data)
    localStorage.setItem('user', JSON.stringify(res.data))
    return res.data
  }, [])

  /**
   * Call after a successful POST /api/auth/login.
   * @param {string} accessToken  – the JWT returned by the backend
   * @param {object} userData     – optional user object (fetched via /me if absent)
   */
  const login = useCallback(async (accessToken, userData = null) => {
    localStorage.setItem('access_token', accessToken)
    setToken(accessToken)

    if (userData) {
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      return userData
    }

    const res = await getMe()
    setUser(res.data)
    localStorage.setItem('user', JSON.stringify(res.data))
    return res.data
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token),
    loading,
    login,
    logout,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
