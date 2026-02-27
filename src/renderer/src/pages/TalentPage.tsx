import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Wrestler } from '../types'
import WrestlerCard from '../components/ui/WrestlerCard'
import { UserSearch, Zap, DollarSign, AlertCircle, CheckCircle, XCircle } from 'lucide-react'

type TalentTab = 'free-agents' | 'rivals' | 'poach'

export default function TalentPage() {
  const { wrestlers, promotions, getPlayerRoster, signWrestler, poachWrestler, playerPromotionId, getPlayerBalance } = useGameStore()
  const roster = getPlayerRoster()
  const balance = getPlayerBalance()

  const [tab, setTab] = useState<TalentTab>('free-agents')
  const [poachTarget, setPoachTarget] = useState<Wrestler | null>(null)
  const [offerMultiplier, setOfferMultiplier] = useState(1.5)
  const [poachResult, setPoachResult] = useState<{ success: boolean; message: string } | null>(null)
  const [signTarget, setSignTarget] = useState<Wrestler | null>(null)
  const [offerSalary, setOfferSalary] = useState(0)

  const freeAgents = wrestlers.filter(w => !w.promotionId && w.status !== 'retired')
  const rivalWrestlers = wrestlers.filter(w => w.promotionId && w.promotionId !== playerPromotionId)
  const rivals = promotions.filter(p => !p.isPlayerControlled)

  const handleSign = (w: Wrestler) => {
    signWrestler(w.id, offerSalary || w.salary, w.contractType)
    setSignTarget(null)
    setOfferSalary(0)
  }

  const handlePoach = () => {
    if (!poachTarget) return
    const result = poachWrestler(poachTarget.id, offerMultiplier)
    setPoachResult(result)
    if (result.success) {
      setPoachTarget(null)
    }
  }

  const poachCost = poachTarget ? Math.round(poachTarget.salary * offerMultiplier * 52 * 0.2) : 0
  const successChance = poachTarget ? Math.min(90, Math.round((offerMultiplier * 0.3 + poachTarget.popularity / 200) * 100)) : 0

  return (
    <div className="space-y-4 fade-in">
      <div>
        <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">TALENT ACQUISITION</h1>
        <p className="text-ic-muted text-sm">
          {freeAgents.length} free agents · Balance: ${balance.toLocaleString()}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-ic-border">
        {(['free-agents', 'rivals', 'poach'] as TalentTab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm border-b-2 transition-colors ${
              tab === t ? 'border-ic-gold text-ic-gold' : 'border-transparent text-ic-muted hover:text-ic-text'
            }`}
          >
            {t === 'free-agents' ? 'Free Agents' : t === 'rivals' ? 'Rival Rosters' : 'Poach & Bribe'}
          </button>
        ))}
      </div>

      {/* Free agents tab */}
      {tab === 'free-agents' && (
        <div>
          <p className="text-ic-muted text-sm mb-4">
            {freeAgents.length} wrestlers available. Click to make an offer.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {freeAgents.map(w => (
              <WrestlerCard
                key={w.id}
                wrestler={w}
                compact
                onClick={() => { setSignTarget(w); setOfferSalary(w.salary) }}
                selected={signTarget?.id === w.id}
              />
            ))}
            {freeAgents.length === 0 && (
              <div className="col-span-3 text-center py-8 text-ic-muted">
                No free agents available right now.
              </div>
            )}
          </div>
          {signTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setSignTarget(null)}>
              <div className="ic-card w-96 p-6" onClick={e => e.stopPropagation()}>
                <h2 className="ic-heading text-ic-gold text-xl mb-1">SIGN {signTarget.name.toUpperCase()}</h2>
                <p className="text-ic-muted text-sm mb-4">{signTarget.nickname} · Pop {signTarget.popularity}</p>
                <div className="space-y-3">
                  <div>
                    <label className="ic-label">Weekly Salary Offer ($)</label>
                    <input className="ic-input" type="number" min={1000} value={offerSalary} onChange={e => setOfferSalary(Number(e.target.value))} />
                    <p className="text-ic-muted text-xs mt-1">Market rate: ~${signTarget.salary.toLocaleString()}/wk</p>
                  </div>
                  <div className="p-2 rounded bg-ic-bg border border-ic-border text-xs">
                    <p>Annual cost: <span className="text-ic-gold">${(offerSalary * 52).toLocaleString()}</span></p>
                    <p>Signing bonus: <span className="text-red-400">-${(offerSalary * 52 * 0.1).toLocaleString()}</span></p>
                  </div>
                  <div className="flex gap-3">
                    <button className="ic-btn-ghost flex-1" onClick={() => setSignTarget(null)}>Cancel</button>
                    <button className="ic-btn-gold flex-1" onClick={() => handleSign(signTarget)}>Make Offer</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rivals tab */}
      {tab === 'rivals' && (
        <div className="space-y-4">
          {rivals.map(rival => {
            const rivalRoster = rivalWrestlers.filter(w => w.promotionId === rival.id)
            return (
              <div key={rival.id} className="ic-card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded text-xs font-black ic-heading flex items-center justify-center"
                    style={{ background: `linear-gradient(135deg, ${rival.primaryColor}, ${rival.secondaryColor})`, color: '#080808' }}>
                    {rival.abbreviation.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-ic-text font-semibold">{rival.name}</p>
                    <p className="text-ic-muted text-xs">Pop {Math.round(rival.popularity)} · {rivalRoster.length} wrestlers</p>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {rivalRoster.slice(0, 10).map(w => (
                    <div key={w.id}
                      onClick={() => { setPoachTarget(w); setTab('poach'); setOfferMultiplier(1.5) }}
                      className="p-2 rounded border border-ic-border hover:border-ic-gold/50 cursor-pointer text-xs transition-colors">
                      <p className="text-ic-text font-medium truncate">{w.name}</p>
                      <p className="text-ic-muted">Pop {w.popularity}</p>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Poach tab */}
      {tab === 'poach' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-4">
            <div className="ic-card p-4">
              <h3 className="text-ic-text font-semibold mb-3">Select Poach Target</h3>
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto scroll-area">
                {rivalWrestlers.map(w => {
                  const rival = rivals.find(r => r.id === w.promotionId)
                  return (
                    <button
                      key={w.id}
                      onClick={() => { setPoachTarget(w); setPoachResult(null) }}
                      className={`text-left p-2 rounded border text-xs transition-colors ${poachTarget?.id === w.id ? 'border-ic-gold bg-ic-gold/10 text-ic-gold' : 'border-ic-border text-ic-muted hover:border-ic-gold/50'}`}
                    >
                      <p className="text-ic-text font-medium">{w.name}</p>
                      <p className="text-ic-muted">{rival?.abbreviation} · Pop {w.popularity}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="ic-card p-4">
            {poachTarget ? (
              <div className="space-y-4">
                <div>
                  <h3 className="ic-heading text-ic-gold text-xl">{poachTarget.name}</h3>
                  <p className="text-ic-muted text-sm">{poachTarget.nickname} · Salary ${poachTarget.salary.toLocaleString()}/wk</p>
                </div>

                <div>
                  <label className="ic-label">Salary Multiplier ({offerMultiplier}x = ${Math.round(poachTarget.salary * offerMultiplier).toLocaleString()}/wk)</label>
                  <input type="range" min={1.0} max={4.0} step={0.1} value={offerMultiplier}
                    onChange={e => { setOfferMultiplier(Number(e.target.value)); setPoachResult(null) }}
                    className="w-full accent-yellow-500" />
                  <div className="flex justify-between text-xs text-ic-muted">
                    <span>1.0x (Low odds)</span><span>4.0x (High odds)</span>
                  </div>
                </div>

                <div className="p-3 rounded bg-ic-bg border border-ic-border text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-ic-muted">Success Chance</span>
                    <span className={successChance >= 60 ? 'text-green-400' : successChance >= 35 ? 'text-yellow-400' : 'text-red-400'}>
                      {successChance}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ic-muted">Signing Bonus</span>
                    <span className="text-red-400">-${poachCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ic-muted">Your Balance</span>
                    <span className={balance >= poachCost ? 'text-green-400' : 'text-red-400'}>${balance.toLocaleString()}</span>
                  </div>
                </div>

                {poachResult && (
                  <div className={`p-3 rounded border flex items-center gap-2 text-sm ${
                    poachResult.success ? 'border-green-700 bg-green-900/20 text-green-400' : 'border-red-700 bg-red-900/20 text-red-400'
                  }`}>
                    {poachResult.success ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    {poachResult.message}
                  </div>
                )}

                <button
                  className="ic-btn-gold w-full flex items-center justify-center gap-2"
                  onClick={handlePoach}
                  disabled={balance < poachCost}
                >
                  <Zap size={14} /> Make Poach Offer
                </button>

                {balance < poachCost && (
                  <p className="text-red-400 text-xs flex items-center gap-1">
                    <AlertCircle size={12} /> Insufficient funds for signing bonus
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <UserSearch size={40} className="text-ic-muted mx-auto mb-3" />
                <p className="text-ic-muted">Select a wrestler to poach from rivals</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
