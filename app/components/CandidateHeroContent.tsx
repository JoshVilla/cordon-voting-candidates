'use client'

import { motion } from 'motion/react'
import VoteButton from './VoteButton'

interface Props {
  candidateNumber: number
  candidateName: string
  candidateId: string
  initialVoteCount: number
  initialVotingOpen: boolean
}

export default function CandidateHeroContent({
  candidateNumber,
  candidateName,
  candidateId,
  initialVoteCount,
  initialVotingOpen,
}: Props) {
  return (
    <div className="max-w-7xl mx-auto">
      {/* Badge pops in */}
      <motion.span
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: 'backOut' }}
        className="inline-block bg-gold text-pageant-bg px-3 py-1 text-xs font-bold font-heading tracking-widest mb-3"
      >
        #{candidateNumber.toString().padStart(2, '0')}
      </motion.span>

      {/* Name slides up */}
      <motion.h1
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
        className="font-heading text-pageant-text font-bold leading-tight mb-4 text-[22px] md:text-[36px]"
      >
        {candidateName}
      </motion.h1>

      {/* Vote button fades up last */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25, ease: 'easeOut' }}
        className="w-full sm:w-auto"
      >
        <VoteButton
          candidateId={candidateId}
          initialVoteCount={initialVoteCount}
          initialVotingOpen={initialVotingOpen}
          fullWidth
        />
      </motion.div>
    </div>
  )
}
