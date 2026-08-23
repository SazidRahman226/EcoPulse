import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('ecopulse_token'))

  useEffect(() => {
    if (token) {
      // Decode email from JWT payload
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setUser({ email: payload.sub })
      } catch (_) {
        setUser(null)
        setToken(null)
        localStorage.removeItem('ecopulse_token')
      }
    }
  }, [token])

  function login(newToken) {
    localStorage.setItem('ecopulse_token', newToken)
    setToken(newToken)
  }

  function logout() {
    localStorage.removeItem('ecopulse_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
