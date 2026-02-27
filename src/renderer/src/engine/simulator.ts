import { Match, Wrestler, Event, Storyline, Championship } from '../types'

/** Returns 0–100 */
export function calcMatchRating(
  match: Match,
  wrestlers: Wrestler[],
  storylines: Storyline[],
  championships: Championship[]
): number {
  const participants = match.participants.map(id => wrestlers.find(w => w.id === id)).filter(Boolean) as Wrestler[]
  if (participants.length === 0) return 40

  const avgTechnical = avg(participants.map(w => w.stats.technical))
  const avgPsychology = avg(participants.map(w => w.stats.psychology))
  const avgStamina = avg(participants.map(w => w.stats.stamina))
  const avgPopularity = avg(participants.map(w => w.popularity))

  let base = (avgTechnical * 0.3 + avgPsychology * 0.25 + avgStamina * 0.15 + avgPopularity * 0.3)

  // Storyline heat bonus
  const relatedStoryline = storylines.find(s =>
    s.status === 'active' &&
    match.participants.every(id => s.participantIds.includes(id))
  )
  if (relatedStoryline) base += relatedStoryline.heat * 0.15

  // Title match bonus
  if (match.titleId) base += 8

  // Main event bonus
  if (match.isMainEvent) base += 5

  // Match type variance
  const typeBonus: Partial<Record<Match['type'], number>> = {
    'singles': 0, 'tag': -2, 'triple-threat': 3, 'fatal-four-way': 2,
    'ladder': 8, 'cage': 6, 'hell-in-a-cell': 10, 'tables': 4,
    'last-man-standing': 5, 'ironman': 8, 'battle-royal': -5
  }
  base += typeBonus[match.type] ?? 0

  // Randomness ±10
  base += (Math.random() * 20) - 10

  return Math.min(100, Math.max(30, Math.round(base)))
}

export function calcShowRating(matches: Match[], segments: { heat: number }[]): number {
  if (matches.length === 0) return 30

  const completedMatches = matches.filter(m => m.isCompleted)
  if (completedMatches.length === 0) return 30

  const matchAvg = avg(completedMatches.map(m => m.rating))
  const mainEventRating = completedMatches.find(m => m.isMainEvent)?.rating ?? matchAvg
  const segmentAvg = segments.length > 0 ? avg(segments.map(s => s.heat)) : 50

  return Math.round(matchAvg * 0.5 + mainEventRating * 0.35 + segmentAvg * 0.15)
}

export function calcEventRevenue(event: Event): { revenue: number; expenses: number } {
  const ticketRevenue = event.ticketsSold * event.ticketPrice
  const merchRevenue = Math.round(event.ticketsSold * 12 * (1 + (event.rating / 200)))
  const ppvRevenue = event.type === 'ppv' ? Math.round(event.rating * 1800) : 0

  const venueCost = Math.round(event.capacity * 4.5)
  const productionCost = event.type === 'ppv' ? 80000 : event.type === 'weekly-show' ? 15000 : 8000

  return {
    revenue: ticketRevenue + merchRevenue + ppvRevenue,
    expenses: venueCost + productionCost
  }
}

export function determineWinner(match: Match, wrestlers: Wrestler[]): string | null {
  if (match.participants.length === 0) return null

  const participants = match.participants
    .map(id => wrestlers.find(w => w.id === id))
    .filter(Boolean) as Wrestler[]

  // Weight by momentum + popularity (weighted random)
  const weights = participants.map(w => w.momentum + w.popularity + Math.random() * 30)
  const totalWeight = weights.reduce((a, b) => a + b, 0)

  let rand = Math.random() * totalWeight
  for (let i = 0; i < participants.length; i++) {
    rand -= weights[i]
    if (rand <= 0) return participants[i].id
  }
  return participants[participants.length - 1].id
}

export function simulateWeeklyAI(
  promotionPopularity: number,
  week: number
): { newFollowers: { twitter: number; instagram: number; youtube: number; tiktok: number }; attendance: number } {
  const base = promotionPopularity / 100
  return {
    newFollowers: {
      twitter: Math.round(base * 500 * (0.8 + Math.random() * 0.4)),
      instagram: Math.round(base * 700 * (0.8 + Math.random() * 0.4)),
      youtube: Math.round(base * 300 * (0.8 + Math.random() * 0.4)),
      tiktok: Math.round(base * 900 * (0.8 + Math.random() * 0.4)),
    },
    attendance: Math.round(base * 3000 * (0.9 + Math.random() * 0.2))
  }
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0
  return nums.reduce((a, b) => a + b, 0) / nums.length
}
