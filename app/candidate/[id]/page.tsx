import { createClient } from '@supabase/supabase-js'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Nav from '@/app/components/Nav'
import Footer from '@/app/components/Footer'
import SectionLabel from '@/app/components/SectionLabel'
import CandidateGrid from '@/app/components/CandidateGrid'
import CandidateHeroContent from '@/app/components/CandidateHeroContent'
import CandidateBio from '@/app/components/CandidateBio'
import { getVotingStatus } from '@/lib/voting-control'

export const dynamic = 'force-dynamic'

export default async function CandidatePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [{ data: candidate, error }, { data: votes }, { data: allCandidates }, votingOpen] =
    await Promise.all([
      supabase.from('pageant_candidates').select('*').eq('id', id).single(),
      supabase.from('votes').select('candidate_id'),
      supabase.from('pageant_candidates').select('*').neq('id', id),
      getVotingStatus(),
    ])

  if (error || !candidate) notFound()

  const voteMap = (votes ?? []).reduce<Record<string, number>>((acc, v) => {
    acc[v.candidate_id] = (acc[v.candidate_id] ?? 0) + 1
    return acc
  }, {})

  const voteCount = voteMap[candidate.id] ?? 0

  const moreCandidates = [...(allCandidates ?? [])]
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .map((c) => ({ ...c, vote_count: voteMap[c.id] ?? 0 }))

  const photoUrl = candidate.photo_url
    ? candidate.photo_url.startsWith('http')
      ? candidate.photo_url
      : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pageant-photos/${candidate.photo_url}`
    : null

  const facts = [
    { label: 'Barangay',   value: candidate.barangay   as string | null },
    { label: 'Age',        value: candidate.age         as number | null },
    { label: 'Occupation', value: candidate.occupation  as string | null },
    { label: 'Advocacy',   value: candidate.advocacy    as string | null },
  ]

  return (
    <div className="min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative w-full h-72 sm:h-80 md:aspect-[16/7] md:h-auto overflow-hidden">
        <div className="absolute inset-0 bg-pageant-bg">
          {photoUrl && (
            <Image
              src={photoUrl}
              alt={candidate.name}
              fill
              className="object-cover object-top"
              priority
              sizes="100vw"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-pageant-bg via-pageant-bg/50 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 px-4 pb-6 md:pb-10">
          <CandidateHeroContent
            candidateNumber={candidate.candidate_number}
            candidateName={candidate.name}
            candidateId={candidate.id}
            initialVoteCount={voteCount}
            initialVotingOpen={votingOpen}
          />
        </div>
      </section>

      {/* Bio content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <CandidateBio
          description={candidate.description}
          advocacy={candidate.advocacy ?? null}
          facts={facts}
        />

        {moreCandidates.length > 0 && (
          <div className="mt-16">
            <SectionLabel>More Candidates</SectionLabel>
            <CandidateGrid candidates={moreCandidates} />
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
