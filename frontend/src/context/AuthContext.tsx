import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authApi, orgApi } from '../services/api'

interface User {
  id: string
  name: string
  email: string
  created_at: string
}

interface Organization {
  id: string
  name: string
  owner_id: string
}

interface AuthContextType {
  user: User | null
  org: Organization | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, orgName?: string) => Promise<void>
  logout: () => void
  setActiveOrg: (org: Organization) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [org, setOrg] = useState<Organization | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('cp_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      authApi.me()
        .then(async (res) => {
          setUser(res.data)
          // Load first organization
          const orgsRes = await orgApi.list()
          if (orgsRes.data.length > 0) {
            const savedOrgId = localStorage.getItem('cp_org_id')
            const activeOrg = orgsRes.data.find((o: Organization) => o.id === savedOrgId) || orgsRes.data[0]
            setOrg(activeOrg)
            localStorage.setItem('cp_org_id', activeOrg.id)
          }
        })
        .catch(() => {
          localStorage.removeItem('cp_token')
          setToken(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [token])

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password })
    const t = res.data.access_token
    localStorage.setItem('cp_token', t)
    setToken(t)
  }

  const register = async (name: string, email: string, password: string, orgName?: string) => {
    const res = await authApi.register({ name, email, password, organization_name: orgName })
    const t = res.data.access_token
    localStorage.setItem('cp_token', t)
    setToken(t)
  }

  const logout = () => {
    localStorage.removeItem('cp_token')
    localStorage.removeItem('cp_org_id')
    setToken(null)
    setUser(null)
    setOrg(null)
  }

  const setActiveOrg = (o: Organization) => {
    setOrg(o)
    localStorage.setItem('cp_org_id', o.id)
  }

  return (
    <AuthContext.Provider value={{ user, org, token, loading, login, register, logout, setActiveOrg }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
