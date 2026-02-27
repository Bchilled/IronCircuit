import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import WrestlerCard from '../components/ui/WrestlerCard'
import { Wrestler, Alignment } from '../types'
import { Search, Filter, UserX, UserPlus } from 'lucide-react'

type SortKey = 'popularity' | 'momentum' | 'salary' | 'name'

export default function RosterPage() {
  const { getPlayerRoster, releaseWrestler, setAlignment, injureWrestler, getPlayerChampionships, wrestlers } = useGameStore()
  const roster = getPlayerRoster()
  const champs = getPlayerChampionships()

  const [search, setSearch] = useState('')
  const [filterAlign, setFilterAlign] = useState<Alignment | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'injured'>('all')
  const [sortBy, setSortBy] = useState<SortKey>('popularity')
  const [selected, setSelected] = useState<Wrestler | null>(null)
  const [confirmRelease, setConfirmRelease] = useState<Wrestler | null>(null)

  const filtered = roster
    .filter(w => {
      const matchSearch = w.name.toLowerCase().includes(search.toLowerCase()) || w.nickname.toLowerCase().includes(search.toLowerCase())
      const matchAlign = filterAlign === 'all' || w.alignment === filterAlign
      const matchStatus = filterStatus === 'all' || w.status === filterStatus
      return matchSearch && matchAlign && matchStatus
    })
    .sort((a, b) => {
      if (sortBy === 'popularity') return b.popularity - a.popularity
      if (sortBy === 'momentum') return b.momentum - a.momentum
      if (sortBy === 'salary') return b.salary - a.salary
      return a.name.localeCompare(b.name)
    })

  const handleRelease = (w: Wrestler) => {
    releaseWrestler(w.id)
    setConfirmRelease(null)
    setSelected(null)
  }

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">ROSTER MANAGEMENT</h1>
          <p className="text-ic-muted text-sm">{roster.length} wrestlers under contract</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ic-muted" />
          <input className="ic-input pl-8" placeholder="Search wrestlers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <select className="ic-select w-32" value={filterAlign} onChange={e => setFilterAlign(e.target.value as any)}>
          <option value="all">All Alignment</option>
          <option value="face">Face</option>
          <option value="heel">Heel</option>
          <option value="tweener">Tweener</option>
        </select>

        <select className="ic-select w-32" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="injured">Injured</option>
        </select>

        <select className="ic-select w-36" value={sortBy} onChange={e => setSortBy(e.target.value as SortKey)}>
          <option value="popularity">Sort: Popularity</option>
          <option value="momentum">Sort: Momentum</option>
          <option value="salary">Sort: Salary</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map(w => {
          const titles = champs.filter(c => c.currentHolderId === w.id)
          return (
            <WrestlerCard
              key={w.id}
              wrestler={w}
              selected={selected?.id === w.id}
              onClick={() => setSelected(selected?.id === w.id ? null : w)}
              actions={
                selected?.id === w.id ? (
                  <div className="flex flex-wrap gap-2 w-full">
                    {/* Alignment toggle */}
                    {w.alignment !== 'face' && (
                      <button className="ic-btn-ghost text-xs py-1 px-2" onClick={() => setAlignment(w.id, 'face')}>Turn Face</button>
                    )}
                    {w.alignment !== 'heel' && (
                      <button className="ic-btn-ghost text-xs py-1 px-2" onClick={() => setAlignment(w.id, 'heel')}>Turn Heel</button>
                    )}
                    {w.alignment !== 'tweener' && (
                      <button className="ic-btn-ghost text-xs py-1 px-2" onClick={() => setAlignment(w.id, 'tweener')}>Tweener</button>
                    )}
                    {w.status === 'active' && (
                      <button
                        className="text-xs py-1 px-2 rounded border border-orange-700 text-orange-400 hover:bg-orange-900/30"
                        onClick={() => { injureWrestler(w.id, Math.ceil(Math.random() * 4) + 1) }}
                      >
                        Simulate Injury
                      </button>
                    )}
                    <button
                      className="ic-btn text-xs py-1 px-2 border border-red-800 text-red-400 hover:bg-red-900/30"
                      onClick={() => setConfirmRelease(w)}
                    >
                      <UserX size={12} className="inline mr-1" /> Release
                    </button>
                  </div>
                ) : undefined
              }
            />
          )
        })}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-12 text-ic-muted">
            No wrestlers match your filters.
          </div>
        )}
      </div>

      {/* Confirm release dialog */}
      {confirmRelease && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setConfirmRelease(null)}>
          <div className="ic-card p-6 w-96" onClick={e => e.stopPropagation()}>
            <h3 className="ic-heading text-ic-red text-xl mb-2">RELEASE WRESTLER</h3>
            <p className="text-ic-text text-sm mb-4">
              Are you sure you want to release <strong>{confirmRelease.name}</strong>?
              They will become a free agent.
            </p>
            <div className="flex gap-3">
              <button className="ic-btn-ghost flex-1" onClick={() => setConfirmRelease(null)}>Cancel</button>
              <button className="ic-btn-red flex-1" onClick={() => handleRelease(confirmRelease)}>Release</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
