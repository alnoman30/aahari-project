import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from '../api/client'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  useEffect(() => {
    if (!getToken()) return
    api
      .get('/auth/me')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  const finish = (res) => {
    setToken(res.token)
    setUser(res.user)
    return res.user
  }

  const value = {
    user,
    loading,
    isAdmin: user?.role === 'admin',
    login: (email, password) => api.post('/auth/login', { email, password }).then(finish),
    register: (data) => api.post('/auth/register', data).then(finish),
    updateProfile: (data) => api.put('/auth/profile', data).then((u) => (setUser(u), u)),
    logout: async () => {
      try {
        await api.post('/auth/logout')
      } catch {
        /* the token is removed locally either way */
      }
      setToken(null)
      setUser(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
