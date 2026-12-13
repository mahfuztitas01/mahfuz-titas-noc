import { useEffect, useRef, useState } from 'react'

/**
 * Monitoring snapshot. Values come only from the seed passed in (real data
 * when a backend exists); nothing is simulated, so an empty setup stays at
 * zero. Swap the body for a WebSocket/SSE feed later — shape stays the same.
 */
export function useLive(intervalMs = 3000, seed = null, resetKey = 'default') {
  const init = () => ({
    bandwidth: seed?.bandwidth ?? 0,
    pppoeActive: seed?.pppoeActive ?? 0,
    latency: seed?.latency ?? 0,
    cpu: seed?.cpu ?? 0,
    lastUpdate: new Date(),
  })
  const [state, setState] = useState(init)

  // reset when the active client changes
  useEffect(() => {
    setState(init())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  return state
}

/** Device list exactly as stored — status/cpu/memory are never invented. */
export function useLiveDevices(seed = [], intervalMs = 4000) {
  const [list, setList] = useState(() => (Array.isArray(seed) ? seed : []))

  // reset when the active client's device set changes
  useEffect(() => {
    setList(Array.isArray(seed) ? seed : [])
  }, [seed])

  return list
}

/** A monotonically increasing counter, useful to trigger re-renders for charts. */
export function useTick(intervalMs = 3000) {
  const [tick, setTick] = useState(0)
  const ref = useRef(0)
  useEffect(() => {
    const id = setInterval(() => {
      ref.current += 1
      setTick(ref.current)
    }, intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return tick
}
