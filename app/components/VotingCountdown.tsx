'use client'

import { useEffect, useRef, useState } from 'react'
import type { VotingControl } from '@/lib/voting-control'

interface TimeUnits {
  days: string
  hours: string
  minutes: string
  seconds: string
}

function splitSeconds(totalSeconds: number): TimeUnits {
  const s = Math.max(0, Math.floor(totalSeconds))
  const days = Math.floor(s / 86400)
  const hours = Math.floor((s % 86400) / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const seconds = s % 60
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

const EMPTY: TimeUnits = { days: '--', hours: '--', minutes: '--', seconds: '--' }

function resolveTarget(control: VotingControl): Date | null {
  const ts = control.open ? control.scheduled_close_at : control.scheduled_open_at
  return ts ? new Date(ts) : null
}

function Unit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-heading text-gold font-bold text-3xl tabular-nums tracking-wider leading-none">
        {value}
      </span>
      <span className="text-pageant-muted text-[8px] tracking-[2px] uppercase font-semibold">
        {label}
      </span>
    </div>
  )
}

function Colon() {
  return (
    <span className="font-heading text-gold/40 font-bold text-2xl leading-none mb-3 select-none">
      :
    </span>
  )
}

export default function VotingCountdown({ initial }: { initial: VotingControl }) {
  const [target, setTarget] = useState<Date | null>(() => resolveTarget(initial))
  const [label, setLabel] = useState(initial.open ? 'Closes in' : 'Opens in')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const firedRef = useRef(false)

  function applyControl(data: VotingControl) {
    firedRef.current = false
    setTarget(resolveTarget(data))
    setLabel(data.open ? 'Closes in' : 'Opens in')
  }

  async function refresh() {
    try {
      const res = await fetch('/api/voting-status')
      if (res.ok) applyControl(await res.json())
    } catch {
      // keep last known state on network error
    }
  }

  // Tick every second; fire refresh + global event the moment countdown expires
  useEffect(() => {
    if (!target) {
      setSecondsLeft(0)
      return
    }

    firedRef.current = false
    const compute = () => Math.max(0, (target.getTime() - Date.now()) / 1000)
    setSecondsLeft(compute())

    const tick = setInterval(async () => {
      const remaining = compute()
      setSecondsLeft(remaining)

      if (remaining === 0 && !firedRef.current) {
        firedRef.current = true
        await refresh()
        window.dispatchEvent(new CustomEvent('votingStatusChanged'))
      }
    }, 1000)

    return () => clearInterval(tick)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  // Also re-fetch every 30 s to stay in sync with manual schedule changes
  useEffect(() => {
    const timer = setInterval(refresh, 30_000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const units = target ? splitSeconds(secondsLeft) : EMPTY

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-pageant-muted text-[9px] tracking-[2px] uppercase font-semibold">
        {label}
      </p>
      <div className="flex items-end gap-2">
        <Unit value={units.days} label="Days" />
        <Colon />
        <Unit value={units.hours} label="Hours" />
        <Colon />
        <Unit value={units.minutes} label="Mins" />
        <Colon />
        <Unit value={units.seconds} label="Secs" />
      </div>
    </div>
  )
}
