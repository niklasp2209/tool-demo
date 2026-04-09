import { useEffect, useRef } from 'react'

const STORAGE_KEY = 'suspenseMusicVolume'

export function readStoredVolume(): number {
  try {
    const v = Number(localStorage.getItem(STORAGE_KEY))
    if (Number.isFinite(v) && v >= 0 && v <= 1) {
      return v
    }
  } catch {
    return 0.22
  }
  return 0.22
}

export function writeStoredVolume(v: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(Math.min(1, Math.max(0, v))))
  } catch {
    return
  }
}

function startSuspenseLoop(ctx: AudioContext, master: GainNode) {
  const freqs = [196, 247, 293, 349]
  let step = 0
  const interval = window.setInterval(() => {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = freqs[step % freqs.length]
    g.gain.value = 0.0001
    o.connect(g)
    g.connect(master)
    const now = ctx.currentTime
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.05)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)
    o.start(now)
    o.stop(now + 0.4)
    step += 1
  }, 420)
  return () => window.clearInterval(interval)
}

export function useSuspenseMusic(active: boolean, volume: number) {
  const ctxRef = useRef<AudioContext | null>(null)
  const stopRef = useRef<(() => void) | null>(null)
  const masterRef = useRef<GainNode | null>(null)

  useEffect(() => {
    if (masterRef.current) {
      masterRef.current.gain.value = Math.min(1, Math.max(0, volume))
    }
  }, [volume])

  useEffect(() => {
    if (!active) {
      if (stopRef.current) {
        stopRef.current()
        stopRef.current = null
      }
      return
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) {
      return
    }
    let ctx = ctxRef.current
    if (!ctx || ctx.state === 'closed') {
      ctx = new AudioCtx()
      ctxRef.current = ctx
    }
    const master = ctx.createGain()
    master.gain.value = Math.min(1, Math.max(0, volume))
    master.connect(ctx.destination)
    masterRef.current = master
    const resume = () => {
      if (ctx.state === 'suspended') {
        void ctx.resume()
      }
    }
    resume()
    stopRef.current = startSuspenseLoop(ctx, master)
    window.addEventListener('pointerdown', resume, { once: true })
    return () => {
      window.removeEventListener('pointerdown', resume)
      if (stopRef.current) {
        stopRef.current()
        stopRef.current = null
      }
      master.disconnect()
      masterRef.current = null
    }
  }, [active])
}
