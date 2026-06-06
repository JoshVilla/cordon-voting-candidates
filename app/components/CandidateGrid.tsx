'use client'

import { motion } from 'motion/react'
import CandidateCard from './CandidateCard'

interface Candidate {
  id: string
  candidate_number: number
  name: string
  description: string
  photo_url: string | null
  vote_count: number
}

export default function CandidateGrid({ candidates }: { candidates: Candidate[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {candidates.map((candidate, index) => (
        <motion.div
          key={candidate.id}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: index * 0.08,
            ease: 'easeOut',
          }}
        >
          <CandidateCard candidate={candidate} />
        </motion.div>
      ))}
    </div>
  )
}
