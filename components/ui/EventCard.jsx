import { Link } from 'react-router-dom'
import { Ticket } from 'lucide-react'
import { tilt, resetTilt } from '../../lib/motion'

export default function EventCard({ item, register }) {
  return <article className="event-card" data-event={item.id} onPointerMove={tilt} onPointerLeave={resetTilt}>
    <div className="event-image">
      <img loading="lazy" src={'/media/' + item.image + '.webp'} alt="" width="624" height="414" />
      <div className="card-focus"><span>{item.focus}</span></div>
    </div>
    <div className="card-details">
      <span className="eyebrow">{item.format}</span>
      <h3>{item.title}</h3>
      {(item.speaker || item.time) && <div className="session-info">
        {item.speaker && <span>{item.speaker}</span>}
        {item.time && <time dateTime={item.time}>{new Intl.DateTimeFormat('en-IN', {
          day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
        }).format(new Date(item.time))} IST</time>}
      </div>}
      <p>{item.description}</p>
      {item.id === 'campus-ai' && <Link className="agenda-link" to="/#agenda">View hackathon agenda</Link>}
      <button className="btn btn-outline" aria-label={'Register interest in ' + item.title}
        onClick={() => register(item.id)}><Ticket size={17} /> Register interest</button>
    </div>
  </article>
}
