import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Mail, Send, TrendingUp, Users, MousePointer, DollarSign } from 'lucide-react'
import { EmailCampaign } from '../types'

const CAMPAIGN_TYPES: { value: EmailCampaign['type']; label: string; desc: string; expectedRevenue: string }[] = [
  { value: 'newsletter', label: 'Newsletter', desc: 'Weekly update. Keeps fans engaged. Low revenue.', expectedRevenue: 'Engagement' },
  { value: 'event-promo', label: 'Event Promo', desc: 'Drive ticket sales for upcoming events.', expectedRevenue: '$5–15 per click' },
  { value: 'ppv-hype', label: 'PPV Hype', desc: 'Major PPV buy-rate campaign. High revenue potential.', expectedRevenue: '$45 per click' },
  { value: 'merch', label: 'Merch Drop', desc: 'Promote new merchandise. Direct sales.', expectedRevenue: '$28 per click' },
]

export default function EmailPage() {
  const { emailCampaigns, getPlayerPromotion, getUpcomingEvents, sendEmail, currentDate } = useGameStore()
  const promo = getPlayerPromotion()
  const upcoming = getUpcomingEvents()

  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState<EmailCampaign['type']>('newsletter')
  const [sentResult, setSentResult] = useState<EmailCampaign | null>(null)

  const subscribers = promo?.emailSubscribers ?? 0
  const totalRevenue = emailCampaigns.reduce((s, c) => s + c.revenue, 0)
  const avgOpenRate = emailCampaigns.length > 0
    ? Math.round(emailCampaigns.reduce((s, c) => s + (c.opens / c.recipients * 100), 0) / emailCampaigns.length)
    : 0

  const handleSend = () => {
    if (!subject.trim() || !content.trim()) return
    sendEmail({
      subject,
      content,
      sentDate: currentDate,
      recipients: subscribers,
      type
    })
    setSentResult(useGameStore.getState().emailCampaigns[useGameStore.getState().emailCampaigns.length - 1])
    setSubject(''); setContent('')
  }

  const TEMPLATES: Record<EmailCampaign['type'], { subject: string; content: string }> = {
    newsletter: {
      subject: `${promo?.abbreviation ?? 'ICW'} Weekly Digest`,
      content: `IRON CIRCUIT WEEKLY\n\nHello ${promo?.name ?? 'ICW'} fans!\n\nHere's everything happening in your favorite promotion this week...\n\n[EVENT RESULTS]\n[UPCOMING SHOWS]\n[ROSTER NEWS]\n\nSee you at the show!\n— The ${promo?.name ?? 'ICW'} Team`
    },
    'event-promo': {
      subject: upcoming[0] ? `Don't Miss: ${upcoming[0].name}` : 'Next Event — Book Your Tickets!',
      content: `THE BIG ONE IS COMING!\n\n${upcoming[0]?.name ?? 'Our Next Big Event'} is just around the corner.\n\nDate: ${upcoming[0]?.date ?? 'TBA'}\nVenue: ${upcoming[0]?.venue ?? 'TBA'}\n\nDon't miss a second of the action. Tickets available now!\n\n[BOOK TICKETS]`
    },
    'ppv-hype': {
      subject: upcoming.find(e => e.type === 'ppv')?.name ? `ORDER NOW: ${upcoming.find(e => e.type === 'ppv')!.name}` : 'Our Biggest PPV Yet!',
      content: `THIS SUNDAY. THIS IS IT.\n\nThe most anticipated event of the year is HERE.\n\nOrders are flying in — don't get left behind!\n\nEXCLUSIVE MATCHES. CHAMPIONSHIP MOMENTS. UNFORGETTABLE MOMENTS.\n\n[ORDER PPV NOW]`
    },
    merch: {
      subject: `New Merch Drop — ${promo?.abbreviation ?? 'ICW'} Store`,
      content: `FRESH MERCH HAS ARRIVED!\n\nNew gear for the true fans. Limited quantities.\n\nGet your official ${promo?.name ?? 'ICW'} merchandise before it sells out!\n\n[SHOP NOW]`
    }
  }

  const loadTemplate = () => {
    const t = TEMPLATES[type]
    setSubject(t.subject)
    setContent(t.content)
  }

  return (
    <div className="space-y-4 fade-in">
      <div>
        <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">EMAIL MARKETING</h1>
        <p className="text-ic-muted text-sm">{subscribers.toLocaleString()} subscribers · {emailCampaigns.length} campaigns sent</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <StatCard icon={<Users size={18} className="text-blue-400" />} label="Subscribers" value={subscribers.toLocaleString()} />
        <StatCard icon={<Mail size={18} className="text-ic-gold" />} label="Campaigns Sent" value={emailCampaigns.length.toString()} />
        <StatCard icon={<TrendingUp size={18} className="text-green-400" />} label="Avg Open Rate" value={`${avgOpenRate}%`} />
        <StatCard icon={<DollarSign size={18} className="text-green-400" />} label="Email Revenue" value={`$${totalRevenue.toLocaleString()}`} />
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Compose */}
        <div className="col-span-2 space-y-4">
          <div className="ic-card p-4">
            <h2 className="text-ic-text font-semibold mb-3">Campaign Type</h2>
            <div className="space-y-2">
              {CAMPAIGN_TYPES.map(ct => (
                <button
                  key={ct.value}
                  onClick={() => setType(ct.value)}
                  className={`w-full text-left p-3 rounded border transition-all ${
                    type === ct.value ? 'border-ic-gold bg-ic-gold/10' : 'border-ic-border hover:border-ic-gold/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className={`font-semibold text-sm ${type === ct.value ? 'text-ic-gold' : 'text-ic-text'}`}>{ct.label}</span>
                    <span className="text-xs text-green-400">{ct.expectedRevenue}</span>
                  </div>
                  <p className="text-ic-muted text-xs">{ct.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {sentResult && (
            <div className="ic-card p-4 border-green-700">
              <h3 className="text-green-400 font-semibold mb-2 flex items-center gap-2">
                <Send size={14} /> Campaign Sent!
              </h3>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-ic-muted">Recipients</span><span className="text-ic-text">{sentResult.recipients.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-ic-muted">Opens</span><span className="text-ic-text">{sentResult.opens.toLocaleString()} ({Math.round(sentResult.opens / sentResult.recipients * 100)}%)</span></div>
                <div className="flex justify-between"><span className="text-ic-muted">Clicks</span><span className="text-ic-text">{sentResult.clicks.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-ic-muted">Revenue</span><span className="text-green-400">${sentResult.revenue.toLocaleString()}</span></div>
              </div>
              <button className="ic-btn-ghost w-full mt-2 text-xs" onClick={() => setSentResult(null)}>Dismiss</button>
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="col-span-3 ic-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-ic-text font-semibold">Compose Campaign</h2>
            <button className="ic-btn-ghost text-xs" onClick={loadTemplate}>Load Template</button>
          </div>

          <div>
            <label className="ic-label">Subject Line</label>
            <input className="ic-input" placeholder="Your subject line..." value={subject} onChange={e => setSubject(e.target.value)} />
          </div>

          <div>
            <label className="ic-label">Email Body</label>
            <textarea
              className="ic-input resize-none font-mono text-xs"
              rows={14}
              placeholder="Compose your email..."
              value={content}
              onChange={e => setContent(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="text-xs text-ic-muted">
              Sending to <span className="text-ic-gold font-semibold">{subscribers.toLocaleString()}</span> subscribers
            </div>
            <button
              className="ic-btn-gold flex items-center gap-2"
              onClick={handleSend}
              disabled={!subject.trim() || !content.trim() || subscribers === 0}
            >
              <Send size={14} /> Send Campaign
            </button>
          </div>
        </div>
      </div>

      {/* Campaign history */}
      {emailCampaigns.length > 0 && (
        <div className="ic-card p-4">
          <h2 className="text-ic-text font-semibold mb-3">Campaign History</h2>
          <div className="space-y-2 max-h-48 overflow-y-auto scroll-area">
            {[...emailCampaigns].reverse().map(c => (
              <div key={c.id} className="grid grid-cols-6 gap-3 text-xs p-2 rounded hover:bg-ic-bg border border-transparent hover:border-ic-border transition-colors">
                <div className="col-span-2">
                  <p className="text-ic-text font-medium truncate">{c.subject}</p>
                  <p className="text-ic-muted">{c.sentDate} · {c.type}</p>
                </div>
                <div className="text-center"><p className="text-ic-gold font-bold">{c.recipients.toLocaleString()}</p><p className="text-ic-muted">Sent</p></div>
                <div className="text-center"><p className="text-blue-400 font-bold">{Math.round(c.opens / c.recipients * 100)}%</p><p className="text-ic-muted">Open Rate</p></div>
                <div className="text-center"><p className="text-purple-400 font-bold">{c.clicks.toLocaleString()}</p><p className="text-ic-muted">Clicks</p></div>
                <div className="text-center"><p className="text-green-400 font-bold">${c.revenue.toLocaleString()}</p><p className="text-ic-muted">Revenue</p></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="ic-card p-3 flex items-center gap-3">
      {icon}
      <div>
        <p className="text-ic-text font-bold text-lg">{value}</p>
        <p className="text-ic-muted text-xs">{label}</p>
      </div>
    </div>
  )
}
