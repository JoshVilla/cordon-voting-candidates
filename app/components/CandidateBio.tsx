'use client'

import { motion } from 'motion/react'
import Link from 'next/link'
import SectionLabel from './SectionLabel'

interface Fact {
  label: string
  value: string | number | null
}

interface Props {
  description: string
  advocacy: string | null
  facts: Fact[]
}

const VIEW = { once: true, margin: '-60px' } as const

export default function CandidateBio({ description, advocacy, facts }: Props) {
  const activeFacts = facts.filter((f) => f.value != null && f.value !== '')

  return (
    <div className="flex flex-col lg:flex-row gap-10">

      {/* Left column — About + Advocacy */}
      <div className="flex-1 min-w-0">

        {/* About */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          viewport={VIEW}
          className="mb-10"
        >
          <SectionLabel>About</SectionLabel>
          <p className="text-pageant-text leading-relaxed">
            {description || 'No biography available.'}
          </p>
        </motion.div>

        {/* Advocacy */}
        {advocacy && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
            viewport={VIEW}
          >
            <SectionLabel>Advocacy</SectionLabel>
            <p className="text-pageant-text leading-relaxed">{advocacy}</p>
          </motion.div>
        )}
      </div>

      {/* Right sidebar — Quick Facts */}
      <motion.aside
        initial={{ opacity: 0, x: 32 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
        viewport={VIEW}
        className="w-full lg:w-72 shrink-0"
      >
        <div className="bg-pageant-surface border border-gold/20 p-6">
          <SectionLabel>Quick Facts</SectionLabel>
          <dl className="flex flex-col gap-5">
            {activeFacts.map(({ label, value }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 + i * 0.07, ease: 'easeOut' }}
                viewport={VIEW}
              >
                <dt className="text-[9px] tracking-[2px] uppercase font-semibold text-pageant-muted mb-1">
                  {label}
                </dt>
                <dd className="text-pageant-text text-sm">{value}</dd>
              </motion.div>
            ))}
          </dl>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 + activeFacts.length * 0.07, ease: 'easeOut' }}
          viewport={VIEW}
          className="mt-6"
        >
          <Link
            href="/"
            className="block w-full border border-gold/30 text-gold text-center py-3 text-xs font-semibold tracking-widest uppercase min-h-[44px] flex items-center justify-center hover:border-gold hover:text-pageant-text transition-colors"
          >
            ← All Candidates
          </Link>
        </motion.div>
      </motion.aside>
    </div>
  )
}
