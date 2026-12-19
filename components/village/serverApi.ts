export const SERVER_API_URL = (process.env.NEXT_PUBLIC_SERVER_API_URL || 'https://yapp17-server.fly.dev').replace(/\/$/, '')

export type RankingItem = {
  rank: number
  id: string
  nickname: string
  point: number
}

export async function fetchRankings(limit = 50): Promise<RankingItem[]> {
  const response = await fetch(`${SERVER_API_URL}/rankings?limit=${limit}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`랭킹을 불러오지 못했습니다 (${response.status})`)
  const data = await response.json() as { items?: RankingItem[] }
  return Array.isArray(data.items) ? data.items : []
}
