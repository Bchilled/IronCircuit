import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Twitter, Instagram, Youtube, Music2, Send, TrendingUp, Heart, Share2 } from 'lucide-react'
import { SocialPost } from '../types'

const PLATFORM_CONFIG = {
  twitter:   { icon: Twitter,   color: '#1da1f2', label: 'Twitter/X',    limit: 280 },
  instagram: { icon: Instagram, color: '#e1306c', label: 'Instagram',    limit: 2200 },
  youtube:   { icon: Youtube,   color: '#ff0000', label: 'YouTube',      limit: 5000 },
  tiktok:    { icon: Music2,    color: '#69c9d0', label: 'TikTok',       limit: 2200 },
}

export default function SocialPage() {
  const { socialPosts, getPlayerPromotion, getPlayerRoster, postSocial, currentDate } = useGameStore()
  const promo = getPlayerPromotion()
  const roster = getPlayerRoster()

  const [platform, setPlatform] = useState<SocialPost['platform']>('twitter')
  const [content, setContent] = useState('')
  const [wrestlerId, setWrestlerId] = useState('')
  const [filterPlatform, setFilterPlatform] = useState<SocialPost['platform'] | 'all'>('all')

  const cfg = PLATFORM_CONFIG[platform]

  const handlePost = () => {
    if (!content.trim()) return
    postSocial({ platform, content, date: currentDate, wrestlerId: wrestlerId || undefined })
    setContent('')
    setWrestlerId('')
  }

  const filtered = socialPosts.filter(p => filterPlatform === 'all' || p.platform === filterPlatform).slice().reverse()

  const platformTotals = Object.entries(PLATFORM_CONFIG).map(([key, cfg]) => ({
    platform: key as SocialPost['platform'],
    ...cfg,
    followers: promo?.socialStats[key as keyof typeof promo.socialStats] ?? 0,
    posts: socialPosts.filter(p => p.platform === key).length,
    totalLikes: socialPosts.filter(p => p.platform === key).reduce((s, p) => s + p.likes, 0),
    totalReach: socialPosts.filter(p => p.platform === key).reduce((s, p) => s + p.reach, 0),
  }))

  return (
    <div className="space-y-4 fade-in">
      <div>
        <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">SOCIAL MEDIA COMMAND</h1>
        <p className="text-ic-muted text-sm">Build your brand online</p>
      </div>

      {/* Platform stats */}
      <div className="grid grid-cols-4 gap-3">
        {platformTotals.map(({ platform: p, icon: Icon, color, label, followers, posts, totalLikes }) => (
          <div key={p} className="ic-card p-3">
            <div className="flex items-center gap-2 mb-2">
              <Icon size={16} style={{ color }} />
              <span className="text-ic-muted text-xs">{label}</span>
            </div>
            <p className="text-ic-text font-bold text-lg">{fmtFollowers(followers)}</p>
            <p className="text-ic-muted text-xs">{posts} posts · {totalLikes.toLocaleString()} likes</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Compose */}
        <div className="col-span-2 ic-card p-4 space-y-3">
          <h2 className="text-ic-text font-semibold">Create Post</h2>

          {/* Platform selector */}
          <div className="flex gap-2">
            {Object.entries(PLATFORM_CONFIG).map(([key, c]) => {
              const Icon = c.icon
              return (
                <button
                  key={key}
                  onClick={() => { setPlatform(key as any); setContent('') }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded border text-xs transition-colors ${
                    platform === key ? 'border-current' : 'border-ic-border text-ic-muted hover:border-ic-gold/50'
                  }`}
                  style={platform === key ? { borderColor: c.color, color: c.color, background: `${c.color}18` } : {}}
                >
                  <Icon size={12} /> {c.label}
                </button>
              )
            })}
          </div>

          <div>
            <label className="ic-label">Tag a Wrestler (optional)</label>
            <select className="ic-select" value={wrestlerId} onChange={e => setWrestlerId(e.target.value)}>
              <option value="">— None —</option>
              {roster.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>

          <div>
            <label className="ic-label">Content ({content.length}/{cfg.limit})</label>
            <textarea
              className="ic-input resize-none"
              rows={5}
              placeholder={`Compose a ${cfg.label} post...`}
              value={content}
              maxLength={cfg.limit}
              onChange={e => setContent(e.target.value)}
            />
          </div>

          <button
            className="ic-btn-gold w-full flex items-center justify-center gap-2"
            onClick={handlePost}
            disabled={!content.trim()}
          >
            <Send size={14} /> Post to {cfg.label}
          </button>

          <div className="p-2 rounded bg-ic-bg border border-ic-border text-xs text-ic-muted">
            <p>💡 <strong className="text-ic-text">Tips:</strong></p>
            <p>• Tag wrestlers to boost their social stats</p>
            <p>• Post after big moments for more reach</p>
            <p>• Consistent posting grows followers weekly</p>
          </div>
        </div>

        {/* Feed */}
        <div className="col-span-3 ic-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-ic-text font-semibold">Post History ({socialPosts.length})</h2>
            <div className="flex gap-1">
              <button onClick={() => setFilterPlatform('all')}
                className={`text-xs px-2 py-1 rounded border ${filterPlatform === 'all' ? 'border-ic-gold text-ic-gold' : 'border-ic-border text-ic-muted'}`}>
                All
              </button>
              {Object.entries(PLATFORM_CONFIG).map(([key, c]) => {
                const Icon = c.icon
                return (
                  <button key={key} onClick={() => setFilterPlatform(key as any)}
                    className={`flex items-center gap-1 text-xs px-2 py-1 rounded border transition-colors ${filterPlatform === key ? 'border-current' : 'border-ic-border text-ic-muted'}`}
                    style={filterPlatform === key ? { borderColor: c.color, color: c.color } : {}}>
                    <Icon size={10} />
                  </button>
                )
              })}
            </div>
          </div>
          <div className="space-y-2 max-h-[480px] overflow-y-auto scroll-area">
            {filtered.map(post => {
              const cfg = PLATFORM_CONFIG[post.platform]
              const Icon = cfg.icon
              const tagged = roster.find(w => w.id === post.wrestlerId)
              return (
                <div key={post.id} className="p-3 rounded border border-ic-border bg-ic-bg">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon size={13} style={{ color: cfg.color }} />
                    <span className="text-xs" style={{ color: cfg.color }}>{cfg.label}</span>
                    <span className="text-ic-muted text-xs ml-auto">{post.date}</span>
                    {tagged && <span className="text-xs text-ic-gold">@{tagged.name}</span>}
                  </div>
                  <p className="text-ic-text text-sm">{post.content}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-ic-muted">
                    <span className="flex items-center gap-1"><Heart size={11} /> {post.likes.toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Share2 size={11} /> {post.shares.toLocaleString()}</span>
                    <span className="flex items-center gap-1"><TrendingUp size={11} /> {fmtFollowers(post.reach)} reach</span>
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && <p className="text-ic-muted text-sm text-center py-8">No posts yet. Start building your audience!</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function fmtFollowers(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`
  return `${n}`
}
