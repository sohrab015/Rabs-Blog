import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from '../api/auth'
import { AuthContext } from './contexts'

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('fieldnotes_token')))
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('fieldnotes_token')
    if (!token) return

    getCurrentUser()
      .then(({ data }) => setUser(data))
      .catch(() => {
        localStorage.removeItem('fieldnotes_token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const signIn = useCallback(async (credentials) => {
    const { data } = await loginRequest(credentials)
    localStorage.setItem('fieldnotes_token', data.token)
    setUser(data.user)
    return data.user
  }, [])

  const signOut = useCallback(async () => {
    try {
      if (localStorage.getItem('fieldnotes_token')) await logoutRequest()
    } finally {
      localStorage.removeItem('fieldnotes_token')
      setUser(null)
    }
  }, [])

  const value = useMemo(() => ({ user, loading, signIn, signOut }), [user, loading, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
