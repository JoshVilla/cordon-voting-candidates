'use client'

import { useEffect, useState } from 'react'

interface Star {
  id: number
  x: number
  y: number
  size: number
  delay: number
  duration: number
  glow: number
  variant: 0 | 1 | 2
  sparkle: boolean
}

const COLORS = ['#c9a84c', '#e8d5a3', '#ffffff'] as const

export default function StarField() {
  const [stars, setStars] = useState<Star[]>([])

  useEffect(() => {
    setStars(
      Array.from({ length: 130 }, (_, i) => {
        const size =
          Math.random() < 0.65
            ? Math.random() * 1.5 + 0.5   // tiny: 0.5–2px
            : Math.random() * 2 + 2        // medium: 2–4px
        return {
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size,
          delay: Math.random() * 8,
          duration: Math.random() * 4 + 2,
          glow: size * (Math.random() + 1),
          variant: (Math.floor(Math.random() * 3)) as 0 | 1 | 2,
          sparkle: size >= 2.5 && Math.random() > 0.4,
        }
      })
    )
  }, [])

  if (stars.length === 0) return null

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: -1 }}
      aria-hidden="true"
    >
      {stars.map((star) => {
        const color = COLORS[star.variant]
        return (
          <div
            key={star.id}
            style={{
              position: 'absolute',
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: color,
              boxShadow: `0 0 ${star.glow}px ${color}, 0 0 ${star.glow * 2}px ${color}40`,
              borderRadius: star.sparkle ? '0' : '50%',
              clipPath: star.sparkle
                ? 'polygon(50% 0%,55% 43%,100% 50%,55% 57%,50% 100%,45% 57%,0% 50%,45% 43%)'
                : undefined,
              animationName: `sf-tw-${star.variant}`,
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
              animationTimingFunction: 'ease-in-out',
              animationIterationCount: 'infinite',
              animationDirection: 'alternate',
            }}
          />
        )
      })}

      <style>{`
        @keyframes sf-tw-0 {
          from { opacity: 0.04; transform: scale(0.5); }
          to   { opacity: 0.9;  transform: scale(1.5); }
        }
        @keyframes sf-tw-1 {
          from { opacity: 0.08; transform: scale(0.7); }
          to   { opacity: 0.75; transform: scale(1.3); }
        }
        @keyframes sf-tw-2 {
          from { opacity: 0.15; transform: scale(0.85); }
          to   { opacity: 0.65; transform: scale(1.15); }
        }
      `}</style>
    </div>
  )
}
