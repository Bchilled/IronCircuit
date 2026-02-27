import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, CalendarDays, Trophy, BookOpen,
  DollarSign, Share2, ShoppingBag, UserSearch, Mail, Settings
} from 'lucide-react'
import { useGameStore } from '../../store/gameStore'

const NAV_ITEMS = [
  { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/roster',        icon: Users,           label: 'Roster' },
  { to: '/events',        icon: CalendarDays,    label: 'Events' },
  { to: '/championships', icon: Trophy,          label: 'Championships' },
  { to: '/storylines',    icon: BookOpen,        label: 'Storylines' },
  { to: '/finance',       icon: DollarSign,      label: 'Finance' },
  { to: '/social',        icon: Share2,          label: 'Social Media' },
  { to: '/merch',         icon: ShoppingBag,     label: 'Merchandise' },
  { to: '/talent',        icon: UserSearch,      label: 'Talent Scout' },
  { to: '/email',         icon: Mail,            label: 'Email Marketing' },
]

export default function Sidebar() {
  const promotion = useGameStore(s => s.getPlayerPromotion())

  return (
    <aside className="w-52 bg-ic-dark border-r border-ic-border flex flex-col h-full">
      {/* Promo brand */}
      <div className="px-4 py-3 border-b border-ic-border">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded flex items-center justify-center text-xs font-black ic-heading"
            style={{
              background: `linear-gradient(135deg, ${promotion?.primaryColor ?? '#c9a227'}, ${promotion?.secondaryColor ?? '#f5d060'})`,
              color: '#080808'
            }}
          >
            {promotion?.abbreviation?.slice(0, 2) ?? 'IC'}
          </div>
          <div className="overflow-hidden">
            <p className="text-ic-text text-xs font-semibold truncate">{promotion?.name ?? 'My Promotion'}</p>
            <p className="text-ic-muted text-xs">{promotion?.territory ?? '—'}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 overflow-y-auto scroll-area">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-100 ${
                isActive
                  ? 'text-ic-gold bg-ic-gold/10 border-r-2 border-ic-gold'
                  : 'text-ic-muted hover:text-ic-text hover:bg-ic-card'
              }`
            }
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom promo stats */}
      <div className="px-4 py-3 border-t border-ic-border text-xs space-y-1.5">
        <StatRow label="Popularity" value={`${Math.round(promotion?.popularity ?? 0)}/100`} />
        <StatRow label="Prestige" value={`${Math.round(promotion?.prestige ?? 0)}/100`} />
        <StatRow
          label="Twitter"
          value={fmtFollowers(promotion?.socialStats.twitter ?? 0)}
        />
      </div>
    </aside>
  )
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-ic-muted">{label}</span>
      <span className="text-ic-text font-medium">{value}</span>
    </div>
  )
}

function fmtFollowers(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`
  return `${n}`
}
