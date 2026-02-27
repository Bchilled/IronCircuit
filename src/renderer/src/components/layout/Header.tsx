import { useGameStore } from '../../store/gameStore'
import {
  Calendar, TrendingUp, DollarSign, Bell, ChevronRight, Minus, Square, X
} from 'lucide-react'

export default function Header() {
  const { currentDate, currentWeek, currentYear, advanceWeek, getPlayerBalance, getPlayerPromotion, news } = useGameStore()
  const promotion = getPlayerPromotion()
  const balance = getPlayerBalance()
  const unreadCount = news.filter(n => !n.isRead).length

  const fmt = (n: number) =>
    n >= 1000000 ? `$${(n / 1000000).toFixed(1)}M`
    : n >= 1000 ? `$${(n / 1000).toFixed(0)}K`
    : `$${n}`

  const handleMin = () => window.electronAPI?.minimize()
  const handleMax = () => window.electronAPI?.maximize()
  const handleClose = () => window.electronAPI?.close()

  return (
    <header
      className="h-12 flex items-center justify-between px-4 bg-ic-dark border-b border-ic-border select-none titlebar-drag"
      style={{ minHeight: 48 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 titlebar-no-drag">
        <div className="w-7 h-7 rounded flex items-center justify-center gold-glow" style={{ background: 'linear-gradient(135deg,#c9a227,#f5d060)' }}>
          <span className="text-ic-dark font-black text-xs ic-heading">IC</span>
        </div>
        <span className="ic-heading text-ic-gold text-sm tracking-widest uppercase">
          {promotion?.name ?? 'Iron Circuit'}
        </span>
      </div>

      {/* Center stats */}
      <div className="flex items-center gap-6 titlebar-no-drag">
        <StatChip icon={<Calendar size={13} />} label={`Week ${currentWeek} · ${currentYear}`} />
        <StatChip icon={<DollarSign size={13} />} label={fmt(balance)} color={balance >= 0 ? 'text-green-400' : 'text-red-400'} />
        <StatChip icon={<TrendingUp size={13} />} label={`Pop ${Math.round(promotion?.popularity ?? 0)}`} />

        {unreadCount > 0 && (
          <div className="relative cursor-pointer">
            <Bell size={16} className="text-ic-muted hover:text-ic-gold transition-colors" />
            <span className="absolute -top-1.5 -right-1.5 bg-ic-red text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </div>
        )}

        <button
          className="flex items-center gap-1.5 ic-btn-gold text-xs py-1.5 px-3 titlebar-no-drag"
          onClick={advanceWeek}
        >
          Advance Week <ChevronRight size={13} />
        </button>
      </div>

      {/* Window controls */}
      <div className="flex items-center titlebar-no-drag">
        <WinBtn onClick={handleMin}><Minus size={12} /></WinBtn>
        <WinBtn onClick={handleMax}><Square size={11} /></WinBtn>
        <WinBtn onClick={handleClose} danger><X size={12} /></WinBtn>
      </div>
    </header>
  )
}

function StatChip({ icon, label, color = 'text-ic-text' }: { icon: React.ReactNode; label: string; color?: string }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs ${color}`}>
      <span className="text-ic-muted">{icon}</span>
      <span>{label}</span>
    </div>
  )
}

function WinBtn({ onClick, children, danger }: { onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`w-9 h-9 flex items-center justify-center transition-colors ${
        danger ? 'hover:bg-ic-red' : 'hover:bg-ic-border'
      } text-ic-muted hover:text-white`}
    >
      {children}
    </button>
  )
}
