function playTone(freq: number, durationMs: number, gain = 0.07) {
  try {
    const ctx = new AudioContext()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = freq
    g.gain.value = gain
    o.connect(g)
    g.connect(ctx.destination)
    o.start()
    window.setTimeout(() => {
      o.stop()
      void ctx.close()
    }, durationMs)
  } catch {
    return
  }
}

export function playBuzzClick() {
  playTone(880, 90, 0.09)
}

export function playBuzzerOpen() {
  playTone(520, 160, 0.06)
}
