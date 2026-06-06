import { createClient } from '@supabase/supabase-js'
import { getVotingStatus } from '@/lib/voting-control'

export async function POST(request: Request) {
  const isOpen = await getVotingStatus()
  if (!isOpen) {
    return Response.json(
      { error: 'voting_closed', message: 'Voting is currently closed.' },
      { status: 403 }
    )
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  let body: { candidateId?: string; fingerprint?: string }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'invalid_body', message: 'Invalid request body.' }, { status: 400 })
  }

  const { candidateId, fingerprint } = body

  if (!candidateId || !fingerprint) {
    return Response.json(
      { error: 'missing_fields', message: 'Missing required fields.' },
      { status: 400 }
    )
  }

  // Get IP from request headers directly
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown'

  // Global fingerprint check — one vote per device ever
  const { data: fpVote } = await supabase
    .from('votes')
    .select('id')
    .eq('fingerprint', fingerprint)
    .maybeSingle()

  if (fpVote) {
    return Response.json(
      { error: 'already_voted', message: 'You have already voted.' },
      { status: 409 }
    )
  }

  // IP soft-block per candidate
  const { data: ipVote } = await supabase
    .from('votes')
    .select('id')
    .eq('ip_address', ip)
    .eq('candidate_id', candidateId)
    .maybeSingle()

  if (ipVote) {
    return Response.json(
      { error: 'ip_blocked', message: 'This device has already voted for this candidate.' },
      { status: 409 }
    )
  }

  const { error } = await supabase
    .from('votes')
    .insert({ candidate_id: candidateId, fingerprint, ip_address: ip })

  if (error) {
    console.error('Vote insert error:', error)
    return Response.json(
      { error: 'server_error', message: 'Failed to record vote. Please try again.' },
      { status: 500 }
    )
  }

  return Response.json({ success: true })
}
