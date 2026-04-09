import { useCallback, useEffect, useRef, useState } from 'react'
import type { ShowStatePayload } from './showTypes'

export function useShowWatchWebSocket(showId: string | undefined) {
  const [connected, setConnected] = useState(false)
  const [state, setState] = useState<ShowStatePayload | null>(null)
  const [wsError, setWsError] = useState<string | null>(null)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    if (!showId) {
      return
    }
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const url = `${protocol}//${window.location.host}/ws/show-watch?showId=${encodeURIComponent(showId)}`
    const ws = new WebSocket(url)
    wsRef.current = ws
    ws.onopen = () => {
      setConnected(true)
      setWsError(null)
    }
    ws.onclose = () => {
      setConnected(false)
      if (wsRef.current === ws) {
        wsRef.current = null
      }
    }
    ws.onerror = () => {
      setWsError('WebSocket-Verbindung fehlgeschlagen')
      setConnected(false)
    }
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data) as { type?: string; payload?: ShowStatePayload }
        if (data.type === 'SHOW_STATE' && data.payload) {
          setState(data.payload)
        }
      } catch {
        setWsError('Ungültige Nachricht vom Server')
      }
    }
    return () => {
      ws.close()
      if (wsRef.current === ws) {
        wsRef.current = null
      }
    }
  }, [showId])

  const sendCommand = useCallback(() => {}, [])

  return { connected, state, wsError, sendCommand }
}
