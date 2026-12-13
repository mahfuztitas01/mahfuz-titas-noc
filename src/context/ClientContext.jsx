import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { buildClientData } from '../data/clients'
import { useAuth } from './AuthContext'

const CLIENT_KEY = 'mtnoc_client'
const CONTACTS_KEY = 'mtnoc_client_contacts'
const DEVICES_KEY = 'mtnoc_devices'
const TOPOLOGY_KEY = 'mtnoc_topology'
const ADDED_KEY = 'mtnoc_added_clients'
const REMOVED_KEY = 'mtnoc_removed_clients'

const ClientContext = createContext(null)

function loadJSON(key, fallback) {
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

function loadRaw(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    if (v == null) return fallback
    try {
      return JSON.parse(v)
    } catch {
      return v
    }
  } catch {
    return fallback
  }
}

function slugify(s) {
  const out = String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
  return out || `isp-${Date.now().toString(36)}`
}

export function ClientProvider({ children }) {
  const { currentUser } = useAuth()
  // Client users are locked to their own client.
  const lockedClientId = currentUser?.isClient ? currentUser.clientId : null

  const [selectedId, setSelectedId] = useState(() => loadRaw(CLIENT_KEY, null))
  const [overrides, setOverrides] = useState(() => loadJSON(CONTACTS_KEY, {}))
  // Per-client device lists (persisted so add/edit/delete survive navigation & reload).
  const [deviceStore, setDeviceStore] = useState(() => loadJSON(DEVICES_KEY, {}))
  // Per-client network map (custom topology) — each client can be arranged freely.
  const [topologyStore, setTopologyStore] = useState(() => loadJSON(TOPOLOGY_KEY, {}))
  // User-created clients + clients the user deleted (persisted).
  const [added, setAdded] = useState(() => loadJSON(ADDED_KEY, []))
  const [removed, setRemoved] = useState(() => loadJSON(REMOVED_KEY, []))

  useEffect(() => {
    try {
      localStorage.setItem(CLIENT_KEY, JSON.stringify(selectedId))
    } catch {
      /* ignore */
    }
  }, [selectedId])

  useEffect(() => {
    try {
      localStorage.setItem(CONTACTS_KEY, JSON.stringify(overrides))
    } catch {
      /* ignore */
    }
  }, [overrides])

  useEffect(() => {
    try {
      localStorage.setItem(DEVICES_KEY, JSON.stringify(deviceStore))
    } catch {
      /* ignore */
    }
  }, [deviceStore])

  useEffect(() => {
    try {
      localStorage.setItem(TOPOLOGY_KEY, JSON.stringify(topologyStore))
    } catch {
      /* ignore */
    }
  }, [topologyStore])

  useEffect(() => {
    try {
      localStorage.setItem(ADDED_KEY, JSON.stringify(added))
    } catch {
      /* ignore */
    }
  }, [added])

  useEffect(() => {
    try {
      localStorage.setItem(REMOVED_KEY, JSON.stringify(removed))
    } catch {
      /* ignore */
    }
  }, [removed])

  // Client list = ONLY clients the user added (minus removed). There are no
  // built-in/demo clients; stale ids from older versions are ignored.
  const allClients = useMemo(
    () => added.filter((c) => c && c.id && c.name && !removed.includes(c.id)),
    [added, removed]
  )

  const effectiveId = lockedClientId || selectedId
  const applyOverride = (c) => ({ ...c, ...(overrides[c.id] || {}) })

  const clients = useMemo(() => allClients.map(applyOverride), [allClients, overrides])
  // Null when no client has been added yet (or the stored id is unknown,
  // e.g. a demo client id left in localStorage by an older version).
  const client = useMemo(() => {
    const found = allClients.find((c) => c.id === effectiveId) || allClients[0]
    return found ? applyOverride(found) : null
  }, [allClients, effectiveId, overrides])

  const data = useMemo(() => {
    if (!client) return buildClientData(null)
    const saved = Array.isArray(deviceStore[client.id]) ? deviceStore[client.id] : []
    const base = buildClientData(client, saved)
    base.kpis = { ...base.kpis, onlineDevices: saved.filter((d) => d.status === 'online').length }
    if (topologyStore[client.id] && typeof topologyStore[client.id] === 'object') base.topology = topologyStore[client.id]
    return base
  }, [client, deviceStore, topologyStore])

  const setClientId = (id) => {
    if (!lockedClientId) setSelectedId(id)
  }
  const updateContact = (id, patch) =>
    setOverrides((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }))

  const addClient = (data) => {
    const usedIds = new Set(added.map((c) => c.id))
    let id = slugify(data.name)
    let n = 2
    while (usedIds.has(id)) id = `${slugify(data.name)}-${n++}`

    const letters = String(data.name || '').replace(/[^A-Za-z]/g, '').toUpperCase()
    const newClient = {
      id,
      name: data.name.trim(),
      short: (data.short || letters.slice(0, 3) || 'ISP').toUpperCase(),
      region: (data.region || '').trim() || '—',
      plan: data.plan || 'Business',
      status: 'offline',
      contact: (data.contact || '').trim(),
      whatsapp: '',
      added: true,
    }
    setAdded((prev) => [...prev, newClient])
    return newClient
  }

  const removeClient = (id) => {
    setRemoved((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setAdded((prev) => prev.filter((c) => c.id !== id))
    setDeviceStore((prev) => { const n = { ...prev }; delete n[id]; return n })
    setTopologyStore((prev) => { const n = { ...prev }; delete n[id]; return n })
    setSelectedId((cur) => (cur === id ? added.find((c) => c.id !== id && !removed.includes(c.id))?.id || null : cur))
  }

  const saveDevices = (id, devices) => setDeviceStore((prev) => ({ ...prev, [id]: devices }))
  const saveTopology = (id, topology) => setTopologyStore((prev) => ({ ...prev, [id]: topology }))
  const restoreDevices = (id) => setDeviceStore((prev) => {
    const next = { ...prev }
    delete next[id]
    return next
  })

  const value = {
    client,
    clients,
    clientId: client ? client.id : null,
    hasClients: allClients.length > 0,
    setClientId,
    data,
    deviceStore,
    updateContact,
    saveDevices,
    saveTopology,
    restoreDevices,
    locked: !!lockedClientId,
    addClient,
    removeClient,
  }
  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
}

export function useClient() {
  const ctx = useContext(ClientContext)
  if (!ctx) throw new Error('useClient must be used within ClientProvider')
  return ctx
}
