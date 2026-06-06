'use client'

import { useCallback, useEffect, useState } from 'react'

export default function VotingStatusBadge({ initialOpen }: { initialOpen: boolean }) {
  const [open, setOpen] = useState(initialOpen)

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/voting-status')
      if (res.ok) {
        const data = await res.json()
        setOpen(data.open)
      }
    } catch {
      // keep last known state on network error
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(checkStatus, 30_000)
    window.addEventListener('votingStatusChanged', checkStatus)
    return () => {
      clearInterval(timer)
      window.removeEventListener('votingStatusChanged', checkStatus)
    }
  }, [checkStatus])

  return (
    <div
      className={`px-4 py-2 text-[9px] font-bold tracking-[2px] uppercase ${
        open
          ? 'bg-gold/10 text-gold border border-gold/30'
          : 'bg-red-900/20 text-red-400 border border-red-900/30'
      }`}
    >
      {open ? 'Voting Open' : 'Voting Closed'}
    </div>
  )
}
