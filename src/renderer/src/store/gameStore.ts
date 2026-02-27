import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import {
  Wrestler, Championship, Event, Match, Storyline, FinanceRecord,
  SocialPost, EmailCampaign, MerchandiseItem, NewsItem, Promotion,
  Stable, GameSetup, Alignment, ContractType, MatchType, EventType,
  StorylineType, StorylineBeat, Territory
} from '../types'
import { ALL_WRESTLERS } from '../data/wrestlers'
import { RIVAL_PROMOTIONS, STARTER_CHAMPIONSHIP_TEMPLATES, WELCOME_NEWS, VENUES } from '../data/initialData'
import { calcMatchRating, calcShowRating, calcEventRevenue, determineWinner, simulateWeeklyAI } from '../engine/simulator'

interface GameState {
  gameStarted: boolean
  currentPage: string
  currentWeek: number
  currentYear: number
  currentDate: string

  playerPromotionId: string
  promotions: Promotion[]
  wrestlers: Wrestler[]
  championships: Championship[]
  events: Event[]
  storylines: Storyline[]
  stables: Stable[]
  finances: FinanceRecord[]
  merchandise: MerchandiseItem[]
  socialPosts: SocialPost[]
  emailCampaigns: EmailCampaign[]
  news: NewsItem[]
}

interface GameActions {
  // Setup
  startNewGame: (setup: GameSetup) => void
  resetGame: () => void
  setCurrentPage: (page: string) => void

  // Week Advance
  advanceWeek: () => void

  // Roster
  signWrestler: (wrestlerId: string, salary: number, contractType: ContractType) => void
  releaseWrestler: (wrestlerId: string) => void
  setAlignment: (wrestlerId: string, alignment: Alignment) => void
  injureWrestler: (wrestlerId: string, weeks: number) => void

  // Championships
  createChampionship: (data: Omit<Championship, 'id'>) => string
  awardTitle: (championshipId: string, wrestlerId: string, eventId?: string) => void
  vacateTitle: (championshipId: string) => void
  retireChampionship: (championshipId: string) => void

  // Events
  createEvent: (data: Omit<Event, 'id' | 'matches' | 'segments' | 'revenue' | 'expenses' | 'rating' | 'isCompleted'>) => string
  addMatchToEvent: (eventId: string, matchData: Omit<Match, 'id' | 'eventId' | 'isCompleted' | 'rating' | 'duration'>) => string
  removeMatchFromEvent: (eventId: string, matchId: string) => void
  simulateEvent: (eventId: string) => void

  // Storylines
  createStoryline: (data: Omit<Storyline, 'id' | 'beats'>) => string
  addBeat: (storylineId: string, beat: Omit<StorylineBeat, 'id'>) => void
  completeStoryline: (storylineId: string) => void
  updateStorylineHeat: (storylineId: string, delta: number) => void

  // Finance
  addTransaction: (data: Omit<FinanceRecord, 'id'>) => void

  // Social Media
  postSocial: (data: Omit<SocialPost, 'id' | 'likes' | 'shares' | 'reach'>) => void

  // Email
  sendEmail: (data: Omit<EmailCampaign, 'id' | 'opens' | 'clicks' | 'revenue'>) => void

  // Merch
  addMerchItem: (data: Omit<MerchandiseItem, 'id' | 'sold'>) => void
  sellMerch: (itemId: string, qty: number) => void

  // Stables
  createStable: (data: Omit<Stable, 'id'>) => string
  addToStable: (stableId: string, wrestlerId: string) => void
  disbandStable: (stableId: string) => void

  // Poaching
  poachWrestler: (wrestlerId: string, offerMultiplier: number) => { success: boolean; message: string }

  // News
  addNews: (data: Omit<NewsItem, 'id'>) => void
  markNewsRead: (newsId: string) => void

