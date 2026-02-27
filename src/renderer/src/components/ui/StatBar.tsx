interface StatBarProps {
  label: string
  value: number
  max?: number
  color?: string
}

export default function StatBar({ label, value, max = 100, color = '#c9a227' }: StatBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="flex items-center gap-2">
      <span className="text-ic-muted text-xs w-16 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-ic-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs text-ic-text w-7 text-right">{value}</span>
    </div>
  )
}
