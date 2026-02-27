import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../../store/gameStore'
import { ALL_WRESTLERS } from '../../data/wrestlers'
import { Wrestler, Territory } from '../../types'
import { Trophy, Star, Zap, Users, CheckCircle2, Circle, ChevronRight } from 'lucide-react'

type Step = 'brand' | 'draft' | 'review'

const TERRITORIES: Territory[] = ['US', 'UK', 'Japan', 'Mexico', 'Canada', 'Australia', 'Global']
const COLORS = ['#c9a227','#d32f2f','#1565c0','#2e7d32','#6a1b9a','#e65100','#0097a7','#37474f','#f06292','#ffffff']

export default function NewGameSetup() {
  const startNewGame = useGameStore(s => s.startNewGame)
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>('brand')
  const [promoName, setPromoName] = useState('')
  const [abbr, setAbbr] = useState('')
  const [territory, setTerritory] = useState<Territory>('US')
  const [showName, setShowName] = useState('')
  const [primaryColor, setPrimary] = useState('#c9a227')
  const [secondaryColor, setSecondary] = useState('#d32f2f')
  const [draftedIds, setDraftedIds] = useState<string[]>([])
  const [filter, setFilter] = useState<'all' | 'face' | 'heel' | 'women'>('all')

  const MAX_DRAFT = 16

  const filteredWrestlers = ALL_WRESTLERS.filter(w => {
    if (filter === 'face') return w.alignment === 'face' || w.alignment === 'tweener'
    if (filter === 'heel') return w.alignment === 'heel' || w.alignment === 'tweener'
    if (filter === 'women') return ['w017','w018','w019','w020','w021','w022','w023','w024','w029'].includes(w.id)
    return true
  })

  const toggleDraft = (id: string) => {
    if (draftedIds.includes(id)) {
      setDraftedIds(prev => prev.filter(x => x !== id))
    } else if (draftedIds.length < MAX_DRAFT) {
      setDraftedIds(prev => [...prev, id])
    }
  }

  const handleStart = () => {
    startNewGame({
      promotionName: promoName || 'Iron Circuit Wrestling',
      abbreviation: abbr || 'ICW',
      territory,
      primaryColor,
      secondaryColor,
      weeklyShowName: showName || `${abbr || 'ICW'} Weekly`,
      draftedWrestlerIds: draftedIds.length > 0 ? draftedIds : ALL_WRESTLERS.slice(0, 12).map(w => w.id)
    })
    navigate('/dashboard')
  }

  return (
    <div className="h-screen bg-ic-dark flex flex-col items-center justify-center relative overflow-hidden">
      {/* BG accent */}
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, #c9a227 0%, transparent 70%)' }} />

      <div className="w-full max-w-4xl px-6 fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="ic-heading text-6xl text-ic-gold tracking-widest mb-1">IRON CIRCUIT</h1>
          <p className="text-ic-muted text-sm tracking-widest uppercase">Pro Wrestling Promotion Manager</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {(['brand', 'draft', 'review'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 text-sm ${step === s ? 'text-ic-gold' : s < step ? 'text-green-400' : 'text-ic-muted'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                  step === s ? 'border-ic-gold bg-ic-gold/20 text-ic-gold' :
                  s < step ? 'border-green-500 bg-green-500/20 text-green-400' :
                  'border-ic-border text-ic-muted'
                }`}>
                  {i + 1}
                </div>
                <span className="hidden sm:block capitalize">{s === 'brand' ? 'Your Brand' : s === 'draft' ? 'Draft Roster' : 'Confirm'}</span>
              </div>
              {i < 2 && <ChevronRight size={14} className="text-ic-border" />}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="ic-card p-6">
          {step === 'brand' && (
            <BrandStep
              promoName={promoName} setPromoName={setPromoName}
              abbr={abbr} setAbbr={setAbbr}
              territory={territory} setTerritory={setTerritory}
              showName={showName} setShowName={setShowName}
              primaryColor={primaryColor} setPrimary={setPrimary}
              secondaryColor={secondaryColor} setSecondary={setSecondary}
            />
          )}
          {step === 'draft' && (
            <DraftStep
              filteredWrestlers={filteredWrestlers}
              draftedIds={draftedIds}
              toggleDraft={toggleDraft}
              filter={filter}
              setFilter={setFilter}
              max={MAX_DRAFT}
            />
          )}
          {step === 'review' && (
            <ReviewStep
              promoName={promoName || 'Iron Circuit Wrestling'}
              abbr={abbr || 'ICW'}
              territory={territory}
              showName={showName || `${abbr || 'ICW'} Weekly`}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              draftedIds={draftedIds}
            />
          )}
        </div>

        {/* Nav buttons */}
        <div className="flex justify-between mt-4">
          {step !== 'brand' ? (
            <button className="ic-btn-ghost" onClick={() => setStep(step === 'review' ? 'draft' : 'brand')}>← Back</button>
          ) : <div />}

          {step !== 'review' ? (
            <button
              className="ic-btn-gold"
              onClick={() => setStep(step === 'brand' ? 'draft' : 'review')}
            >
              {step === 'brand' ? 'Draft Roster →' : 'Review →'}
            </button>
          ) : (
            <button className="ic-btn-gold text-base px-8 py-3 pulse-gold" onClick={handleStart}>
              Start Promotion ⚡
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function BrandStep({ promoName, setPromoName, abbr, setAbbr, territory, setTerritory, showName, setShowName, primaryColor, setPrimary, secondaryColor, setSecondary }: any) {
  const COLORS = ['#c9a227','#d32f2f','#1565c0','#2e7d32','#6a1b9a','#e65100','#0097a7','#37474f']
  const TERRITORIES: Territory[] = ['US', 'UK', 'Japan', 'Mexico', 'Canada', 'Australia', 'Global']
  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="space-y-4">
        <div>
          <label className="ic-label">Promotion Name</label>
          <input className="ic-input" placeholder="e.g. Iron Circuit Wrestling" value={promoName} onChange={e => setPromoName(e.target.value)} />
        </div>
        <div>
          <label className="ic-label">Abbreviation</label>
          <input className="ic-input" placeholder="e.g. ICW" maxLength={5} value={abbr} onChange={e => setAbbr(e.target.value.toUpperCase())} />
        </div>
        <div>
          <label className="ic-label">Territory</label>
          <select className="ic-select" value={territory} onChange={e => setTerritory(e.target.value as Territory)}>
            {TERRITORIES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="ic-label">Weekly Show Name</label>
          <input className="ic-input" placeholder="e.g. ICW Monday Mayhem" value={showName} onChange={e => setShowName(e.target.value)} />
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <label className="ic-label">Primary Color</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {COLORS.map(c => (
              <button
                key={c}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${primaryColor === c ? 'border-white scale-110' : 'border-transparent'}`}
                style={{ background: c }}
                onClick={() => setPrimary(c)}
              />
            ))}
          </div>
        </div>
        <div>
          <label className="ic-label">Secondary Color</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {COLORS.map(c => (
              <button
                key={c}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${secondaryColor === c ? 'border-white scale-110' : 'border-transparent'}`}
                style={{ background: c }}
                onClick={() => setSecondary(c)}
              />
            ))}
          </div>
        </div>
        {/* Preview */}
        <div className="mt-4 p-4 rounded-lg border border-ic-border text-center"
          style={{ background: `linear-gradient(135deg, ${primaryColor}22, ${secondaryColor}22)` }}>
          <div className="ic-heading text-2xl" style={{ color: primaryColor }}>
            {(abbr || 'ICW')}
          </div>
          <div className="text-ic-muted text-sm">{promoName || 'Your Promotion'}</div>
        </div>
      </div>
    </div>
  )
}

function DraftStep({ filteredWrestlers, draftedIds, toggleDraft, filter, setFilter, max }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-ic-text font-semibold">Draft your starting roster ({draftedIds.length}/{max})</h3>
        <div className="flex gap-2">
          {(['all','face','heel','women'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1 rounded border transition-colors ${
                filter === f ? 'border-ic-gold text-ic-gold' : 'border-ic-border text-ic-muted hover:border-ic-gold/50'
              }`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2 max-h-80 overflow-y-auto scroll-area pr-1">
        {filteredWrestlers.map((w: Wrestler) => {
          const drafted = draftedIds.includes(w.id)
          return (
            <button
              key={w.id}
              onClick={() => toggleDraft(w.id)}
              className={`p-2 rounded border text-left transition-all ${
                drafted
                  ? 'border-ic-gold bg-ic-gold/10 text-ic-gold'
                  : 'border-ic-border hover:border-ic-gold/50 text-ic-text'
              } ${!drafted && draftedIds.length >= max ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs ${w.alignment === 'face' ? 'text-blue-400' : w.alignment === 'heel' ? 'text-red-400' : 'text-yellow-400'}`}>
                  {w.alignment.toUpperCase()}
                </span>
                {drafted ? <CheckCircle2 size={12} className="text-ic-gold" /> : <Circle size={12} className="text-ic-border" />}
              </div>
              <div className="text-xs font-semibold truncate">{w.name}</div>
              <div className="text-ic-muted text-xs truncate">{w.nickname}</div>
              <div className="flex items-center gap-1 mt-1">
                <Star size={10} className="text-ic-gold" />
                <span className="text-xs text-ic-muted">{w.popularity}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ReviewStep({ promoName, abbr, territory, showName, primaryColor, secondaryColor, draftedIds }: any) {
  const drafted = ALL_WRESTLERS.filter(w => draftedIds.includes(w.id))
  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <h3 className="text-ic-gold ic-heading text-xl mb-3">Your Promotion</h3>
        <div className="space-y-2 text-sm">
          <Row label="Name" value={promoName} />
          <Row label="Abbreviation" value={abbr} />
          <Row label="Territory" value={territory} />
          <Row label="Weekly Show" value={showName} />
          <Row label="Starting Budget" value="$750,000" />
          <div className="flex gap-2 mt-2">
            <div className="w-6 h-6 rounded" style={{ background: primaryColor }} />
            <div className="w-6 h-6 rounded" style={{ background: secondaryColor }} />
          </div>
        </div>

        <div className="mt-4 p-3 rounded bg-ic-bg border border-ic-border text-xs text-ic-muted">
          <p className="text-ic-gold font-semibold mb-1">Starting Package:</p>
          <p>• 3 Championships (World, Tag, Women's)</p>
          <p>• 1 weekly show booked</p>
          <p>• 1 PPV in 4 weeks</p>
          <p>• 3 rival promotions</p>
        </div>
      </div>
      <div>
        <h3 className="text-ic-gold ic-heading text-xl mb-3">Drafted Roster ({drafted.length})</h3>
        <div className="max-h-72 overflow-y-auto scroll-area space-y-1">
          {drafted.length === 0 ? (
            <p className="text-ic-muted text-sm">No wrestlers drafted — 12 will be auto-selected.</p>
          ) : drafted.map(w => (
            <div key={w.id} className="flex items-center justify-between text-xs py-1 border-b border-ic-border/50">
              <span className="text-ic-text">{w.name}</span>
              <div className="flex items-center gap-2">
                <span className={w.alignment === 'face' ? 'text-blue-400' : w.alignment === 'heel' ? 'text-red-400' : 'text-yellow-400'}>
                  {w.alignment}
                </span>
                <span className="text-ic-muted">${(w.salary / 1000).toFixed(0)}K/wk</span>
              </div>
            </div>
          ))}
        </div>
        <p className="text-ic-muted text-xs mt-2">
          Weekly payroll: ${drafted.reduce((s, w) => s + w.salary, 0).toLocaleString()}
        </p>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-ic-muted">{label}</span>
      <span className="text-ic-text font-medium">{value}</span>
    </div>
  )
}
