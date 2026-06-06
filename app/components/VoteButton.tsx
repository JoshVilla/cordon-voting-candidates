'use client'

import { useState, useEffect, useCallback } from 'react'
import FingerprintJS from '@fingerprintjs/fingerprintjs'

interface VoteButtonProps {
  candidateId: string
  initialVoteCount: number
  initialVotingOpen?: boolean
  fullWidth?: boolean
}

export default function VoteButton({ candidateId, initialVoteCount, initialVotingOpen = true, fullWidth }: VoteButtonProps) {
  const [voted, setVoted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [voteCount, setVoteCount] = useState(initialVoteCount)
  const [votingOpen, setVotingOpen] = useState(initialVotingOpen)

  useEffect(() => {
    if (localStorage.getItem(`mannalon_voted_${candidateId}`)) {
      setVoted(true)
    }
  }, [candidateId])

  const checkVotingStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/voting-status')
      if (res.ok) {
        const data = await res.json()
        setVotingOpen(data.open)
      }
    } catch {
      // keep last known state on network error
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(checkVotingStatus, 30_000)
    window.addEventListener('votingStatusChanged', checkVotingStatus)
    return () => {
      clearInterval(timer)
      window.removeEventListener('votingStatusChanged', checkVotingStatus)
    }
  }, [checkVotingStatus])

  async function handleVote() {
    if (voted || loading) return
    setLoading(true)
    setError(null)

    try {
      const fp = await FingerprintJS.load()
      const result = await fp.get()

      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId, fingerprint: result.visitorId }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message ?? 'Something went wrong.')
        // Only mark this candidate as voted if it was an IP block on THIS candidate.
        // A global fingerprint block means they voted for a *different* candidate —
        // don't change the button state or write to localStorage here.
        if (data.error === 'ip_blocked') {
          setVoted(true)
          localStorage.setItem(`mannalon_voted_${candidateId}`, '1')
        }
      } else {
        setVoted(true)
        setSuccess(true)
        setVoteCount((c) => c + 1)
        localStorage.setItem(`mannalon_voted_${candidateId}`, '1')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const widthClass = fullWidth ? 'w-full' : ''

  return (
    <div className={`flex flex-col gap-2 ${widthClass}`}>
      {/* Vote count — animates up on success */}
      <div className="flex items-baseline gap-2">
        <span
          key={voteCount}
          className="font-heading text-gold font-bold text-2xl tabular-nums transition-all duration-300"
          style={{ animation: success ? 'countUp 0.3s ease-out' : undefined }}
        >
          {voteCount.toLocaleString()}
        </span>
        <span className="text-pageant-muted text-sm">votes</span>
      </div>

      {!votingOpen ? (
        <div
          className={`bg-red-900/20 border border-red-900/30 px-5 py-3 text-red-400 text-sm font-semibold tracking-wide min-h-[44px] flex items-center gap-2 ${widthClass}`}
        >
          Voting is closed
        </div>
      ) : success ? (
        <div
          className={`bg-gold/10 border border-gold px-5 py-3 text-gold text-sm font-semibold tracking-wide min-h-[44px] flex items-center gap-2 ${widthClass}`}
        >
          <span>&#10003;</span>
          <span>Your vote has been cast</span>
        </div>
      ) : (
        <button
          onClick={handleVote}
          disabled={voted || loading}
          className={[
            'min-h-[44px] px-8 py-3 text-xs font-bold tracking-widest uppercase transition-all duration-200',
            widthClass,
            voted
              ? 'bg-pageant-surface border border-gold/30 text-gold/50 cursor-not-allowed'
              : loading
              ? 'bg-gold text-pageant-bg opacity-70 cursor-wait'
              : 'bg-gold text-pageant-bg hover:bg-gold-hover cursor-pointer',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {loading ? 'Submitting...' : voted ? '✓ Voted' : 'Vote Now'}
        </button>
      )}

      {error && <p className="text-red-400 text-xs">{error}</p>}


      <style>{`
        @keyframes countUp {
          0%   { transform: translateY(6px); opacity: 0.4; }
          100% { transform: translateY(0);   opacity: 1;   }
        }
      `}</style>
    </div>
  )
}