  // Helpers (read-only selectors exposed)
  getPlayerPromotion: () => Promotion | undefined
  getPlayerRoster: () => Wrestler[]
  getPlayerChampionships: () => Championship[]
  getUpcomingEvents: () => Event[]
  getCompletedEvents: () => Event[]
  getPlayerBalance: () => number
  getWeeklyExpenses: () => number
}

type Store = GameState & GameActions

const initialState: GameState = {
  gameStarted: false,
  currentPage: 'dashboard',
  currentWeek: 1,
  currentYear: 2025,
  currentDate: new Date().toISOString().split('T')[0],
  playerPromotionId: '',
  promotions: [],
  wrestlers: ALL_WRESTLERS.map(w => ({ ...w })),
  championships: [],
  events: [],
  storylines: [],
  stables: [],
  finances: [],
  merchandise: [],
  socialPosts: [],
  emailCampaigns: [],
  news: []
}

export const useGameStore = create<Store>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ─── Setup ──────────────────────────────────────────────────────────────
      startNewGame: (setup: GameSetup) => {
        const playerPromoId = uuidv4()
        const today = new Date().toISOString().split('T')[0]

        // Build player promotion
        const playerPromotion: Promotion = {
          id: playerPromoId,
          name: setup.promotionName,
          abbreviation: setup.abbreviation,
          territory: setup.territory,
          description: `${setup.promotionName} — built from the ground up to dominate the wrestling world.`,
          primaryColor: setup.primaryColor,
          secondaryColor: setup.secondaryColor,
          balance: 750000,
          popularity: 30,
          prestige: 20,
          isPlayerControlled: true,
          socialStats: { twitter: 12000, instagram: 18000, youtube: 8000, tiktok: 22000 },
          emailSubscribers: 5000,
          weeklyShowName: setup.weeklyShowName,
          foundedDate: today
        }

        // Build rival promotions
        const rivals: Promotion[] = RIVAL_PROMOTIONS.map(r => ({
          ...r,
          id: uuidv4()
        }))

        // Assign wrestlers
        const updatedWrestlers = ALL_WRESTLERS.map(w => {
          if (setup.draftedWrestlerIds.includes(w.id)) {
            return { ...w, promotionId: playerPromoId }
          }
          // Distribute to rivals
          const rivalIdx = Math.floor(Math.random() * rivals.length)
          return { ...w, promotionId: rivals[rivalIdx].id }
        })

        // Create starter championships
        const starterChamps: Championship[] = STARTER_CHAMPIONSHIP_TEMPLATES.map(tmpl => ({
          ...tmpl,
          id: uuidv4(),
          promotionId: playerPromoId
        }))

        // Add welcome transactions
        const welcomeFinances: FinanceRecord[] = [
          {
            id: uuidv4(),
            date: today,
            type: 'income',
            category: 'other',
            amount: 750000,
            description: 'Starting Capital'
          }
        ]

        // Welcome news
        const welcomeNews: NewsItem[] = WELCOME_NEWS.map(n => ({
          ...n,
          id: uuidv4(),
          promotionId: playerPromoId
        }))

        // Create a first PPV 4 weeks out
        const ppvDate = new Date()
        ppvDate.setDate(ppvDate.getDate() + 28)
        const firstPPV: Event = {
          id: uuidv4(),
          name: `${setup.promotionName} Presents: Night One`,
          date: ppvDate.toISOString().split('T')[0],
          type: 'ppv',
          venue: VENUES[1].name,
          city: VENUES[1].city,
          capacity: VENUES[1].capacity,
          ticketsSold: 0,
          ticketPrice: 45,
          matches: [],
          segments: [],
          revenue: 0,
          expenses: 0,
          rating: 0,
          isCompleted: false,
          promotionId: playerPromoId,
          theme: 'Launch Night'
        }

        // Weekly show next week
        const weeklyDate = new Date()
        weeklyDate.setDate(weeklyDate.getDate() + 7)
        const firstWeekly: Event = {
          id: uuidv4(),
          name: `${setup.weeklyShowName} Ep. 1`,
          date: weeklyDate.toISOString().split('T')[0],
          type: 'weekly-show',
          venue: VENUES[0].name,
          city: VENUES[0].city,
          capacity: VENUES[0].capacity,
          ticketsSold: 0,
          ticketPrice: 25,
          matches: [],
          segments: [],
          revenue: 0,
          expenses: 0,
          rating: 0,
          isCompleted: false,
          promotionId: playerPromoId,
          theme: ''
        }

        set({
          gameStarted: true,
          currentPage: 'dashboard',
          currentWeek: 1,
          currentYear: new Date().getFullYear(),
          currentDate: today,
          playerPromotionId: playerPromoId,
          promotions: [playerPromotion, ...rivals],
          wrestlers: updatedWrestlers,
          championships: starterChamps,
          events: [firstWeekly, firstPPV],
          storylines: [],
          stables: [],
          finances: welcomeFinances,
          merchandise: [],
          socialPosts: [],
          emailCampaigns: [],
          news: welcomeNews
        })
      },

      resetGame: () => set({ ...initialState, wrestlers: ALL_WRESTLERS.map(w => ({ ...w })) }),

      setCurrentPage: (page) => set({ currentPage: page }),

      // ─── Advance Week ────────────────────────────────────────────────────────
      advanceWeek: () => {
        const state = get()
        const newDate = new Date(state.currentDate)
        newDate.setDate(newDate.getDate() + 7)
        const newDateStr = newDate.toISOString().split('T')[0]

        // Pay weekly salaries
        const playerRoster = state.wrestlers.filter(w => w.promotionId === state.playerPromotionId && w.status === 'active')
        const totalSalary = playerRoster.reduce((sum, w) => sum + w.salary, 0)

        const salaryRecord: FinanceRecord = {
          id: uuidv4(),
          date: newDateStr,
          type: 'expense',
          category: 'salary',
          amount: totalSalary,
          description: `Weekly salaries (${playerRoster.length} wrestlers)`
        }

        // Reduce injury weeks
        const updatedWrestlers = state.wrestlers.map(w => {
          if (w.injuryWeeksRemaining > 0) {
            const newWeeks = w.injuryWeeksRemaining - 1
            return { ...w, injuryWeeksRemaining: newWeeks, isAvailable: newWeeks === 0, status: newWeeks === 0 ? 'active' as const : w.status }
          }
          return w
        })

        // AI social growth
        const playerPromo = state.promotions.find(p => p.id === state.playerPromotionId)
        if (playerPromo) {
          const aiResult = simulateWeeklyAI(playerPromo.popularity, state.currentWeek)
          const updatedPromo: Promotion = {
            ...playerPromo,
            socialStats: {
              twitter: playerPromo.socialStats.twitter + aiResult.newFollowers.twitter,
              instagram: playerPromo.socialStats.instagram + aiResult.newFollowers.instagram,
              youtube: playerPromo.socialStats.youtube + aiResult.newFollowers.youtube,
              tiktok: playerPromo.socialStats.tiktok + aiResult.newFollowers.tiktok,
            }
          }
          const updatedPromos = state.promotions.map(p => p.id === playerPromo.id ? updatedPromo : p)

          const playerBalance = state.finances
            .filter(f => f.category !== 'salary' || true)
            .reduce((sum, f) => f.type === 'income' ? sum + f.amount : sum - f.amount, 0) - totalSalary

          set(s => ({
            currentWeek: s.currentWeek + 1,
            currentYear: newDate.getFullYear(),
            currentDate: newDateStr,
            wrestlers: updatedWrestlers,
            promotions: updatedPromos,
            finances: [...state.finances, salaryRecord]
          }))
        } else {
          set(s => ({
            currentWeek: s.currentWeek + 1,
            currentYear: newDate.getFullYear(),
            currentDate: newDateStr,
            wrestlers: updatedWrestlers,
            finances: [...state.finances, salaryRecord]
          }))
        }
      },

      // ─── Roster ──────────────────────────────────────────────────────────────
      signWrestler: (wrestlerId, salary, contractType) => {
        const state = get()
        const cost = salary * 52 * 0.1 // signing bonus
        const signDate = state.currentDate
        const expiry = new Date(signDate)
        expiry.setFullYear(expiry.getFullYear() + 1)

        set(s => ({
          wrestlers: s.wrestlers.map(w =>
            w.id === wrestlerId
              ? { ...w, promotionId: state.playerPromotionId, salary, contractType, contractExpiry: expiry.toISOString().split('T')[0], status: 'active' }
              : w
          ),
          finances: [...s.finances, {
            id: uuidv4(),
            date: signDate,
            type: 'expense',
            category: 'salary',
            amount: cost,
            description: `Signing bonus — ${s.wrestlers.find(w => w.id === wrestlerId)?.name ?? 'Wrestler'}`
          }],
          news: [...s.news, {
            id: uuidv4(),
            date: signDate,
            headline: `${s.wrestlers.find(w => w.id === wrestlerId)?.name ?? 'Wrestler'} Signs!`,
            content: `${s.wrestlers.find(w => w.id === wrestlerId)?.name ?? 'A new wrestler'} has signed with ${state.promotions.find(p => p.id === state.playerPromotionId)?.name ?? 'your promotion'}.`,
            type: 'signing',
            isRead: false,
            promotionId: state.playerPromotionId
          }]
        }))
      },

      releaseWrestler: (wrestlerId) => {
        const state = get()
        const wrestler = state.wrestlers.find(w => w.id === wrestlerId)
        set(s => ({
          wrestlers: s.wrestlers.map(w =>
            w.id === wrestlerId ? { ...w, promotionId: null, status: 'released' as const } : w
          ),
          news: [...s.news, {
            id: uuidv4(),
            date: state.currentDate,
            headline: `${wrestler?.name ?? 'Wrestler'} Released`,
            content: `${wrestler?.name ?? 'A wrestler'} has been released from their contract.`,
            type: 'release',
            isRead: false,
            promotionId: state.playerPromotionId
          }]
        }))
      },

      setAlignment: (wrestlerId, alignment) =>
        set(s => ({ wrestlers: s.wrestlers.map(w => w.id === wrestlerId ? { ...w, alignment } : w) })),

      injureWrestler: (wrestlerId, weeks) =>
        set(s => ({
          wrestlers: s.wrestlers.map(w =>
            w.id === wrestlerId ? { ...w, status: 'injured', injuryWeeksRemaining: weeks, isAvailable: false } : w
          )
        })),

      // ─── Championships ───────────────────────────────────────────────────────
      createChampionship: (data) => {
        const id = uuidv4()
        set(s => ({ championships: [...s.championships, { ...data, id }] }))
        return id
      },

      awardTitle: (championshipId, wrestlerId, eventId) => {
        const state = get()
        const champ = state.championships.find(c => c.id === championshipId)
        const wrestler = state.wrestlers.find(w => w.id === wrestlerId)
        if (!champ || !wrestler) return

        const today = state.currentDate
        const newHistory = champ.currentHolderId
          ? champ.history.map(h => h.lostDate ? h : { ...h, lostDate: today, lostTo: wrestlerId })
          : champ.history
        newHistory.push({ wrestlerId, wrestlerName: wrestler.name, wonDate: today, defenses: 0, wonAtEventId: eventId })

        set(s => ({
          championships: s.championships.map(c =>
            c.id === championshipId ? { ...c, currentHolderId: wrestlerId, history: newHistory } : c
          ),
          wrestlers: s.wrestlers.map(w =>
            w.id === wrestlerId
              ? { ...w, championships: [...w.championships, championshipId] }
              : w.championships.includes(championshipId)
              ? { ...w, championships: w.championships.filter(id => id !== championshipId) }
              : w
          ),
          news: [...s.news, {
            id: uuidv4(),
            date: today,
            headline: `New ${champ.shortName} Champion!`,
            content: `${wrestler.name} has won the ${champ.name}!`,
            type: 'title-change',
            isRead: false,
            promotionId: champ.promotionId
          }]
        }))
      },

      vacateTitle: (championshipId) => {
        const state = get()
        set(s => ({
          championships: s.championships.map(c =>
            c.id === championshipId
              ? { ...c, currentHolderId: null, history: c.history.map(h => h.lostDate ? h : { ...h, lostDate: state.currentDate }) }
              : c
          )
        }))
      },

      retireChampionship: (championshipId) =>
        set(s => ({ championships: s.championships.map(c => c.id === championshipId ? { ...c, isActive: false } : c) })),

      // ─── Events ──────────────────────────────────────────────────────────────
      createEvent: (data) => {
        const id = uuidv4()
        const event: Event = { ...data, id, matches: [], segments: [], revenue: 0, expenses: 0, rating: 0, isCompleted: false }
        set(s => ({ events: [...s.events, event] }))
        return id
      },

      addMatchToEvent: (eventId, matchData) => {
        const id = uuidv4()
        const match: Match = { ...matchData, id, eventId, isCompleted: false, rating: 0, duration: 0 }
        set(s => ({
          events: s.events.map(e =>
            e.id === eventId ? { ...e, matches: [...e.matches, match] } : e
          )
        }))
        return id
      },

      removeMatchFromEvent: (eventId, matchId) =>
        set(s => ({
          events: s.events.map(e =>
            e.id === eventId ? { ...e, matches: e.matches.filter(m => m.id !== matchId) } : e
          )
        })),

      simulateEvent: (eventId) => {
        const state = get()
        const event = state.events.find(e => e.id === eventId)
        if (!event || event.isCompleted) return

        const wrestlers = state.wrestlers
        const storylines = state.storylines
        const championships = state.championships

        const simulatedMatches = event.matches.map(match => {
          const winnerId = determineWinner(match, wrestlers)
          const rating = calcMatchRating(match, wrestlers, storylines, championships)
          const duration = 8 + Math.round(rating / 10) + Math.floor(Math.random() * 8)
          const winnerIds = winnerId ? [winnerId] : []
          return { ...match, winnerIds, rating, duration, isCompleted: true }
        })

        const showRating = calcShowRating(simulatedMatches, event.segments)
        const ticketsSold = Math.round(event.capacity * (0.5 + (showRating / 200)))
        const { revenue, expenses } = calcEventRevenue({ ...event, ticketsSold, rating: showRating, matches: simulatedMatches })

        // Apply title changes based on match results
        simulatedMatches.forEach(match => {
          if (match.titleId && match.winnerIds.length > 0) {
            get().awardTitle(match.titleId, match.winnerIds[0], eventId)
          }
        })

        // Update wrestler momentum based on match results
        const momentumUpdates: Record<string, number> = {}
        simulatedMatches.forEach(match => {
          match.participants.forEach(pid => {
            const isWinner = match.winnerIds.includes(pid)
            const existingDelta = momentumUpdates[pid] ?? 0
            const matchBonus = isWinner ? 5 : -3
            const ratingBonus = (match.rating - 70) / 10
            momentumUpdates[pid] = existingDelta + matchBonus + ratingBonus
          })
        })

        const updatedWrestlers = state.wrestlers.map(w => {
          const delta = momentumUpdates[w.id] ?? 0
          if (delta === 0) return w
          return { ...w, momentum: Math.min(100, Math.max(0, w.momentum + delta)) }
        })

        const financeRecord: FinanceRecord = {
          id: uuidv4(),
          date: event.date,
          type: 'income',
          category: 'ticket-sales',
          amount: revenue,
          description: `Revenue from ${event.name}`
        }
        const expenseRecord: FinanceRecord = {
          id: uuidv4(),
          date: event.date,
          type: 'expense',
          category: 'venue',
          amount: expenses,
          description: `Production & venue costs for ${event.name}`
        }

        set(s => ({
          events: s.events.map(e =>
            e.id === eventId
              ? { ...e, matches: simulatedMatches, ticketsSold, rating: showRating, revenue, expenses, isCompleted: true }
              : e
          ),
          wrestlers: updatedWrestlers,
          finances: [...s.finances, financeRecord, expenseRecord],
          news: [...s.news, {
            id: uuidv4(),
            date: event.date,
            headline: `${event.name} Results`,
            content: `${event.name} is in the books! Show rating: ${showRating}/100. Attendance: ${ticketsSold.toLocaleString()}.`,
            type: 'event-result',
            isRead: false,
            promotionId: event.promotionId
          }]
        }))

        // Popularity boost based on rating
        const promoPopBoost = (showRating - 60) / 10
        set(s => ({
          promotions: s.promotions.map(p =>
            p.id === event.promotionId
              ? { ...p, popularity: Math.min(100, Math.max(0, p.popularity + promoPopBoost)) }
              : p
          )
        }))
      },

      // ─── Storylines ──────────────────────────────────────────────────────────
      createStoryline: (data) => {
        const id = uuidv4()
        set(s => ({ storylines: [...s.storylines, { ...data, id, beats: [] }] }))
        return id
      },

      addBeat: (storylineId, beat) => {
        const id = uuidv4()
        set(s => ({
          storylines: s.storylines.map(sl =>
            sl.id === storylineId ? { ...sl, beats: [...sl.beats, { ...beat, id }] } : sl
          )
        }))
      },

      completeStoryline: (storylineId) =>
        set(s => ({
          storylines: s.storylines.map(sl =>
            sl.id === storylineId ? { ...sl, status: 'completed', endDate: s.currentDate } : sl
          )
        })),

      updateStorylineHeat: (storylineId, delta) =>
        set(s => ({
          storylines: s.storylines.map(sl =>
            sl.id === storylineId
              ? { ...sl, heat: Math.min(100, Math.max(0, sl.heat + delta)) }
              : sl
          )
        })),

      // ─── Finance ─────────────────────────────────────────────────────────────
      addTransaction: (data) =>
        set(s => ({ finances: [...s.finances, { ...data, id: uuidv4() }] })),

      // ─── Social ──────────────────────────────────────────────────────────────
      postSocial: (data) => {
        const reach = Math.round(Math.random() * 50000 + 5000)
        const likes = Math.round(reach * (0.02 + Math.random() * 0.08))
        const shares = Math.round(likes * 0.15)
        set(s => ({ socialPosts: [...s.socialPosts, { ...data, id: uuidv4(), likes, shares, reach }] }))
      },

      // ─── Email ───────────────────────────────────────────────────────────────
      sendEmail: (data) => {
        const opens = Math.round(data.recipients * (0.2 + Math.random() * 0.3))
        const clicks = Math.round(opens * (0.1 + Math.random() * 0.2))
        const revenue = data.type === 'merch' ? clicks * 28 : data.type === 'ppv-hype' ? clicks * 45 : clicks * 5
        set(s => ({
          emailCampaigns: [...s.emailCampaigns, { ...data, id: uuidv4(), opens, clicks, revenue }],
          finances: data.type !== 'newsletter' ? [...s.finances, {
            id: uuidv4(),
            date: data.sentDate,
            type: 'income',
            category: 'other',
            amount: revenue,
            description: `Email campaign: ${data.subject}`
          }] : s.finances
        }))
      },

      // ─── Merch ───────────────────────────────────────────────────────────────
      addMerchItem: (data) =>
        set(s => ({ merchandise: [...s.merchandise, { ...data, id: uuidv4(), sold: 0 }] })),

      sellMerch: (itemId, qty) => {
        const state = get()
        const item = state.merchandise.find(m => m.id === itemId)
        if (!item || item.stock < qty) return
        const revenue = qty * item.price
        const cost = qty * item.cost
        set(s => ({
          merchandise: s.merchandise.map(m =>
            m.id === itemId ? { ...m, stock: m.stock - qty, sold: m.sold + qty } : m
          ),
          finances: [...s.finances,
            { id: uuidv4(), date: state.currentDate, type: 'income', category: 'merch', amount: revenue, description: `Merch sales: ${item.name}` },
            { id: uuidv4(), date: state.currentDate, type: 'expense', category: 'other', amount: cost, description: `Merch production: ${item.name}` }
          ]
        }))
      },

      // ─── Stables ─────────────────────────────────────────────────────────────
      createStable: (data) => {
        const id = uuidv4()
        set(s => ({ stables: [...s.stables, { ...data, id }] }))
        return id
      },

      addToStable: (stableId, wrestlerId) =>
        set(s => ({ stables: s.stables.map(st => st.id === stableId ? { ...st, memberIds: [...st.memberIds, wrestlerId] } : st) })),

      disbandStable: (stableId) =>
        set(s => ({ stables: s.stables.filter(st => st.id !== stableId) })),

      // ─── Poaching ────────────────────────────────────────────────────────────
      poachWrestler: (wrestlerId, offerMultiplier) => {
        const state = get()
        const wrestler = state.wrestlers.find(w => w.id === wrestlerId)
        if (!wrestler) return { success: false, message: 'Wrestler not found.' }
        if (wrestler.promotionId === state.playerPromotionId) return { success: false, message: 'Already on your roster.' }

        const successChance = Math.min(0.9, offerMultiplier * 0.3 + wrestler.popularity / 200)
        const roll = Math.random()

        if (roll <= successChance) {
          get().signWrestler(wrestlerId, Math.round(wrestler.salary * offerMultiplier), wrestler.contractType)
          return { success: true, message: `${wrestler.name} has agreed to join your promotion!` }
        }
        return { success: false, message: `${wrestler.name} declined your offer.` }
      },

      // ─── News ────────────────────────────────────────────────────────────────
      addNews: (data) =>
        set(s => ({ news: [...s.news, { ...data, id: uuidv4() }] })),

      markNewsRead: (newsId) =>
        set(s => ({ news: s.news.map(n => n.id === newsId ? { ...n, isRead: true } : n) })),

      // ─── Selectors ───────────────────────────────────────────────────────────
      getPlayerPromotion: () => get().promotions.find(p => p.id === get().playerPromotionId),

      getPlayerRoster: () => get().wrestlers.filter(w => w.promotionId === get().playerPromotionId),

      getPlayerChampionships: () => get().championships.filter(c => c.promotionId === get().playerPromotionId),

      getUpcomingEvents: () =>
        get().events
          .filter(e => e.promotionId === get().playerPromotionId && !e.isCompleted)
          .sort((a, b) => a.date.localeCompare(b.date)),

      getCompletedEvents: () =>
        get().events
          .filter(e => e.promotionId === get().playerPromotionId && e.isCompleted)
          .sort((a, b) => b.date.localeCompare(a.date)),

      getPlayerBalance: () => {
        const finances = get().finances
        return finances.reduce((sum, f) => f.type === 'income' ? sum + f.amount : sum - f.amount, 0)
      },

      getWeeklyExpenses: () => {
        const roster = get().getPlayerRoster()
        return roster.filter(w => w.status === 'active').reduce((sum, w) => sum + w.salary, 0)
      }
    }),
    {
      name: 'iron-circuit-save',
      partialize: (state) => ({
        gameStarted: state.gameStarted,
        currentPage: state.currentPage,
        currentWeek: state.currentWeek,
        currentYear: state.currentYear,
        currentDate: state.currentDate,
        playerPromotionId: state.playerPromotionId,
        promotions: state.promotions,
        wrestlers: state.wrestlers,
        championships: state.championships,
        events: state.events,
        storylines: state.storylines,
        stables: state.stables,
        finances: state.finances,
        merchandise: state.merchandise,
        socialPosts: state.socialPosts,
        emailCampaigns: state.emailCampaigns,
        news: state.news
      })
    }
  )
)
