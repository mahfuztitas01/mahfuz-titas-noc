// ---------------------------------------------------------------------------
// Clients are ONLY the ones the user adds (persisted in localStorage by
// ClientContext). There are no built-in/demo clients and no seeded data:
// a client with nothing added shows empty lists and zero KPIs. Devices shown
// are exactly the user-added devices passed in; their stored status is used
// as-is and unknown metrics stay unknown (— / 0), never invented.
// Replace buildClientData() with real API calls keyed by client id later.
// ---------------------------------------------------------------------------

export const CLIENTS = []

export function buildClientData(client, userDevices = []) {
  const devices = Array.isArray(userDevices) ? userDevices : []
  return {
    kpis: {
      onlineDevices: devices.filter((d) => d.status === 'online').length,
      totalBandwidth: 0,
      activeAlerts: 0,
      pppoe: { active: 0, total: 0 },
    },
    linkUtilization: { used: 0, available: 100, current: 0, capacity: 0 },
    topDestinations: [],
    devices,
    pppStats: { total: 0, active: 0, offline: 0, suspicious: 0, flapping: 0, highUsage: 0 },
    pppUsers: [],
    links: [],
    destinations: [],
    alerts: [],
    topology: { nodes: [], edges: [] },
  }
}

export function getClient(id) {
  return CLIENTS.find((c) => c.id === id) || null
}
