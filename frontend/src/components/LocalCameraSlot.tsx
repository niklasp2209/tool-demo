import { useEffect, useRef, useState } from 'react'

export function LocalCameraSlot() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [stream])

  useEffect(() => {
    const el = videoRef.current
    if (el && stream) {
      el.srcObject = stream
    }
  }, [stream])

  async function toggle() {
    if (on && stream) {
      stream.getTracks().forEach((t) => t.stop())
      setStream(null)
      setOn(false)
      return
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      setStream(s)
      setOn(true)
    } catch {
      setOn(false)
    }
  }

  return (
    <div className="local-camera-stack">
      <div className="candidate-cam-inner">
        {on ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="webcam-video"
          />
        ) : (
          <img
            src="/avatar-placeholder.svg"
            alt=""
            className="webcam-placeholder"
          />
        )}
      </div>
      <button type="button" className="ghost small cam-toggle" onClick={toggle}>
        {on ? 'Aus' : 'Kamera'}
      </button>
    </div>
  )
}
