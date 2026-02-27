import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Championship } from '../types'
import { Trophy, Plus, Crown, History, Trash2 } from 'lucide-react'

export default function ChampionshipsPage() {
  const { getPlayerChampionships, getPlayerRoster, createChampionship, awardTitle, vacateTitle, retireChampionship, playerPromotionId, currentDate } = useGameStore()
  const champs = getPlayerChampionships()
  const roster = getPlayerRoster().filter(w => w.status === 'active')

  const [showCreate, setShowCreate] = useState(false)
  const [selected, setSelected] = useState<Championship | null>(null)
  const [awardTo, setAwardTo] = useState('')
  const [showHistory, setShowHistory] = useState(false)

  // Create form
  const [newName, setNewName] = useState('')
  const [newShort, setNewShort] = useState('')
  const [newType, setNewType] = useState<'singles' | 'tag' | 'specialty'>('singles')
  const [newWeight, setNewWeight] = useState<Championship['weight']>('heavyweight')
  const [newBase, setNewBase] = useState('#c9a227')
  const [newPlate, setNewPlate] = useState('#f5d060')
  const [newStrap, setNewStrap] = useState('#8B0000')

  const STRAP_COLORS = ['#8B0000','#1a237e','#1b5e20','#4a148c','#000000','#37474f','#bf360c']
  const PLATE_COLORS = ['#f5d060','#e8e8e8','#c0c0c0','#cd7f32','#b8860b']

  const handleCreate = () => {
    createChampionship({
      name: newName || 'New Championship',
      shortName: newShort || 'Title',
      prestige: 60,
      currentHolderId: null,
      history: [],
      type: newType,
      weight: newWeight,
      promotionId: playerPromotionId,
      design: { baseColor: newBase, plateColor: newPlate, strapColor: newStrap },
      createdDate: currentDate,
      isActive: true
    })
    setShowCreate(false)
    setNewName(''); setNewShort('')
  }

  const handleAward = () => {
    if (!selected || !awardTo) return
    awardTitle(selected.id, awardTo)
    setAwardTo('')
    const updated = useGameStore.getState().championships.find(c => c.id === selected.id)
    setSelected(updated ?? null)
  }

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">CHAMPIONSHIPS</h1>
          <p className="text-ic-muted text-sm">{champs.filter(c => c.isActive).length} active championships</p>
        </div>
        <button className="ic-btn-gold flex items-center gap-2" onClick={() => setShowCreate(true)}>
          <Plus size={14} /> Create Belt
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {champs.filter(c => c.isActive).map(c => {
          const holder = roster.find(w => w.id === c.currentHolderId) ?? useGameStore.getState().wrestlers.find(w => w.id === c.currentHolderId)
          return (
            <div
              key={c.id}
              onClick={() => { setSelected(selected?.id === c.id ? null : c); setShowHistory(false) }}
              className={`ic-card p-4 cursor-pointer transition-all hover:border-ic-gold/50 ${selected?.id === c.id ? 'border-ic-gold gold-glow' : ''}`}
            >
              {/* Belt visual */}
              <div className="flex justify-center mb-3">
                <BeltVisual design={c.design} />
              </div>
              <h3 className="ic-heading text-ic-gold text-center text-lg tracking-wide">{c.name}</h3>
              <p className="text-ic-muted text-xs text-center mb-2">{c.weight} · {c.type}</p>
              <div className="border-t border-ic-border pt-2 text-center">
                {holder ? (
                  <div>
                    <Crown size={14} className="text-ic-gold mx-auto mb-1" />
                    <p className="text-ic-text font-semibold">{holder.name}</p>
                    <p className="text-ic-muted text-xs">{c.history[c.history.length - 1]?.defenses ?? 0} defenses</p>
                  </div>
                ) : (
                  <p className="text-ic-red font-semibold text-sm">VACANT</p>
                )}
              </div>
              <div className="flex justify-center mt-2">
                <span className="text-xs text-ic-muted">Prestige: {c.prestige}</span>
              </div>
            </div>
          )
        })}
        {champs.filter(c => c.isActive).length === 0 && (
          <div className="col-span-3 text-center py-12">
            <Trophy size={40} className="text-ic-muted mx-auto mb-3" />
            <p className="text-ic-muted">No active championships. Create your first belt!</p>
          </div>
        )}
      </div>

      {/* Selected championship detail */}
      {selected && (
        <div className="ic-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="ic-heading text-ic-gold text-xl">{selected.name}</h2>
            <div className="flex gap-2">
              <button className="ic-btn-ghost text-xs flex items-center gap-1" onClick={() => setShowHistory(!showHistory)}>
                <History size={12} /> History
              </button>
              {selected.currentHolderId && (
                <button className="ic-btn-ghost text-xs" onClick={() => { vacateTitle(selected.id); setSelected(useGameStore.getState().championships.find(c => c.id === selected.id) ?? null) }}>
                  Vacate
                </button>
              )}
              <button className="text-xs py-1 px-2 rounded border border-red-800 text-red-400 hover:bg-red-900/30" onClick={() => { retireChampionship(selected.id); setSelected(null) }}>
                Retire Belt
              </button>
            </div>
          </div>

          {showHistory ? (
            <div>
              <h3 className="text-ic-text font-semibold text-sm mb-2">Championship History ({selected.history.length} reigns)</h3>
              <div className="space-y-1 max-h-60 overflow-y-auto scroll-area">
                {[...selected.history].reverse().map((h, i) => (
                  <div key={i} className="flex items-center justify-between text-xs p-2 rounded bg-ic-bg border border-ic-border">
                    <span className="text-ic-text font-medium">{h.wrestlerName}</span>
                    <div className="flex gap-3 text-ic-muted">
                      <span>{h.wonDate}</span>
                      {h.lostDate ? <span>→ {h.lostDate}</span> : <span className="text-ic-gold">Current</span>}
                      <span>{h.defenses}def</span>
                    </div>
                  </div>
                ))}
                {selected.history.length === 0 && <p className="text-ic-muted text-sm">No title history yet.</p>}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-ic-text font-semibold text-sm mb-2">Award Championship</h3>
              <div className="flex gap-3">
                <select className="ic-select flex-1" value={awardTo} onChange={e => setAwardTo(e.target.value)}>
                  <option value="">Select Wrestler...</option>
                  {roster.map(w => <option key={w.id} value={w.id}>{w.name} (Pop {w.popularity})</option>)}
                </select>
                <button className="ic-btn-gold" onClick={handleAward} disabled={!awardTo}>Award Title</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setShowCreate(false)}>
          <div className="ic-card w-[520px] p-6" onClick={e => e.stopPropagation()}>
            <h2 className="ic-heading text-ic-gold text-xl mb-4">CREATE NEW BELT</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="ic-label">Belt Name</label>
                  <input className="ic-input" placeholder="e.g. Ironclad Championship" value={newName} onChange={e => setNewName(e.target.value)} />
                </div>
                <div>
                  <label className="ic-label">Short Name</label>
                  <input className="ic-input" placeholder="e.g. World Title" value={newShort} onChange={e => setNewShort(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="ic-label">Type</label>
                    <select className="ic-select" value={newType} onChange={e => setNewType(e.target.value as any)}>
                      <option value="singles">Singles</option>
                      <option value="tag">Tag Team</option>
                      <option value="specialty">Specialty</option>
                    </select>
                  </div>
                  <div>
                    <label className="ic-label">Weight Class</label>
                    <select className="ic-select" value={newWeight} onChange={e => setNewWeight(e.target.value as any)}>
                      <option value="heavyweight">Heavyweight</option>
                      <option value="middleweight">Middleweight</option>
                      <option value="cruiserweight">Cruiserweight</option>
                      <option value="womens">Women's</option>
                      <option value="universal">Universal</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="ic-label">Base Color</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {['#c9a227','#e8e8e8','#cd7f32','#b8860b'].map(c => (
                      <button key={c} onClick={() => setNewBase(c)}
                        className={`w-7 h-7 rounded border-2 ${newBase === c ? 'border-white' : 'border-transparent'}`}
                        style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="ic-label">Plate Color</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {PLATE_COLORS.map(c => (
                      <button key={c} onClick={() => setNewPlate(c)}
                        className={`w-7 h-7 rounded border-2 ${newPlate === c ? 'border-white' : 'border-transparent'}`}
                        style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="ic-label">Strap Color</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {STRAP_COLORS.map(c => (
                      <button key={c} onClick={() => setNewStrap(c)}
                        className={`w-7 h-7 rounded border-2 ${newStrap === c ? 'border-white' : 'border-transparent'}`}
                        style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div className="p-3 rounded bg-ic-bg border border-ic-border text-center">
                  <BeltVisual design={{ baseColor: newBase, plateColor: newPlate, strapColor: newStrap }} />
                  <p className="text-ic-muted text-xs mt-2">Preview</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="ic-btn-ghost flex-1" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="ic-btn-gold flex-1" onClick={handleCreate}>Create Championship</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function BeltVisual({ design }: { design: { baseColor: string; plateColor: string; strapColor: string } }) {
  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Strap */}
      <div className="w-20 h-6 rounded-full" style={{ background: design.strapColor }} />
      {/* Main plate */}
      <div className="absolute w-10 h-10 rounded-lg border-2 flex items-center justify-center"
        style={{ background: design.baseColor, borderColor: design.plateColor }}>
        <div className="w-5 h-5 rounded" style={{ background: design.plateColor, opacity: 0.8 }} />
      </div>
    </div>
  )
}
