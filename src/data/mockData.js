// ---------------------------------------------------------------------------
// Empty data shapes for Mahfuz Titas NOC.
// There is NO demo/seed data: every list is empty and every number is zero
// until real data exists (user-added clients/devices, or a real backend —
// see src/services/api.js). Only configuration lists (roles, report types,
// service metric definitions) live here; they carry no measured values.
// ---------------------------------------------------------------------------

export const kpis = {
  onlineDevices: { value: 0, delta: '', label: 'Online Devices' },
  totalBandwidth: { value: 0, unit: 'Mbps', label: 'Total Bandwidth' },
  activeAlerts: { value: 0, label: 'Active Alerts' },
  pppoeUsers: { active: 0, total: 0, label: 'Active PPPoE Users' },
}

export const systemStatus = { label: 'No data yet', state: 'unknown' }

// Traffic series with no measured traffic yet — flat zero, never invented.
export function generateTraffic(range = '24H') {
  const points = { '1H': 60, '6H': 72, '24H': 96, '7D': 84, '30D': 90 }[range] || 96
  const now = Date.now()
  const stepMs = {
    '1H': 60 * 1000,
    '6H': 5 * 60 * 1000,
    '24H': 15 * 60 * 1000,
    '7D': 2 * 60 * 60 * 1000,
    '30D': 8 * 60 * 60 * 1000,
  }[range] || 15 * 60 * 1000
  const data = []
  for (let i = points - 1; i >= 0; i--) {
    const t = new Date(now - i * stepMs)
    data.push({
      time:
        range === '7D' || range === '30D'
          ? t.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
          : t.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      download: 0,
      upload: 0,
    })
  }
  return data
}

export const linkUtilization = { used: 0, available: 100, current: 0, capacity: 0 }

export const topDestinations = []

export const devices = []

export const pppStats = {
  total: 0,
  active: 0,
  offline: 0,
  suspicious: 0,
  flapping: 0,
  highUsage: 0,
}

export const pppUsers = []

export const links = []

export const destinations = []

export const alertsSeed = []

export const notificationsSeed = []

export const roles = ['Super Admin', 'NOC Engineer', 'Support Engineer', 'Client', 'Viewer']

export const users = []

export const reports = [
  'Daily Traffic Report',
  'Bandwidth Utilization',
  'Device Availability',
  'PPPoE User Report',
  'Link Performance Report',
  'Network Incident Report',
  'Monthly NOC Summary',
]

// Metric definitions only — base/spread are zero so graphs stay flat at 0
// until a real backend supplies measured values.
export const serviceMetrics = [
  { key: 'bandwidth', label: 'Bandwidth', unit: 'Mbps', color: '#2563eb', base: 0, spread: 0 },
  { key: 'latency', label: 'Latency', unit: 'ms', color: '#0ea5e9', base: 0, spread: 0 },
  { key: 'loss', label: 'Packet Loss', unit: '%', color: '#f59e0b', base: 0, spread: 0 },
  { key: 'cpu', label: 'CPU Usage', unit: '%', color: '#8b5cf6', base: 0, spread: 0 },
  { key: 'memory', label: 'Memory Usage', unit: '%', color: '#ec4899', base: 0, spread: 0 },
  { key: 'traffic', label: 'Interface Traffic', unit: 'Mbps', color: '#10b981', base: 0, spread: 0 },
  { key: 'pppoe', label: 'PPPoE Sessions', unit: '', color: '#6366f1', base: 0, spread: 0 },
  { key: 'availability', label: 'Device Availability', unit: '%', color: '#22c55e', base: 0, spread: 0 },
]

export const topology = { nodes: [], edges: [] }
