import { createClient } from '@supabase/supabase-js'
import Nav from '@/app/components/Nav'
import CandidateGrid from '@/app/components/CandidateGrid'
import Footer from '@/app/components/Footer'
import VotingStatusBadge from '@/app/components/VotingStatusBadge'
import VotingCountdown from '@/app/components/VotingCountdown'
import { getVotingControl } from '@/lib/voting-control'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const [{ data: candidates }, { data: votes }, votingControl] = await Promise.all([
    supabase.from('pageant_candidates').select('*').order('candidate_number'),
    supabase.from('votes').select('candidate_id'),
    getVotingControl(),
  ])

  const voteMap = (votes ?? []).reduce<Record<string, number>>((acc, v) => {
    acc[v.candidate_id] = (acc[v.candidate_id] ?? 0) + 1
    return acc
  }, {})

  const totalVotes = Object.values(voteMap).reduce((a, b) => a + b, 0)

  const candidatesWithVotes = (candidates ?? []).map((c) => ({
    ...c,
    vote_count: voteMap[c.id] ?? 0,
  }))

  return (
    <div className="min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="bg-pageant-surface border-b border-gold/20 py-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gold text-[9px] tracking-[4px] uppercase font-semibold mb-4">
            Mannalon Festival 2026 &middot; Cordon, Isabela
          </p>
          <h1 className="font-heading text-pageant-text text-4xl md:text-6xl font-bold mb-3 leading-tight">
            Official Voting Portal
          </h1>
          <p className="font-heading text-gold text-xl md:text-3xl font-medium mb-10">
            Meet the Candidates
          </p>

          <div className="flex items-center justify-center gap-6 flex-wrap">
            <div className="text-center">
              <p className="font-heading text-4xl font-bold text-gold">
                {totalVotes.toLocaleString()}
              </p>
              <p className="text-pageant-muted text-[9px] tracking-[2px] uppercase font-semibold mt-1">
                Total Votes Cast
              </p>
            </div>

            <div className="w-px h-10 bg-gold/30 hidden sm:block" />

            <VotingStatusBadge initialOpen={votingControl.open} />

            <div className="w-px h-10 bg-gold/30 hidden sm:block" />

            <VotingCountdown initial={votingControl} />
          </div>
        </div>
      </section>

      {/* Candidates grid */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="border-l-2 border-gold pl-3 mb-8">
            <p className="text-gold text-[9px] tracking-[2px] uppercase font-semibold">
              All Candidates
            </p>
          </div>

          {candidatesWithVotes.length === 0 ? (
            <p className="text-pageant-muted text-center py-20">
              No candidates yet. Check back soon.
            </p>
          ) : (
            <CandidateGrid candidates={candidatesWithVotes} />
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
