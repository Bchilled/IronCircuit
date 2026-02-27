import { Championship, Promotion, NewsItem } from '../types'

export const RIVAL_PROMOTIONS: Omit<Promotion, 'id'>[] = [
  {
    name: 'Global Wrestling Federation',
    abbreviation: 'GWF',
    territory: 'US',
    description: 'The industry giant. Runs arenas worldwide with decades of history and deep pockets.',
    primaryColor: '#1565c0',
    secondaryColor: '#f9a825',
    balance: 5000000,
    popularity: 95,
    prestige: 98,
    isPlayerControlled: false,
    socialStats: { twitter: 8500000, instagram: 12000000, youtube: 18000000, tiktok: 9000000 },
    emailSubscribers: 3500000,
    weeklyShowName: 'GWF Prime Time',
    foundedDate: '2005-01-01'
  },
  {
    name: 'Extreme Combat Wrestling',
    abbreviation: 'ECW',
    territory: 'US',
    description: 'No rules, no mercy. ECW delivers hardcore action that the mainstream won\'t touch.',
    primaryColor: '#b71c1c',
    secondaryColor: '#212121',
    balance: 800000,
    popularity: 72,
    prestige: 68,
    isPlayerControlled: false,
    socialStats: { twitter: 1200000, instagram: 1800000, youtube: 2500000, tiktok: 1400000 },
    emailSubscribers: 450000,
    weeklyShowName: 'ECW Warfare',
    foundedDate: '2012-06-01'
  },
  {
    name: 'Pacific Wrestling Alliance',
    abbreviation: 'PWA',
    territory: 'Japan',
    description: 'Japan\'s premier wrestling export. Hard-hitting, technically brilliant, globally respected.',
    primaryColor: '#c62828',
    secondaryColor: '#f5f5f5',
    balance: 1200000,
    popularity: 82,
    prestige: 88,
    isPlayerControlled: false,
    socialStats: { twitter: 2100000, instagram: 3200000, youtube: 5000000, tiktok: 2800000 },
    emailSubscribers: 780000,
    weeklyShowName: 'PWA Super Fight',
    foundedDate: '2008-04-01'
  }
]

export const STARTER_CHAMPIONSHIP_TEMPLATES: Omit<Championship, 'id' | 'promotionId'>[] = [
  {
    name: 'World Heavyweight Championship',
    shortName: 'World Title',
    prestige: 90,
    currentHolderId: null,
    history: [],
    type: 'singles',
    weight: 'heavyweight',
    design: { baseColor: '#c9a227', plateColor: '#f5d060', strapColor: '#8B0000' },
    createdDate: new Date().toISOString().split('T')[0],
    isActive: true
  },
  {
    name: 'Tag Team Championships',
    shortName: 'Tag Titles',
    prestige: 75,
    currentHolderId: null,
    history: [],
    type: 'tag',
    weight: 'heavyweight',
    design: { baseColor: '#c9a227', plateColor: '#e8e8e8', strapColor: '#1a237e' },
    createdDate: new Date().toISOString().split('T')[0],
    isActive: true
  },
  {
    name: "Women's Championship",
    shortName: "Women's Title",
    prestige: 80,
    currentHolderId: null,
    history: [],
    type: 'singles',
    weight: 'womens',
    design: { baseColor: '#c9a227', plateColor: '#f8bbd0', strapColor: '#880e4f' },
    createdDate: new Date().toISOString().split('T')[0],
    isActive: true
  }
]

export const WELCOME_NEWS: Omit<NewsItem, 'id' | 'promotionId'>[] = [
  {
    date: new Date().toISOString().split('T')[0],
    headline: 'Welcome to Iron Circuit!',
    content: 'Your promotion has officially launched. The wrestling world is watching. Build your roster, book your first event, and start your journey to the top.',
    type: 'system',
    isRead: false
  },
  {
    date: new Date().toISOString().split('T')[0],
    headline: 'GWF Dominates the Industry',
    content: 'The Global Wrestling Federation continues to sit atop the wrestling world with record attendance and television ratings. Can any newcomer challenge their dominance?',
    type: 'rumor',
    isRead: false
  },
  {
    date: new Date().toISOString().split('T')[0],
    headline: 'Free Agent Market is Hot',
    content: 'Several top-tier talents are currently unsigned and looking for the right opportunity. First impressions matter — a strong opening offer can set the tone for your entire tenure.',
    type: 'signing',
    isRead: false
  }
]

export const VENUES = [
  { name: 'The Sportsplex', city: 'Phoenix, AZ', capacity: 3500, costPerNight: 8000 },
  { name: 'Thunder Arena', city: 'Dallas, TX', capacity: 6200, costPerNight: 15000 },
  { name: 'Iron Garden', city: 'Chicago, IL', capacity: 8400, costPerNight: 22000 },
  { name: 'The Coliseum', city: 'Los Angeles, CA', capacity: 12500, costPerNight: 38000 },
  { name: 'Madison Circuit Garden', city: 'New York, NY', capacity: 18000, costPerNight: 65000 },
  { name: 'The Warehouse', city: 'Philadelphia, PA', capacity: 2800, costPerNight: 6000 },
  { name: 'Great Lakes Arena', city: 'Detroit, MI', capacity: 5100, costPerNight: 12000 },
  { name: 'Galaxy Center', city: 'Atlanta, GA', capacity: 9800, costPerNight: 28000 },
  { name: 'Pacific Center', city: 'San Francisco, CA', capacity: 7200, costPerNight: 20000 },
  { name: 'The O2 Arena', city: 'London, UK', capacity: 16000, costPerNight: 55000 },
]
