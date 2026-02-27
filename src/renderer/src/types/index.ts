// ─── Window API ──────────────────────────────────────────────────────────────
declare global {
  interface Window {
    electronAPI: {
      minimize: () => void
      maximize: () => void
      close: () => void
      platform: string
    }
  }
}

// ─── Enums / Unions ───────────────────────────────────────────────────────────
export type Alignment = 'face' | 'heel' | 'tweener'
export type WrestlerStatus = 'active' | 'injured' | 'suspended' | 'released' | 'retired'
export type ContractType = 'full-time' | 'part-time' | 'legend'
export type MatchType =
  | 'singles' | 'tag' | 'triple-threat' | 'fatal-four-way'
  | 'ladder' | 'cage' | 'hell-in-a-cell' | 'tables' | 'tlc'
  | 'last-man-standing' | 'submission' | 'ironman'
  | 'battle-royal' | 'royal-rumble' | 'tornado-tag'
export type EventType = 'weekly-show' | 'ppv' | 'special' | 'house-show'
export type StorylineStatus = 'active' | 'completed' | 'paused' | 'cancelled'
export type StorylineType = 'title' | 'feud' | 'faction' | 'comedy' | 'mystery' | 'redemption' | 'betrayal'
export type Territory = 'US' | 'UK' | 'Japan' | 'Mexico' | 'Canada' | 'Australia' | 'Global'

// ─── Wrestler ─────────────────────────────────────────────────────────────────
export interface WrestlerStats {
  strength: number
  speed: number
  technical: number
  charisma: number
  mic: number
  stamina: number
  psychology: number
  brawling: number
}

export interface Wrestler {
  id: string
  name: string
  nickname: string
  realName?: string
  age: number
  nationality: string
  height: string
  weight: number
  alignment: Alignment
  status: WrestlerStatus
  stats: WrestlerStats
  popularity: number
  momentum: number
  contractType: ContractType
  salary: number
  contractExpiry: string
  championships: string[]
  finisher: string
  signature: string
  bio: string
  promotionId: string | null
  isOnLoan: boolean
  merch: number
  socialFollowers: number
  injuryWeeksRemaining: number
  isAvailable: boolean
}

// ─── Championship ─────────────────────────────────────────────────────────────
export interface BeltDesign {
  baseColor: string
  plateColor: string
  strapColor: string
}

export interface ChampionshipHistory {
  wrestlerId: string
  wrestlerName: string
  wonDate: string
  lostDate?: string
  defenses: number
  wonAtEventId?: string
  lostTo?: string
}

export interface Championship {
  id: string
  name: string
  shortName: string
  prestige: number
  currentHolderId: string | null
  history: ChampionshipHistory[]
  type: 'singles' | 'tag' | 'specialty'
  weight: 'heavyweight' | 'middleweight' | 'cruiserweight' | 'womens' | 'universal'
  promotionId: string
  design: BeltDesign
  createdDate: string
  isActive: boolean
}

// ─── Event ────────────────────────────────────────────────────────────────────
export interface Match {
  id: string
  eventId: string
  participants: string[]
  winnerIds: string[]
  type: MatchType
  titleId?: string
  isMainEvent: boolean
  stipulation?: string
  position: number
  isCompleted: boolean
  rating: number
  duration: number
}

export interface Segment {
  id: string
  type: 'promo' | 'interview' | 'attack' | 'announcement' | 'video-package'
  wrestlerIds: string[]
  description: string
  position: number
  duration: number
  heat: number
}

export interface Event {
  id: string
  name: string
  date: string
  type: EventType
  venue: string
  city: string
  capacity: number
  ticketsSold: number
  ticketPrice: number
  matches: Match[]
  segments: Segment[]
  revenue: number
  expenses: number
  rating: number
  isCompleted: boolean
  promotionId: string
  theme: string
}

// ─── Storyline ────────────────────────────────────────────────────────────────
export interface StorylineBeat {
  id: string
  description: string
  date: string
  eventId?: string
  isCompleted: boolean
  type: 'promo' | 'match' | 'segment' | 'angle'
}

export interface Storyline {
  id: string
  title: string
  type: StorylineType
  status: StorylineStatus
  participantIds: string[]
  startDate: string
  endDate?: string
  heat: number
  description: string
  beats: StorylineBeat[]
  promotionId: string
  titleId?: string
}

// ─── Finance ──────────────────────────────────────────────────────────────────
export interface FinanceRecord {
  id: string
  date: string
  type: 'income' | 'expense'
  category: 'ticket-sales' | 'merch' | 'tv-deal' | 'streaming' | 'salary' | 'venue' | 'marketing' | 'ppv-buys' | 'other'
  amount: number
  description: string
}

export interface MerchandiseItem {
  id: string
  name: string
  wrestlerId?: string
  itemType: 'shirt' | 'hat' | 'poster' | 'figure' | 'wristband' | 'replica-belt' | 'hoodie'
  price: number
  cost: number
  stock: number
  sold: number
  isActive: boolean
}

// ─── Social / Email ───────────────────────────────────────────────────────────
export interface SocialPost {
  id: string
  platform: 'twitter' | 'instagram' | 'youtube' | 'tiktok'
  content: string
  date: string
  likes: number
  shares: number
  reach: number
  wrestlerId?: string
}

export interface SocialStats {
  twitter: number
  instagram: number
  youtube: number
  tiktok: number
}

export interface EmailCampaign {
  id: string
  subject: string
  content: string
  sentDate: string
  recipients: number
  opens: number
  clicks: number
  revenue: number
  type: 'newsletter' | 'event-promo' | 'merch' | 'ppv-hype'
}

// ─── Stable / Faction ─────────────────────────────────────────────────────────
export interface Stable {
  id: string
  name: string
  memberIds: string[]
  leaderId: string
  promotionId: string
  alignment: Alignment
  heat: number
  debut: string
  description: string
}

// ─── News ─────────────────────────────────────────────────────────────────────
export interface NewsItem {
  id: string
  date: string
  headline: string
  content: string
  type: 'signing' | 'release' | 'injury' | 'title-change' | 'event-result' | 'rumor' | 'system'
  isRead: boolean
  promotionId?: string
}

// ─── TV / Streaming Deals ─────────────────────────────────────────────────────
export interface TVDeal {
  network: string
  timeslot: string
  ratingRequired: number
  paymentPerEpisode: number
  contractExpiry: string
}

export interface StreamingDeal {
  platform: string
  subscribers: number
  paymentPerMonth: number
  contractExpiry: string
}

// ─── Promotion ────────────────────────────────────────────────────────────────
export interface Promotion {
  id: string
  name: string
  abbreviation: string
  territory: Territory
  description: string
  primaryColor: string
  secondaryColor: string
  balance: number
  popularity: number
  prestige: number
  isPlayerControlled: boolean
  socialStats: SocialStats
  emailSubscribers: number
  weeklyShowName: string
  tvDeal?: TVDeal
  streamingDeal?: StreamingDeal
  foundedDate: string
}

// ─── Game Setup ───────────────────────────────────────────────────────────────
export interface GameSetup {
  promotionName: string
  abbreviation: string
  territory: Territory
  primaryColor: string
  secondaryColor: string
  weeklyShowName: string
  draftedWrestlerIds: string[]
}

// ─── Poaching ─────────────────────────────────────────────────────────────────
export interface PoachAttempt {
  id: string
  targetWrestlerId: string
  offerAmount: number
  bribeTargetId?: string
  week: number
  result: 'pending' | 'success' | 'failed' | 'counter-offered'
}

export {}
