import Image from 'next/image'
import Link from 'next/link'

interface CandidateCardProps {
  candidate: {
    id: string
    candidate_number: number
    name: string
    description: string
    photo_url: string | null
    vote_count: number
  }
}

function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function CandidateCard({ candidate }: CandidateCardProps) {
  const photoUrl = candidate.photo_url
    ? candidate.photo_url.startsWith('http')
      ? candidate.photo_url
      : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pageant-photos/${candidate.photo_url}`
    : null

  return (
    <div className="bg-pageant-surface border border-gold/20 overflow-hidden flex flex-col">
      {/* Photo */}
      <div className="relative aspect-[3/4] overflow-hidden bg-pageant-bg">
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={candidate.name}
            fill
            className="object-cover object-top"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="font-heading text-5xl text-gold/30 font-bold select-none">
              {initials(candidate.name)}
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 bg-gold text-pageant-bg px-2 py-1 text-xs font-bold font-heading tracking-wider">
          #{candidate.candidate_number.toString().padStart(2, '0')}
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <h3 className="font-heading text-pageant-text text-lg font-semibold leading-tight">
          {candidate.name}
        </h3>
        <p className="text-pageant-muted text-sm leading-relaxed line-clamp-2">
          {candidate.description}
        </p>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-gold font-bold font-heading">
            {candidate.vote_count.toLocaleString()}
          </span>
          <span className="text-pageant-muted text-xs">votes</span>
        </div>

        <div className="flex flex-col gap-2 mt-auto pt-1">
          <Link
            href={`/candidate/${candidate.id}`}
            className="w-full bg-gold text-pageant-bg text-center py-3 text-xs font-bold tracking-widest uppercase min-h-[44px] flex items-center justify-center hover:bg-gold-hover transition-colors"
          >
            Vote Now
          </Link>
          <Link
            href={`/candidate/${candidate.id}`}
            className="w-full border border-gold/40 text-gold text-center py-3 text-xs font-semibold tracking-widest uppercase min-h-[44px] flex items-center justify-center hover:border-gold hover:text-pageant-text transition-colors"
          >
            View Bio
          </Link>
        </div>
      </div>
    </div>
  )
}
