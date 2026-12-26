import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usersApi } from '../api'

const AuthContext = createContext(null)

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

const writeStorage = (token, user) => {
  if (token) localStorage.setItem('token', token)
  else localStorage.removeItem('token')

  if (user) localStorage.setItem('user', JSON.stringify(user))
  else localStorage.removeItem('user')
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(readStoredUser)
  // `booting` = we have a stored token and we are validating it with /users/profile-data
  const [booting, setBooting] = useState(() => Boolean(localStorage.getItem('token')))

  const applySession = useCallback((nextToken, nextUser) => {
    writeStorage(nextToken, nextUser)
    setToken(nextToken || null)
    setUser(nextUser || null)
  }, [])

  const logout = useCallback(() => {
    applySession(null, null)
  }, [applySession])

  const login = useCallback(
    async (credentials) => {
      const res = await usersApi.signin(credentials)
      const { token: nextToken, user: nextUser } = res.data
      applySession(nextToken, nextUser)
      return nextUser
    },
    [applySession],
  )

  const signup = useCallback(
    async (payload) => {
      const res = await usersApi.signup(payload)
      const { token: nextToken, user: nextUser } = res.data
      applySession(nextToken, nextUser)
      return nextUser
    },
    [applySession],
  )

  /** Re-read the authenticated profile (also used to refresh counts). */
  const refreshUser = useCallback(async () => {
    const res = await usersApi.profile()
    const nextUser = res?.data?.user
    if (nextUser) {
      writeStorage(localStorage.getItem('token'), nextUser)
      setUser(nextUser)
    }
    return nextUser
  }, [])

  /** The API rotates the token when the password changes. */
  const applyNewToken = useCallback((nextToken) => {
    if (!nextToken) return
    localStorage.setItem('token', nextToken)
    setToken(nextToken)
  }, [])

  // Validate any stored token once on first render.
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setBooting(false)
      return
    }

    let active = true
    usersApi
      .profile()
      .then((res) => {
        if (!active) return
        const nextUser = res?.data?.user
        if (nextUser) {
          writeStorage(localStorage.getItem('token'), nextUser)
          setUser(nextUser)
        }
      })
      .catch(() => {
        if (active) applySession(null, null)
      })
      .finally(() => {
        if (active) setBooting(false)
      })

    return () => {
      active = false
    }
  }, [applySession])

  // Fired by the axios interceptor when the API answers 401.
  useEffect(() => {
    const handleExpired = () => {
      setToken(null)
      setUser(null)
    }
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      booting,
      login,
      signup,
      logout,
      refreshUser,
      applyNewToken,
    }),
    [token, user, booting, login, signup, logout, refreshUser, applyNewToken],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
