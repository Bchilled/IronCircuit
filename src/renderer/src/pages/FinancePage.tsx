import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { DollarSign, TrendingUp, TrendingDown, Plus } from 'lucide-react'

export default function FinancePage() {
  const { finances, getPlayerBalance, getWeeklyExpenses, getPlayerRoster, addTransaction, currentDate } = useGameStore()
  const balance = getPlayerBalance()
  const weeklyExpenses = getWeeklyExpenses()
  const roster = getPlayerRoster()

  const [showAdd, setShowAdd] = useState(false)
  const [txType, setTxType] = useState<'income' | 'expense'>('income')
  const [txCategory, setTxCategory] = useState<any>('other')
  const [txAmount, setTxAmount] = useState(0)
  const [txDesc, setTxDesc] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')

  const fmt$ = (n: number) =>
    n >= 1000000 ? `$${(n / 1000000).toFixed(2)}M` :
    n >= 1000 ? `$${(n / 1000).toFixed(1)}K` :
    `$${n.toLocaleString()}`

  const totalIncome = finances.filter(f => f.type === 'income').reduce((s, f) => s + f.amount, 0)
  const totalExpenses = finances.filter(f => f.type === 'expense').reduce((s, f) => s + f.amount, 0)

  const filtered = [...finances]
    .filter(f => filterType === 'all' || f.type === filterType)
    .reverse()

  const categoryTotals = finances.reduce<Record<string, number>>((acc, f) => {
    const key = f.category
    acc[key] = (acc[key] ?? 0) + (f.type === 'income' ? f.amount : -f.amount)
    return acc
  }, {})

  const handleAdd = () => {
    addTransaction({ date: currentDate, type: txType, category: txCategory, amount: txAmount, description: txDesc })
    setShowAdd(false)
    setTxAmount(0); setTxDesc('')
  }

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">FINANCIAL HQ</h1>
          <p className="text-ic-muted text-sm">{finances.length} total transactions</p>
        </div>
        <button className="ic-btn-ghost flex items-center gap-2" onClick={() => setShowAdd(true)}>
          <Plus size={14} /> Add Transaction
        </button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-4">
        <KPICard label="Current Balance" value={fmt$(balance)} valueColor={balance >= 0 ? 'text-green-400' : 'text-red-400'} />
        <KPICard label="Total Income" value={fmt$(totalIncome)} valueColor="text-green-400" />
        <KPICard label="Total Expenses" value={fmt$(totalExpenses)} valueColor="text-red-400" />
        <KPICard label="Weekly Payroll" value={fmt$(weeklyExpenses)} valueColor="text-orange-400" sub={`${roster.length} wrestlers`} />
      </div>

      {/* Runway */}
      <div className="ic-card p-4">
        <h3 className="text-ic-text font-semibold mb-2">Financial Runway</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-3 bg-ic-border rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{
              width: `${Math.min(100, Math.max(0, (balance / (weeklyExpenses * 52)) * 100))}%`,
              background: balance > weeklyExpenses * 26 ? '#22c55e' : balance > weeklyExpenses * 8 ? '#f59e0b' : '#ef4444'
            }} />
          </div>
          <span className="text-ic-text text-sm">
            {weeklyExpenses > 0 ? `≈${Math.floor(balance / weeklyExpenses)} weeks` : 'N/A'}
          </span>
        </div>
        <p className="text-ic-muted text-xs mt-1">Based on current weekly payroll of {fmt$(weeklyExpenses)}</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* By category */}
        <div className="ic-card p-4">
          <h3 className="text-ic-text font-semibold mb-3">By Category</h3>
          <div className="space-y-2">
            {Object.entries(categoryTotals)
              .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a))
              .map(([cat, net]) => (
                <div key={cat} className="flex items-center justify-between text-sm">
                  <span className="text-ic-muted capitalize">{cat.replace('-', ' ')}</span>
                  <span className={net >= 0 ? 'text-green-400' : 'text-red-400'}>
                    {net >= 0 ? '+' : ''}{fmt$(net)}
                  </span>
                </div>
              ))}
            {Object.keys(categoryTotals).length === 0 && <p className="text-ic-muted text-sm">No data yet.</p>}
          </div>
        </div>

        {/* Transaction log */}
        <div className="col-span-2 ic-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-ic-text font-semibold">Transaction Log</h3>
            <div className="flex gap-1">
              {(['all', 'income', 'expense'] as const).map(f => (
                <button key={f} onClick={() => setFilterType(f)}
                  className={`text-xs px-2 py-1 rounded border ${filterType === f ? 'border-ic-gold text-ic-gold' : 'border-ic-border text-ic-muted'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1 max-h-80 overflow-y-auto scroll-area">
            {filtered.slice(0, 40).map(f => (
              <div key={f.id} className="flex items-center justify-between text-xs p-2 rounded hover:bg-ic-bg transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  {f.type === 'income'
                    ? <TrendingUp size={12} className="text-green-400 shrink-0" />
                    : <TrendingDown size={12} className="text-red-400 shrink-0" />
                  }
                  <span className="text-ic-muted shrink-0">{f.date}</span>
                  <span className="text-ic-muted shrink-0 capitalize">[{f.category.replace('-', ' ')}]</span>
                  <span className="text-ic-text truncate">{f.description}</span>
                </div>
                <span className={`shrink-0 ml-2 font-semibold ${f.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                  {f.type === 'income' ? '+' : '-'}{fmt$(f.amount)}
                </span>
              </div>
            ))}
            {filtered.length === 0 && <p className="text-ic-muted text-sm">No transactions yet.</p>}
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setShowAdd(false)}>
          <div className="ic-card w-96 p-6" onClick={e => e.stopPropagation()}>
            <h2 className="ic-heading text-ic-gold text-xl mb-4">ADD TRANSACTION</h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ic-label">Type</label>
                  <select className="ic-select" value={txType} onChange={e => setTxType(e.target.value as any)}>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>
                <div>
                  <label className="ic-label">Category</label>
                  <select className="ic-select" value={txCategory} onChange={e => setTxCategory(e.target.value)}>
                    <option value="ticket-sales">Ticket Sales</option>
                    <option value="merch">Merchandise</option>
                    <option value="tv-deal">TV Deal</option>
                    <option value="ppv-buys">PPV Buys</option>
                    <option value="salary">Salary</option>
                    <option value="venue">Venue</option>
                    <option value="marketing">Marketing</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="ic-label">Amount ($)</label>
                <input className="ic-input" type="number" min={0} value={txAmount} onChange={e => setTxAmount(Number(e.target.value))} />
              </div>
              <div>
                <label className="ic-label">Description</label>
                <input className="ic-input" placeholder="Transaction description" value={txDesc} onChange={e => setTxDesc(e.target.value)} />
              </div>
              <div className="flex gap-3 pt-2">
                <button className="ic-btn-ghost flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
                <button className="ic-btn-gold flex-1" onClick={handleAdd}>Add</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function KPICard({ label, value, valueColor = 'text-ic-text', sub }: { label: string; value: string; valueColor?: string; sub?: string }) {
  return (
    <div className="ic-card p-4">
      <p className="text-ic-muted text-xs uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-xl font-bold ${valueColor}`}>{value}</p>
      {sub && <p className="text-ic-muted text-xs mt-0.5">{sub}</p>}
    </div>
  )
}
