import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Storyline, StorylineType, StorylineStatus } from '../types'
import { Plus, BookOpen, Flame, CheckCircle, XCircle, Pause } from 'lucide-react'

export default function StorylinesPage() {
  const { storylines, getPlayerRoster, getPlayerChampionships, createStoryline, addBeat, completeStoryline, updateStorylineHeat, playerPromotionId, currentDate } = useGameStore()
  const roster = getPlayerRoster()
  const champs = getPlayerChampionships()
  const playerStorylines = storylines.filter(s => s.promotionId === playerPromotionId)

  const [showCreate, setShowCreate] = useState(false)
  const [selected, setSelected] = useState<Storyline | null>(null)
  const [filterStatus, setFilterStatus] = useState<StorylineStatus | 'all'>('active')

  // Form
  const [title, setTitle] = useState('')
  const [type, setType] = useState<StorylineType>('feud')
  const [desc, setDesc] = useState('')
  const [participants, setParticipants] = useState<string[]>([])
  const [titleId, setTitleId] = useState('')

  // Beat form
  const [beatDesc, setBeatDesc] = useState('')
  const [beatType, setBeatType] = useState<'promo' | 'match' | 'segment' | 'angle'>('promo')

  const STORY_TYPES: StorylineType[] = ['title', 'feud', 'faction', 'comedy', 'mystery', 'redemption', 'betrayal']

  const filtered = playerStorylines.filter(s => filterStatus === 'all' || s.status === filterStatus)

  const handleCreate = () => {
    createStoryline({
      title: title || 'New Storyline',
      type,
      status: 'active',
      participantIds: participants,
      startDate: currentDate,
      heat: 40,
      description: desc,
      promotionId: playerPromotionId,
      titleId: titleId || undefined
    })
    setShowCreate(false)
    setTitle(''); setDesc(''); setParticipants([]); setTitleId('')
  }

  const handleAddBeat = () => {
    if (!selected || !beatDesc) return
    addBeat(selected.id, {
      description: beatDesc,
      date: currentDate,
      type: beatType,
      isCompleted: false
    })
    setBeatDesc('')
    // refresh
    setSelected(useGameStore.getState().storylines.find(s => s.id === selected.id) ?? null)
  }

  const statusColor = (s: StorylineStatus) => {
    const map: Record<StorylineStatus, string> = {
      active: 'text-green-400 border-green-700 bg-green-900/30',
      completed: 'text-blue-400 border-blue-700 bg-blue-900/30',
      paused: 'text-yellow-400 border-yellow-700 bg-yellow-900/30',
      cancelled: 'text-red-400 border-red-700 bg-red-900/30'
    }
    return map[s]
  }

  const heatColor = (h: number) => h >= 80 ? 'text-red-400' : h >= 60 ? 'text-orange-400' : h >= 40 ? 'text-yellow-400' : 'text-ic-muted'

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">STORYLINE BOOKING</h1>
          <p className="text-ic-muted text-sm">{playerStorylines.filter(s => s.status === 'active').length} active storylines</p>
        </div>
        <button className="ic-btn-gold flex items-center gap-2" onClick={() => setShowCreate(true)}>
          <Plus size={14} /> New Storyline
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'active', 'completed', 'paused', 'cancelled'] as const).map(f => (
          <button key={f} onClick={() => setFilterStatus(f)}
            className={`text-xs px-3 py-1.5 rounded border transition-colors ${
              filterStatus === f ? 'border-ic-gold text-ic-gold' : 'border-ic-border text-ic-muted hover:border-ic-gold/50'
            }`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Storyline list */}
        <div className="col-span-2 space-y-2">
          {filtered.map(s => {
            const involvedNames = s.participantIds.map(id => roster.find(w => w.id === id)?.name ?? id)
            return (
              <div
                key={s.id}
                onClick={() => setSelected(selected?.id === s.id ? null : s)}
                className={`ic-card p-3 cursor-pointer transition-all hover:border-ic-gold/50 ${selected?.id === s.id ? 'border-ic-gold' : ''}`}
              >
                <div className="flex items-start justify-between mb-1">
                  <h3 className="text-ic-text font-semibold text-sm">{s.title}</h3>
                  <span className={`text-xs px-1.5 py-0.5 rounded border ${statusColor(s.status)}`}>
                    {s.status}
                  </span>
                </div>
                <p className="text-ic-muted text-xs">{s.type} · {s.participantIds.length} participants</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Flame size={11} className={heatColor(s.heat)} />
                  <span className={`text-xs ${heatColor(s.heat)}`}>Heat: {s.heat}</span>
                  <span className="text-ic-muted text-xs ml-auto">{s.beats.length} beats</span>
                </div>
                <p className="text-ic-muted text-xs mt-1 truncate">{involvedNames.join(' vs ')}</p>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div className="text-center py-8">
              <BookOpen size={32} className="text-ic-muted mx-auto mb-2" />
              <p className="text-ic-muted text-sm">No {filterStatus !== 'all' ? filterStatus : ''} storylines.</p>
            </div>
          )}
        </div>

        {/* Detail panel */}
        <div className="col-span-3">
          {selected ? (
            <div className="ic-card p-4 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="ic-heading text-ic-gold text-xl">{selected.title}</h2>
                  <p className="text-ic-muted text-xs capitalize">{selected.type} · Started {selected.startDate}</p>
                </div>
                <div className="flex gap-2">
                  <button className="text-xs py-1 px-2 rounded border border-ic-border text-ic-muted hover:text-ic-gold hover:border-ic-gold/50"
                    onClick={() => updateStorylineHeat(selected.id, 10)}>
                    +Heat
                  </button>
                  <button className="text-xs py-1 px-2 rounded border border-ic-border text-ic-muted hover:text-ic-gold hover:border-ic-gold/50"
                    onClick={() => updateStorylineHeat(selected.id, -10)}>
                    -Heat
                  </button>
                  {selected.status === 'active' && (
                    <button className="ic-btn-ghost text-xs" onClick={() => { completeStoryline(selected.id); setSelected(null) }}>
                      Complete
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 rounded bg-ic-bg border border-ic-border">
                <div className="flex items-center gap-3 text-sm">
                  <Flame size={14} className={heatColor(selected.heat)} />
                  <div className="flex-1 h-2 bg-ic-border rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${selected.heat}%`, background: selected.heat >= 80 ? '#ef4444' : selected.heat >= 60 ? '#f97316' : '#f59e0b' }} />
                  </div>
                  <span className={`font-bold ${heatColor(selected.heat)}`}>{selected.heat}/100</span>
                </div>
              </div>

              <div>
                <p className="text-ic-muted text-xs ic-label">Description</p>
                <p className="text-ic-text text-sm">{selected.description || '—'}</p>
              </div>

              <div>
                <p className="ic-label">Participants</p>
                <div className="flex flex-wrap gap-2">
                  {selected.participantIds.map(id => {
                    const w = roster.find(w => w.id === id)
                    if (!w) return null
                    return (
                      <span key={id} className={`text-xs px-2 py-1 rounded-full ${w.alignment === 'face' ? 'bg-blue-900/40 text-blue-300' : w.alignment === 'heel' ? 'bg-red-900/40 text-red-300' : 'bg-yellow-900/40 text-yellow-300'}`}>
                        {w.name}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Beats */}
              <div>
                <p className="ic-label">Story Beats</p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto scroll-area mb-2">
                  {selected.beats.map((b, i) => (
                    <div key={b.id} className={`flex items-start gap-2 text-xs p-2 rounded border ${b.isCompleted ? 'border-green-800/40 bg-green-900/10 text-green-400' : 'border-ic-border text-ic-text'}`}>
                      <span className="text-ic-muted shrink-0">{i + 1}.</span>
                      <span className="text-xs px-1.5 rounded border border-ic-border text-ic-muted shrink-0">{b.type}</span>
                      <span>{b.description}</span>
                    </div>
                  ))}
                  {selected.beats.length === 0 && <p className="text-ic-muted text-xs">No beats yet.</p>}
                </div>
                {selected.status === 'active' && (
                  <div className="flex gap-2">
                    <select className="ic-select w-28 text-xs" value={beatType} onChange={e => setBeatType(e.target.value as any)}>
                      <option value="promo">Promo</option>
                      <option value="match">Match</option>
                      <option value="segment">Segment</option>
                      <option value="angle">Angle</option>
                    </select>
                    <input className="ic-input flex-1 text-xs" placeholder="Beat description..." value={beatDesc} onChange={e => setBeatDesc(e.target.value)} />
                    <button className="ic-btn-gold text-xs px-3" onClick={handleAddBeat}>Add</button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="ic-card p-8 text-center">
              <BookOpen size={40} className="text-ic-muted mx-auto mb-3" />
              <p className="text-ic-muted">Select a storyline to manage it</p>
            </div>
          )}
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setShowCreate(false)}>
          <div className="ic-card w-[560px] p-6" onClick={e => e.stopPropagation()}>
            <h2 className="ic-heading text-ic-gold text-xl mb-4">NEW STORYLINE</h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ic-label">Title</label>
                  <input className="ic-input" placeholder="e.g. The Rivalry" value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                <div>
                  <label className="ic-label">Type</label>
                  <select className="ic-select" value={type} onChange={e => setType(e.target.value as StorylineType)}>
                    {STORY_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="ic-label">Description</label>
                <textarea className="ic-input min-h-16 resize-none" placeholder="Describe the storyline..." value={desc} onChange={e => setDesc(e.target.value)} />
              </div>
              <div>
                <label className="ic-label">Title Involved (optional)</label>
                <select className="ic-select" value={titleId} onChange={e => setTitleId(e.target.value)}>
                  <option value="">— None —</option>
                  {champs.filter(c => c.isActive).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="ic-label">Participants ({participants.length} selected)</label>
                <div className="grid grid-cols-4 gap-1 max-h-36 overflow-y-auto scroll-area">
                  {roster.map(w => {
                    const sel = participants.includes(w.id)
                    return (
                      <button key={w.id}
                        onClick={() => setParticipants(prev => sel ? prev.filter(x => x !== w.id) : [...prev, w.id])}
                        className={`text-xs p-1.5 rounded border text-left transition-colors ${sel ? 'border-ic-gold bg-ic-gold/10 text-ic-gold' : 'border-ic-border text-ic-muted hover:border-ic-gold/50'}`}
                      >
                        {w.name}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button className="ic-btn-ghost flex-1" onClick={() => setShowCreate(false)}>Cancel</button>
                <button className="ic-btn-gold flex-1" onClick={handleCreate}>Create Storyline</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
