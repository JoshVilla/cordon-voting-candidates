'use client'

import { useEffect, useRef, useState } from 'react'

const POLL_SECONDS = 30

export function useCountdownPoll(onCheck: () => Promise<void>) {
  const [countdown, setCountdown] = useState(POLL_SECONDS)
  const onCheckRef = useRef(onCheck)
  onCheckRef.current = onCheck

  useEffect(() => {
    const tick = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onCheckRef.current()
          return POLL_SECONDS
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(tick)
  }, [])

  return countdown
}
