import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Event, Match, MatchType, EventType } from '../types'
import { Plus, Play, Trash2, CalendarDays, Zap, Clock } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import { VENUES } from '../data/initialData'

export default function EventsPage() {
  const { getUpcomingEvents, getCompletedEvents, createEvent, addMatchToEvent, removeMatchFromEvent, simulateEvent, getPlayerRoster, getPlayerChampionships, playerPromotionId, currentDate } = useGameStore()

  const upcoming = getUpcomingEvents()
  const completed = getCompletedEvents()
  const roster = getPlayerRoster().filter(w => w.isAvailable && w.status === 'active')
  const champs = getPlayerChampionships()

  const [activeEvent, setActiveEvent] = useState<Event | null>(null)
  const [showCreateEvent, setShowCreateEvent] = useState(false)
  const [showAddMatch, setShowAddMatch] = useState(false)

  // New event form
  const [evName, setEvName] = useState('')
  const [evDate, setEvDate] = useState('')
  const [evType, setEvType] = useState<EventType>('weekly-show')
  const [evVenueIdx, setEvVenueIdx] = useState(0)
  const [evTicketPrice, setEvTicketPrice] = useState(25)
  const [evTheme, setEvTheme] = useState('')

  // Add match form
  const [matchType, setMatchType] = useState<MatchType>('singles')
  const [matchTitle, setMatchTitle] = useState('')
  const [matchIsMain, setMatchIsMain] = useState(false)
  const [matchParticipants, setMatchParticipants] = useState<string[]>([])
  const [matchStipulation, setMatchStipulation] = useState('')

  const MATCH_TYPES: MatchType[] = ['singles','tag','triple-threat','fatal-four-way','ladder','cage','hell-in-a-cell','tables','last-man-standing','submission','ironman','battle-royal','tornado-tag']

  const handleCreateEvent = () => {
    const venue = VENUES[evVenueIdx]
    createEvent({
      name: evName || `Event ${upcoming.length + 1}`,
      date: evDate || currentDate,
      type: evType,
      venue: venue.name,
      city: venue.city,
      capacity: venue.capacity,
      ticketsSold: 0,
      ticketPrice: evTicketPrice,
      theme: evTheme,
      promotionId: playerPromotionId
    })
    setShowCreateEvent(false)
    setEvName(''); setEvDate(''); setEvType('weekly-show')
  }

  const handleAddMatch = () => {
    if (!activeEvent || matchParticipants.length < 2) return
    const events = useGameStore.getState().events
    const ev = events.find(e => e.id === activeEvent.id)
    if (!ev) return
    addMatchToEvent(activeEvent.id, {
      participants: matchParticipants,
      winnerIds: [],
      type: matchType,
      titleId: matchTitle || undefined,
      isMainEvent: matchIsMain,
      stipulation: matchStipulation,
      position: ev.matches.length + 1
    })
    // Refresh active event
    setActiveEvent(useGameStore.getState().events.find(e => e.id === activeEvent.id) ?? null)
    setShowAddMatch(false)
    setMatchParticipants([])
    setMatchTitle('')
    setMatchIsMain(false)
    setMatchStipulation('')
  }

  const handleSimulate = (eventId: string) => {
    simulateEvent(eventId)
    setActiveEvent(null)
  }

  const refreshActive = (eventId: string) => {
    setActiveEvent(useGameStore.getState().events.find(e => e.id === eventId) ?? null)
  }

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="ic-heading text-2xl text-ic-gold tracking-wide">EVENT BOOKING</h1>
          <p className="text-ic-muted text-sm">{upcoming.length} upcoming · {completed.length} completed</p>
        </div>
        <button className="ic-btn-gold flex items-center gap-2" onClick={() => setShowCreateEvent(true)}>
          <Plus size={14} /> Create Event
        </button>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Event list */}
        <div className="col-span-2 space-y-2">
          <h2 className="text-ic-muted text-xs uppercase tracking-wider">Upcoming</h2>
          {upcoming.map(ev => (
            <EventCard key={ev.id} event={ev} onClick={() => setActiveEvent(ev)} active={activeEvent?.id === ev.id} />
          ))}
          {upcoming.length === 0 && <p className="text-ic-muted text-sm">No upcoming events.</p>}

          {completed.length > 0 && (
            <>
              <h2 className="text-ic-muted text-xs uppercase tracking-wider mt-4">Completed</h2>
              {completed.slice(0, 5).map(ev => (
                <EventCard key={ev.id} event={ev} onClick={() => setActiveEvent(ev)} active={activeEvent?.id === ev.id} />
              ))}
            </>
          )}
        </div>

        {/* Event detail */}
        <div className="col-span-3">
          {activeEvent ? (
            <div className="ic-card p-4 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="ic-heading text-ic-gold text-xl">{activeEvent.name}</h2>
                  <p className="text-ic-muted text-sm">{activeEvent.venue} · {activeEvent.city} · {activeEvent.date}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs">
                    <span>Capacity: {activeEvent.capacity.toLocaleString()}</span>
                    <span>Ticket: ${activeEvent.ticketPrice}</span>
                    {activeEvent.isCompleted && <span className="text-ic-gold">Rating: {activeEvent.rating}/100</span>}
                  </div>
                </div>
                {!activeEvent.isCompleted && (
                  <button
                    className="ic-btn-gold flex items-center gap-2"
                    onClick={() => handleSimulate(activeEvent.id)}
                  >
                    <Play size={14} /> Run Show
                  </button>
                )}
              </div>

              {/* Match card */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-ic-text text-sm font-semibold">Match Card ({activeEvent.matches.length})</h3>
                  {!activeEvent.isCompleted && (
                    <button className="ic-btn-ghost text-xs flex items-center gap-1" onClick={() => setShowAddMatch(true)}>
                      <Plus size={12} /> Add Match
                    </button>
                  )}
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto scroll-area">
                  {activeEvent.matches.length === 0 && <p className="text-ic-muted text-sm">No matches booked yet.</p>}
                  {activeEvent.matches.map((m, i) => {
                    const participants = m.participants.map(id => useGameStore.getState().wrestlers.find(w => w.id === id)?.name ?? id)
                    const titleName = champs.find(c => c.id === m.titleId)?.shortName
                    return (
                      <div key={m.id} className={`p-2 rounded border ${m.isCompleted ? 'border-green-800/40 bg-green-900/10' : 'border-ic-border'}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-ic-muted">{i + 1}.</span>
                            {m.isMainEvent && <span className="text-ic-gold font-semibold">MAIN EVENT</span>}
                            {titleName && <span className="text-yellow-400">{titleName}</span>}
                            <span className="text-ic-muted">{m.type.replace(/-/g,' ').toUpperCase()}</span>
                          </div>
                          {m.isCompleted ? (
                            <span className="text-ic-gold text-xs">★ {m.rating}/100</span>
                          ) : (
                            <button onClick={() => { removeMatchFromEvent(activeEvent.id, m.id); refreshActive(activeEvent.id) }}
                              className="text-red-500 hover:text-red-400">
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                        <p className="text-ic-text text-sm mt-0.5">{participants.join(' vs ')}</p>
                        {m.isCompleted && m.winnerIds.length > 0 && (
                          <p className="text-green-400 text-xs mt-0.5">
                            Winner: {m.winnerIds.map(id => useGameStore.getState().wrestlers.find(w => w.id === id)?.name ?? id).join(' & ')}
                          </p>
                        )}
                        {m.stipulation && <p className="text-ic-muted text-xs mt-0.5">{m.stipulation}</p>}
                      </div>
                    )
                  })}
                </div>
              </div>

              {activeEvent.isCompleted && (
                <div className="p-3 rounded bg-ic-bg border border-ic-gold/30 text-sm grid grid-cols-3 gap-2">
                  <div><span className="text-ic-muted">Rating:</span> <span className="text-ic-gold font-bold">{activeEvent.rating}/100</span></div>
                  <div><span className="text-ic-muted">Attendance:</span> <span className="text-ic-text">{activeEvent.ticketsSold.toLocaleString()}</span></div>
                  <div><span className="text-ic-muted">Revenue:</span> <span className="text-green-400">${activeEvent.revenue.toLocaleString()}</span></div>
                </div>
              )}
            </div>
          ) : (
            <div className="ic-card p-8 text-center">
              <CalendarDays size={40} className="text-ic-muted mx-auto mb-3" />
              <p className="text-ic-muted">Select an event to manage its card</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Event Modal */}
      {showCreateEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setShowCreateEvent(false)}>
          <div className="ic-card w-[480px] p-6" onClick={e => e.stopPropagation()}>
            <h2 className="ic-heading text-ic-gold text-xl mb-4">CREATE EVENT</h2>
            <div className="space-y-3">
              <div>
                <label className="ic-label">Event Name</label>
                <input className="ic-input" placeholder="e.g. Sunday Night Showdown" value={evName} onChange={e => setEvName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ic-label">Date</label>
                  <input className="ic-input" type="date" value={evDate} onChange={e => setEvDate(e.target.value)} />
                </div>
                <div>
                  <label className="ic-label">Type</label>
                  <select className="ic-select" value={evType} onChange={e => setEvType(e.target.value as EventType)}>
                    <option value="weekly-show">Weekly Show</option>
                    <option value="ppv">PPV</option>
                    <option value="special">Special</option>
                    <option value="house-show">House Show</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="ic-label">Venue</label>
                <select className="ic-select" value={evVenueIdx} onChange={e => setEvVenueIdx(parseInt(e.target.value))}>
                  {VENUES.map((v, i) => <option key={i} value={i}>{v.name} — {v.city} (Cap: {v.capacity.toLocaleString()})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ic-label">Ticket Price ($)</label>
                  <input className="ic-input" type="number" min={5} max={250} value={evTicketPrice} onChange={e => setEvTicketPrice(Number(e.target.value))} />
                </div>
                <div>
                  <label className="ic-label">Theme (optional)</label>
                  <input className="ic-input" placeholder="e.g. Elimination Night" value={evTheme} onChange={e => setEvTheme(e.target.value)} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button className="ic-btn-ghost flex-1" onClick={() => setShowCreateEvent(false)}>Cancel</button>
                <button className="ic-btn-gold flex-1" onClick={handleCreateEvent}>Create Event</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Match Modal */}
      {showAddMatch && activeEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setShowAddMatch(false)}>
          <div className="ic-card w-[560px] p-6" onClick={e => e.stopPropagation()}>
            <h2 className="ic-heading text-ic-gold text-xl mb-4">BOOK A MATCH</h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ic-label">Match Type</label>
                  <select className="ic-select" value={matchType} onChange={e => setMatchType(e.target.value as MatchType)}>
                    {MATCH_TYPES.map(t => <option key={t} value={t}>{t.replace(/-/g,' ').toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <label className="ic-label">Title on the Line</label>
                  <select className="ic-select" value={matchTitle} onChange={e => setMatchTitle(e.target.value)}>
                    <option value="">— None —</option>
                    {champs.filter(c => c.isActive).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="ic-label">Stipulation (optional)</label>
                <input className="ic-input" placeholder="e.g. No DQ, Must win by pinfall..." value={matchStipulation} onChange={e => setMatchStipulation(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="mainEvent" checked={matchIsMain} onChange={e => setMatchIsMain(e.target.checked)} />
                <label htmlFor="mainEvent" className="text-ic-text text-sm cursor-pointer">Main Event</label>
              </div>
              <div>
                <label className="ic-label">Participants ({matchParticipants.length} selected)</label>
                <div className="grid grid-cols-3 gap-1 max-h-48 overflow-y-auto scroll-area">
                  {roster.map(w => {
                    const sel = matchParticipants.includes(w.id)
                    return (
                      <button
                        key={w.id}
                        onClick={() => setMatchParticipants(prev => sel ? prev.filter(x => x !== w.id) : [...prev, w.id])}
                        className={`text-xs p-1.5 rounded border text-left transition-colors ${sel ? 'border-ic-gold bg-ic-gold/10 text-ic-gold' : 'border-ic-border text-ic-muted hover:border-ic-gold/50'}`}
                      >
                        <span className="font-medium">{w.name}</span>
                        <span className="text-ic-muted ml-1">Pop{w.popularity}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button className="ic-btn-ghost flex-1" onClick={() => setShowAddMatch(false)}>Cancel</button>
                <button className="ic-btn-gold flex-1" onClick={handleAddMatch} disabled={matchParticipants.length < 2}>
                  Book Match
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function EventCard({ event: ev, onClick, active }: { event: Event; onClick: () => void; active: boolean }) {
  return (
    <div
      onClick={onClick}
      className={`p-3 rounded border cursor-pointer transition-colors ${
        active ? 'border-ic-gold bg-ic-gold/10' : 'border-ic-border hover:border-ic-gold/40 bg-ic-card'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs px-1.5 py-0.5 rounded ${
          ev.type === 'ppv' ? 'bg-ic-gold/20 text-ic-gold' :
          ev.type === 'weekly-show' ? 'bg-blue-900/30 text-blue-400' :
          'bg-ic-border text-ic-muted'
        }`}>
          {ev.type.replace('-',' ').toUpperCase()}
        </span>
        {ev.isCompleted && <span className="text-xs text-green-400">★ {ev.rating}</span>}
      </div>
      <p className="text-ic-text font-medium text-sm mt-1 truncate">{ev.name}</p>
      <p className="text-ic-muted text-xs">{ev.date} · {ev.matches.length} matches</p>
    </div>
  )
}
