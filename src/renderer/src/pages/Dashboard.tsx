import { useGameStore } from '../store/gameStore'
import { TrendingUp, Users, Trophy, DollarSign, Calendar, Star, Bell, ArrowUp, ArrowDown } from 'lucide-react'

export default function Dashboard() {
  const {
    getPlayerPromotion, getPlayerRoster, getPlayerChampionships,
    getUpcomingEvents, getCompletedEvents, getPlayerBalance, getWeeklyExpenses,
    news, markNewsRead, currentDate, currentWeek
  } = useGameStore()

  const promo = getPlayerPromotion()
  const roster = getPlayerRoster()
  const champs = getPlayerChampionships()
  const upcoming = getUpcomingEvents()
  const completed = getCompletedEvents()
  const balance = getPlayerBalance()
  const weeklyExpenses = getWeeklyExpenses()
  const unreadNews = news.filter(n => !n.isRead).slice(0, 5)

  const fmt$ = (n: number) =>
    n >= 1000000 ? `$${(n / 1000000).toFixed(2)}M`
    : n >= 1000 ? `$${(n / 1000).toFixed(1)}K`
    : `$${n.toLocaleString()}`

  return (
    <div className="space-y-6 fade-in">
      {/* Title */}
      <div>
        <h1 className="ic-heading text-3xl text-ic-gold tracking-widest">{promo?.name?.toUpperCase() ?? 'DASHBOARD'}</h1>
        <p className="text-ic-muted text-sm mt-1">Week {currentWeek} · {currentDate}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <KPICard icon={<DollarSign size={20} className="text-ic-gold" />} label="Balance" value={fmt$(balance)} sub={`-${fmt$(weeklyExpenses)}/wk`} subColor={balance > weeklyExpenses * 8 ? 'text-green-400' : 'text-red-400'} />
        <KPICard icon={<TrendingUp size={20} className="text-purple-400" />} label="Popularity" value={`${Math.round(promo?.popularity ?? 0)}/100`} sub={`Prestige ${Math.round(promo?.prestige ?? 0)}`} />
        <KPICard icon={<Users size={20} className="text-blue-400" />} label="Roster Size" value={roster.length} sub={`${roster.filter(w => w.status === 'active').length} active`} />
        <KPICard icon={<Trophy size={20} className="text-ic-gold" />} label="Championships" value={champs.filter(c => c.isActive).length} sub={`${champs.filter(c => c.currentHolderId).length} crowned`} />
      </div>

      {/* Social Followers */}
      <div className="ic-card p-4">
        <h2 className="text-ic-text font-semibold mb-3 flex items-center gap-2"><Star size={16} className="text-ic-gold" /> Social Following</h2>
        <div className="grid grid-cols-4 gap-4">
          {promo && Object.entries(promo.socialStats).map(([platform, count]) => (
            <div key={platform} className="text-center">
              <div className="text-ic-text font-bold text-lg">{fmtFollowers(count)}</div>
              <div className="text-ic-muted text-xs capitalize">{platform}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Two-column: events + news */}
      <div className="grid grid-cols-2 gap-4">
        {/* Upcoming Events */}
        <div className="ic-card p-4">
          <h2 className="text-ic-text font-semibold mb-3 flex items-center gap-2">
            <Calendar size={16} className="text-ic-gold" /> Upcoming Events
          </h2>
          {upcoming.length === 0 ? (
            <p className="text-ic-muted text-sm">No upcoming events. Book from Events page.</p>
          ) : (
            <div className="space-y-2">
              {upcoming.slice(0, 4).map(ev => (
                <div key={ev.id} className="flex items-center justify-between text-sm p-2 rounded bg-ic-bg border border-ic-border">
                  <div>
                    <p className="text-ic-text font-medium">{ev.name}</p>
                    <p className="text-ic-muted text-xs">{ev.city} · {ev.date}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    ev.type === 'ppv' ? 'bg-ic-gold/20 text-ic-gold' :
                    ev.type === 'weekly-show' ? 'bg-blue-900/40 text-blue-300' :
                    'bg-ic-border text-ic-muted'
                  }`}>
                    {ev.type.replace('-', ' ').toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* News */}
        <div className="ic-card p-4">
          <h2 className="text-ic-text font-semibold mb-3 flex items-center gap-2">
            <Bell size={16} className="text-ic-gold" /> Latest News
            {unreadNews.length > 0 && <span className="ml-auto text-xs bg-ic-red text-white rounded-full px-2 py-0.5">{unreadNews.length} new</span>}
          </h2>
          {news.length === 0 ? (
            <p className="text-ic-muted text-sm">No news yet.</p>
          ) : (
            <div className="space-y-2">
              {news.slice(-5).reverse().map(item => (
                <div
                  key={item.id}
                  onClick={() => markNewsRead(item.id)}
                  className={`p-2 rounded border cursor-pointer transition-colors ${
                    !item.isRead ? 'border-ic-gold/40 bg-ic-gold/5' : 'border-ic-border'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${newsTypeColor(item.type)}`}>
                      {item.type.replace('-', ' ')}
                    </span>
                    {!item.isRead && <span className="w-1.5 h-1.5 rounded-full bg-ic-gold" />}
                  </div>
                  <p className="text-ic-text text-sm font-medium mt-1">{item.headline}</p>
                  <p className="text-ic-muted text-xs">{item.date}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Results */}
      {completed.length > 0 && (
        <div className="ic-card p-4">
          <h2 className="text-ic-text font-semibold mb-3">Recent Results</h2>
          <div className="grid grid-cols-3 gap-3">
            {completed.slice(0, 3).map(ev => (
              <div key={ev.id} className="p-3 rounded bg-ic-bg border border-ic-border">
                <p className="text-ic-text font-medium text-sm">{ev.name}</p>
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <span className="text-ic-gold">Rating: {ev.rating}/100</span>
                  <span className="text-ic-muted">Att: {ev.ticketsSold.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Championship status */}
      {champs.filter(c => c.isActive).length > 0 && (
        <div className="ic-card p-4">
          <h2 className="text-ic-text font-semibold mb-3 flex items-center gap-2">
            <Trophy size={16} className="text-ic-gold" /> Championship Status
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {champs.filter(c => c.isActive).map(c => {
              const holder = useGameStore.getState().wrestlers.find(w => w.id === c.currentHolderId)
              return (
                <div key={c.id} className="p-3 rounded border border-ic-gold/30 bg-ic-gold/5">
                  <p className="text-ic-gold text-xs font-semibold">{c.name}</p>
                  <p className="text-ic-text text-sm mt-1">{holder?.name ?? 'VACANT'}</p>
                  <p className="text-ic-muted text-xs mt-0.5">Prestige: {c.prestige}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function KPICard({ icon, label, value, sub, subColor = 'text-ic-muted' }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; subColor?: string }) {
  return (
    <div className="ic-card p-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-ic-muted text-xs uppercase tracking-wide">{label}</span>
      </div>
      <div className="text-ic-text text-2xl font-bold">{value}</div>
      {sub && <div className={`text-xs mt-1 ${subColor}`}>{sub}</div>}
    </div>
  )
}

function newsTypeColor(type: string): string {
  const map: Record<string, string> = {
    'signing': 'bg-green-900/40 text-green-400',
    'release': 'bg-red-900/40 text-red-400',
    'injury': 'bg-orange-900/40 text-orange-400',
    'title-change': 'bg-yellow-900/40 text-yellow-400',
    'event-result': 'bg-blue-900/40 text-blue-400',
    'rumor': 'bg-purple-900/40 text-purple-400',
    'system': 'bg-ic-border text-ic-muted'
  }
  return map[type] ?? 'bg-ic-border text-ic-muted'
}

function fmtFollowers(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`
  return `${n}`
}
