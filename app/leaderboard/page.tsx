import { createClient } from '@supabase/supabase-js'
import Image from 'next/image'
import Nav from '@/app/components/Nav'
import AutoRefresh from '@/app/components/AutoRefresh'
import Footer from '@/app/components/Footer'

export const dynamic = 'force-dynamic'

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

const rankColors: Record<number, string> = {
  1: 'text-gold',
  2: 'text-gray-300',
  3: 'text-amber-600',
}

export default async function LeaderboardPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const [{ data: candidates }, { data: votes }] = await Promise.all([
    supabase.from('pageant_candidates').select('*'),
    supabase.from('votes').select('candidate_id'),
  ])

  const voteMap = (votes ?? []).reduce<Record<string, number>>((acc, v) => {
    acc[v.candidate_id] = (acc[v.candidate_id] ?? 0) + 1
    return acc
  }, {})

  const ranked = (candidates ?? [])
    .map((c) => ({ ...c, vote_count: voteMap[c.id] ?? 0 }))
    .sort((a, b) => b.vote_count - a.vote_count)

  return (
    <div className="min-h-screen">
      <AutoRefresh />
      <Nav />

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-gold text-[9px] tracking-[4px] uppercase font-semibold mb-3">
            Mannalon Festival 2026
          </p>
          <h1 className="font-heading text-pageant-text text-4xl md:text-5xl font-bold">
            Leaderboard
          </h1>
          <p className="text-pageant-muted text-xs mt-3 tracking-wide">
            Updates automatically every 30 seconds
          </p>
        </div>

        {/* Ranked list */}
        {ranked.length === 0 ? (
          <p className="text-pageant-muted text-center py-20">
            No votes have been cast yet.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {ranked.map((candidate, index) => {
              const rank = index + 1
              const isTop3 = rank <= 3
              const photoUrl = candidate.photo_url
                ? candidate.photo_url.startsWith('http')
                  ? candidate.photo_url
                  : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pageant-photos/${candidate.photo_url}`
                : null

              return (
                <div
                  key={candidate.id}
                  className={`flex items-center gap-4 p-4 border ${
                    isTop3
                      ? 'border-gold/40 bg-gold/5'
                      : 'border-gold/10 bg-pageant-surface'
                  }`}
                >
                  {/* Rank */}
                  <div
                    className={`w-8 shrink-0 text-center font-heading font-bold text-xl ${
                      rankColors[rank] ?? 'text-pageant-muted'
                    }`}
                  >
                    {rank}
                  </div>

                  {/* Photo */}
                  <div className="relative w-12 h-12 shrink-0 overflow-hidden bg-pageant-bg">
                    {photoUrl ? (
                      <Image
                        src={photoUrl}
                        alt={candidate.name}
                        fill
                        className="object-cover object-top"
                        sizes="48px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="font-heading text-base text-gold/40 font-bold select-none">
                          {getInitials(candidate.name)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Name + barangay */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-gold text-[9px] font-bold tracking-widest">
                        #{candidate.candidate_number.toString().padStart(2, '0')}
                      </span>
                      <h3 className="font-heading text-pageant-text font-semibold text-sm leading-tight truncate">
                        {candidate.name}
                      </h3>
                    </div>
                    {candidate.barangay && (
                      <p className="text-pageant-muted text-xs mt-0.5 truncate">
                        {candidate.barangay}
                      </p>
                    )}
                  </div>

                  {/* Vote count */}
                  <div className="text-right shrink-0">
                    <p className="font-heading text-gold font-bold text-xl leading-none">
                      {candidate.vote_count.toLocaleString()}
                    </p>
                    <p className="text-pageant-muted text-[9px] tracking-widest uppercase mt-1">
                      votes
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
