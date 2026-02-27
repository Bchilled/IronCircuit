import { Wrestler } from '../../types'
import StatBar from './StatBar'
import { Heart, Swords, Zap, Star, TrendingUp } from 'lucide-react'

interface WrestlerCardProps {
  wrestler: Wrestler
  compact?: boolean
  onClick?: () => void
  selected?: boolean
  actions?: React.ReactNode
}

export default function WrestlerCard({ wrestler: w, compact, onClick, selected, actions }: WrestlerCardProps) {
  const alignColor = w.alignment === 'face' ? '#60a5fa' : w.alignment === 'heel' ? '#f87171' : '#fbbf24'

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`ic-card p-3 cursor-pointer transition-all hover:border-ic-gold/50 ${selected ? 'border-ic-gold gold-glow' : ''}`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-ic-text text-sm font-semibold truncate">{w.name}</span>
          <span className="text-xs ml-2" style={{ color: alignColor }}>{w.alignment}</span>
        </div>
        <div className="text-ic-muted text-xs truncate">{w.nickname} · {w.nationality}</div>
        <div className="flex items-center gap-3 mt-1.5 text-xs">
          <span className="flex items-center gap-1 text-ic-gold"><Star size={10} /> {w.popularity}</span>
          <span className="flex items-center gap-1 text-purple-400"><TrendingUp size={10} /> {w.momentum}</span>
          <span className="text-ic-muted">{w.status}</span>
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={onClick}
      className={`ic-card p-4 transition-all ${onClick ? 'cursor-pointer hover:border-ic-gold/40' : ''} ${selected ? 'border-ic-gold gold-glow' : ''}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-ic-text font-bold text-base">{w.name}</h3>
          <p className="text-ic-muted text-xs">&quot;{w.nickname}&quot; · {w.nationality}</p>
        </div>
        <span className="text-xs font-semibold px-2 py-1 rounded"
          style={{ background: `${alignColor}22`, color: alignColor, border: `1px solid ${alignColor}55` }}>
          {w.alignment.toUpperCase()}
        </span>
      </div>

      {/* Physical info */}
      <div className="flex gap-4 text-xs text-ic-muted mb-3">
        <span>{w.height}</span>
        <span>{w.weight} lbs</span>
        <span>Age {w.age}</span>
        <span className={`${w.status === 'active' ? 'text-green-400' : w.status === 'injured' ? 'text-red-400' : 'text-ic-muted'}`}>
          {w.status}
          {w.injuryWeeksRemaining > 0 && ` (${w.injuryWeeksRemaining}w)`}
        </span>
      </div>

      {/* Stats */}
      <div className="space-y-1 mb-3">
        <StatBar label="Strength" value={w.stats.strength} color="#ef4444" />
        <StatBar label="Speed" value={w.stats.speed} color="#3b82f6" />
        <StatBar label="Technical" value={w.stats.technical} color="#8b5cf6" />
        <StatBar label="Charisma" value={w.stats.charisma} color="#f59e0b" />
        <StatBar label="Mic" value={w.stats.mic} color="#10b981" />
      </div>

      {/* Popularity / Momentum */}
      <div className="flex gap-4 text-xs mb-3">
        <div className="flex items-center gap-1"><Star size={11} className="text-ic-gold" /><span className="text-ic-gold font-semibold">{w.popularity}</span><span className="text-ic-muted">Pop</span></div>
        <div className="flex items-center gap-1"><TrendingUp size={11} className="text-purple-400" /><span className="text-purple-400 font-semibold">{w.momentum}</span><span className="text-ic-muted">Momentum</span></div>
        <div className="flex items-center gap-1"><Heart size={11} className="text-red-400" /><span className="text-red-400 font-semibold">{w.merch}</span><span className="text-ic-muted">Merch</span></div>
      </div>

      {/* Finisher */}
      <div className="text-xs text-ic-muted border-t border-ic-border pt-2">
        <span className="text-ic-gold">Finisher:</span> {w.finisher}
      </div>

      {/* Contract */}
      <div className="text-xs text-ic-muted mt-1">
        <span className="text-ic-gold">Salary:</span> ${w.salary.toLocaleString()}/wk · {w.contractType}
      </div>

      {actions && <div className="mt-3 flex gap-2">{actions}</div>}
    </div>
  )
}
