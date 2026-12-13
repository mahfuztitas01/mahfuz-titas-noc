import { createContext, useContext, useEffect, useState } from 'react'

// ---------------------------------------------------------------------------
// Frontend authentication (no backend yet).
// Team users have full access. Client users are scoped to ONE client (clientId)
// and can only monitor that ISP.
// NOTE: passwords are stored in localStorage only — a real backend must
// hash them and scope every API response by the user's clientId.
// ---------------------------------------------------------------------------

const USERS_KEY = 'mtnoc_users_v2'
// Only "Remember me" sessions are persisted (localStorage). A normal sign-in
// lives in memory only, so opening/pasting the site link always shows Login.
const SESSION_KEY = 'mtnoc_session_v3'
const LEGACY_SESSION_KEY = 'mtnoc_session_v2'

// Only the owner's account is built in. Every other account must be created
// by the owner in Management — there are no demo team/client users.
const SEED_USERS = [
  { id: 1, name: 'Mahfuz Titas', username: 'mahfuz', email: 'mahfuztitas01@gmail.com', role: 'Super Admin', status: 'active', password: 'admin123', clientId: null, lastLogin: 'Never' },
]

// Demo accounts shipped by older versions; dropped from stored users so they
// no longer appear or log in. Owner-created users (Date.now() ids) are kept.
const DEMO_USERNAMES = new Set(['rahat', 'sadia', 'arif', 'rahim', 'karim', 'sangram', 'nabin', 'sakib', 'titaslink', 'bismillah', 'fastnet', 'delta', 'prime', 'nexus', 'orbital', 'connect', 'speednet', 'urbannet', 'galaxy', 'optica', 'megaline', 'cloudnet', 'wireline'])
const isDemoUser = (u) => u && u.id !== 1 && DEMO_USERNAMES.has(String(u.username || '').toLowerCase())

function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    if (v == null) return fallback
    if (Array.isArray(fallback)) return Array.isArray(v) ? v : fallback
    if (fallback && typeof fallback === 'object') {
      return v && typeof v === 'object' && !Array.isArray(v) ? v : fallback
    }
    return v
  } catch {
    return fallback
  }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const stored = load(USERS_KEY, SEED_USERS)
      .filter((u) => u && !isDemoUser(u))
      .map((u) => (u.email === 'mahfuz@noc.local' ? { ...u, email: 'mahfuztitas01@gmail.com' } : u))
    return stored.some((u) => u.id === 1) ? stored : [...SEED_USERS, ...stored]
  })
  const [currentUser, setCurrentUser] = useState(() => {
    const session = load(SESSION_KEY, null)
    return session && !isDemoUser(session) ? session : null
  })
  const [remember, setRemember] = useState(() => Boolean(load(SESSION_KEY, null)))

  // Clear the old always-persistent session so visitors land on the Login page.
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
    } catch {
      /* ignore */
    }
  }, [users])

  useEffect(() => {
    try {
      if (currentUser && remember) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser))
      else localStorage.removeItem(SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [currentUser, remember])

  const login = (username, password, rememberMe = false) => {
    const key = String(username || '').trim().toLowerCase()
    const user = users.find((u) => u.username.toLowerCase() === key || (u.email || '').toLowerCase() === key)
    if (!user) return { ok: false, error: 'No account found for that username/email' }
    if (user.status === 'disabled') return { ok: false, error: 'This account is disabled' }
    if (user.password !== password) return { ok: false, error: 'Incorrect password' }
    const session = {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      clientId: user.clientId || null,
      isClient: user.role === 'Client' && !!user.clientId,
    }
    setRemember(Boolean(rememberMe))
    setCurrentUser(session)
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, lastLogin: 'Just now' } : u)))
    return { ok: true, user: session }
  }

  const logout = () => {
    setRemember(false)
    setCurrentUser(null)
  }

  const addUser = (data) => setUsers((prev) => [...prev, { ...data, id: Date.now(), lastLogin: 'Never' }])
  const updateUser = (id, patch) => setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)))
  const removeUser = (id) => setUsers((prev) => prev.filter((u) => u.id !== id))

  const value = { users, currentUser, login, logout, addUser, updateUser, removeUser }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
