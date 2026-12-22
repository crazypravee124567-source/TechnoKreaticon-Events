import { useRef, useLayoutEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Flip } from 'gsap/Flip'
import { events, tracks, feeLabel, eventDate, dateLabel, eventName, formatLabel } from '../../lib/summit'
import EventCard from '../../components/ui/EventCard'

export default function Events({ register, reduced }) {
  const [query, setQuery] = useSearchParams()
  const track = query.get('track') === 'AI Hackathons' ? 'Coding Hackathons' : query.get('track')
  const active = tracks.includes(track) ? track : 'All events'
  const cards = useRef(null)
  const previous = useRef(null)
  const visible = events.filter(item => active === 'All events' || item.track === active)
  function filter(track) {
    if (active === track) return
    if (!reduced) previous.current = Flip.getState(cards.current.children)
    setQuery(track === 'All events' ? {} : { track }, { replace: true })
  }
  useLayoutEffect(() => {
    if (!previous.current) return
    const animation = Flip.from(previous.current, { targets: Array.from(cards.current.children),
      duration: 0.48, ease: 'power3.out', absolute: false, scale: true })
    previous.current = null
    return () => animation.kill()
  }, [active])
  return <div className="wrap page catalog">
    <div className="page-heading">
      <span className="eyebrow">Programme preview</span>
      <h1 className="display">Events<span> + </span>workshops</h1>
      <p>{eventName} is a single-round {formatLabel} on <time dateTime={eventDate}>{dateLabel}</time>.
        Registration is <strong>{feeLabel} per person</strong>. Other sessions are proposals awaiting confirmation.</p>
    </div>
    <div className="filter-row" role="group" aria-label="Filter events">
      {['All events', ...tracks].map(track => <button key={track} aria-pressed={active === track}
        onClick={() => filter(track)}>{track}</button>)}
    </div>
    <span className="sr-only" role="status">{visible.length} sessions</span>
    <div className="event-grid" ref={cards}>
      {visible.map(item => <EventCard key={item.id} {...{ item, register }} />)}
    </div>
  </div>
}
