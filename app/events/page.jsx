import { events, feeLabel, eventDate, dateLabel, eventName, formatLabel } from '../../lib/summit'
import EventCard from '../../components/ui/EventCard'

export default function Events({ register }) {
  const visible = events.filter(item => item.id === 'campus-ai')

  return <div className="wrap page catalog">
    <div className="page-heading">
      <span className="eyebrow">Hackathon</span>
      <h1 className="display">{eventName}</h1>
      <p>{eventName} is a single-round {formatLabel} on <time dateTime={eventDate}>{dateLabel}</time>.
        Registration is <strong>{feeLabel} per person</strong>.</p>
    </div>
    <span className="sr-only" role="status">{visible.length} event</span>
    <div className="event-grid">
      {visible.map(item => <EventCard key={item.id} {...{ item, register }} />)}
    </div>
  </div>
}
