import { getVotingControl } from '@/lib/voting-control'

export async function GET() {
  const control = await getVotingControl()
  return Response.json(control)
}
