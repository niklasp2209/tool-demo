import { useEffect, useRef } from 'react'
import { playBuzzerOpen } from '../buzzerSounds'

export function useBuzzerOpenSound(buzzerOpen: boolean | undefined) {
  const prev = useRef<boolean | undefined>(undefined)

  useEffect(() => {
    if (prev.current === false && buzzerOpen === true) {
      playBuzzerOpen()
    }
    prev.current = buzzerOpen
  }, [buzzerOpen])
}
