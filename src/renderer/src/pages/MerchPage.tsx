import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { ShoppingBag, Plus, DollarSign, Package } from 'lucide-react'
import { MerchandiseItem } from '../types'

const ITEM_TYPES: MerchandiseItem['itemType'][] = ['shirt','hat','poster','figure','wristband','replica-belt','hoodie']
const DEFAULT_PRICES: Record<MerchandiseItem['itemType'], { price: number; cost: number }> = {
  shirt: { price: 30, cost: 8 },
  hat: { price: 25, cost: 7 },
  poster: { price: 15, cost: 3 },
  figure: { price: 45, cost: 12 },
  wristband: { price: 8, cost: 1.5 },
  'replica-belt': { price: 350, cost: 85 },
  hoodie: { price: 65, cost: 18 },
}

export default function MerchPage() {
  const { merchandise, getPlayerRoster, addMerchItem, sellMerch, currentDate } = useGameStore()
  const roster = getPlayerRoster()

  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [wrestlerId, setWrestlerId] = useState('')
  const [itemType, setItemType] = useState<MerchandiseItem['itemType']>('shirt')
  const [price, setPrice] = useState(30)
  const [cost, setCost] = useState(8)
  const [stock, setStock] = useState(100)
  const [sellQty, setSellQty] = useState<Record<string, number>>({})

  const totalRevenue = merchandise.reduce((s, m) => s + m.sold * m.price, 0)
  const totalCost = merchandise.reduce((s, m) => s + m.sold * m.cost, 0)
  const totalProfit = totalRevenue - totalCost

  const handleCreate = () => {
    addMerchItem({
      name: name || `New ${itemType}`,
      wrestlerId: wrestlerId || undefined,
      itemType,
      price,
      cost,
      stock,
      isActive: true
    })
    setShowCreate(false)
    setName(''); setWrestlerId(''); setStock(100)
  }

  const handleTypeChange = (t: MerchandiseItem['itemType']) => {
    setItemType(t)
    const defaults = DEFAULT_PRICES[t]
    setPrice(defaults.price)
    setCost(defaults.cost)
  }

  const handleSell = (itemId: string) => {
    const qty = sellQty[itemId] ?? 0
    if (qty > 0) {
      sellMerch(itemId, qty)
      setSellQty(prev => ({ ...prev, [itemId]: 0 }))
    }
  }

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">MERCHANDISE STORE</h1>
          <p className="text-ic-muted text-sm">{merchandise.length} products · ${totalProfit.toLocaleString()} profit</p>
        </div>
        <button className="ic-btn-gold flex items-center gap-2" onClick={() => setShowCreate(true)}>
          <Plus size={14} /> New Product
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <KPI label="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} color="text-green-400" />
        <KPI label="Total Cost" value={`$${totalCost.toLocaleString()}`} color="text-red-400" />
        <KPI label="Net Profit" value={`$${totalProfit.toLocaleString()}`} color={totalProfit >= 0 ? 'text-green-400' : 'text-red-400'} />
        <KPI label="Products" value={merchandise.filter(m => m.isActive).length.toString()} color="text-ic-gold" />
      </div>

      {/* Product grid */}
      <div className="grid grid-cols-3 gap-4">
        {merchandise.map(item => {
          const wrestler = roster.find(w => w.id === item.wrestlerId)
          const profit = (item.price - item.cost) * item.sold
          return (
            <div key={item.id} className="ic-card p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-ic-text font-semibold">{item.name}</h3>
                  {wrestler && <p className="text-ic-gold text-xs">{wrestler.name}</p>}
                </div>
                <span className="text-xs px-2 py-0.5 rounded bg-ic-border text-ic-muted capitalize">{item.itemType}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                <div className="text-center p-1.5 rounded bg-ic-bg border border-ic-border">
                  <p className="text-green-400 font-bold">${item.price}</p>
                  <p className="text-ic-muted">Price</p>
                </div>
                <div className="text-center p-1.5 rounded bg-ic-bg border border-ic-border">
                  <p className="text-red-400 font-bold">${item.cost}</p>
                  <p className="text-ic-muted">Cost</p>
                </div>
                <div className="text-center p-1.5 rounded bg-ic-bg border border-ic-border">
                  <p className="text-ic-gold font-bold">{item.stock}</p>
                  <p className="text-ic-muted">Stock</p>
                </div>
              </div>

              <div className="text-xs text-ic-muted mb-3">
                <span>Sold: {item.sold} · Revenue: ${(item.sold * item.price).toLocaleString()} · Profit: </span>
                <span className={profit >= 0 ? 'text-green-400' : 'text-red-400'}>${profit.toLocaleString()}</span>
              </div>

              {item.isActive && item.stock > 0 && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    className="ic-input text-xs w-20"
                    placeholder="Qty"
                    min={1}
                    max={item.stock}
                    value={sellQty[item.id] ?? ''}
                    onChange={e => setSellQty(prev => ({ ...prev, [item.id]: Number(e.target.value) }))}
                  />
                  <button className="ic-btn-ghost text-xs flex-1" onClick={() => handleSell(item.id)}>
                    Sell at Event
                  </button>
                </div>
              )}
              {item.stock === 0 && <p className="text-red-400 text-xs text-center">Out of Stock</p>}
            </div>
          )
        })}
        {merchandise.length === 0 && (
          <div className="col-span-3 text-center py-12">
            <ShoppingBag size={40} className="text-ic-muted mx-auto mb-3" />
            <p className="text-ic-muted">No merchandise yet. Create your first product!</p>
          </div>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setShowCreate(false)}>
          <div className="ic-card w-[440px] p-6" onClick={e => e.stopPropagation()}>
            <h2 className="ic-heading text-ic-gold text-xl mb-4">NEW MERCHANDISE</h2>
            <div className="space-y-3">
              <div>
                <label className="ic-label">Product Name</label>
                <input className="ic-input" placeholder="e.g. Marcus Steel 'Machine' Tee" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ic-label">Type</label>
                  <select className="ic-select" value={itemType} onChange={e => handleTypeChange(e.target.value as any)}>
                    {ITEM_TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="ic-label">Wrestler (optional)</label>
                  <select className="ic-select" value={wrestlerId} onChange={e => setWrestlerId(e.target.value)}>
                    <option value="">— Generic —</option>
                    {roster.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="ic-label">Sell Price ($)</label>
                  <input className="ic-input" type="number" min={1} value={price} onChange={e => setPrice(Number(e.target.value))} />
                </div>
                <div>
                  <label className="ic-label">Cost ($)</label>
                  <input className="ic-input" type="number" min={0.5} step={0.5} value={cost} onChange={e => setCost(Number(e.target.value))} />
                </div>
                <div>
                  <label className="ic-label">Initial Stock</label>
                  <input className="ic-input" type="number" min={1} value={stock} onChange={e => setStock(Number(e.target.value))} />
                </div>
              </div>
              <div className="p-2 rounded bg-ic-bg border border-ic-border text-xs text-ic-muted">
                Margin: ${(price - cost).toFixed(2)} per unit ({Math.round((1 - cost / price) * 100)}%)
              </div>
              <div className="flex gap-3 pt-2">
                <button className="ic-btn-ghost flex-1" onClick={() => setShowCreate(false)}>Cancel</button>
                <button className="ic-btn-gold flex-1" onClick={handleCreate}>Add Product</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function KPI({ label, value, color = 'text-ic-text' }: { label: string; value: string; color?: string }) {
  return (
    <div className="ic-card p-3">
      <p className="text-ic-muted text-xs uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
    </div>
  )
}
