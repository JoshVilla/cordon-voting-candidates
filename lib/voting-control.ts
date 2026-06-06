import { getSupabase } from './supabase'

export interface VotingControl {
  open: boolean
  scheduled_open_at: string | null
  scheduled_close_at: string | null
}

export async function getVotingControl(): Promise<VotingControl> {
  const supabase = getSupabase()

  const { data } = await supabase
    .from('pageant_voting_control')
    .select('is_open, scheduled_open_at, scheduled_close_at')
    .limit(1)
    .maybeSingle()

  if (!data || !data.is_open) {
    return { open: false, scheduled_open_at: data?.scheduled_open_at ?? null, scheduled_close_at: data?.scheduled_close_at ?? null }
  }

  const now = new Date()
  let open = true

  if (data.scheduled_open_at && new Date(data.scheduled_open_at) > now) open = false
  if (data.scheduled_close_at && new Date(data.scheduled_close_at) <= now) open = false

  return {
    open,
    scheduled_open_at: data.scheduled_open_at ?? null,
    scheduled_close_at: data.scheduled_close_at ?? null,
  }
}

export async function getVotingStatus(): Promise<boolean> {
  const { open } = await getVotingControl()
  return open
}
