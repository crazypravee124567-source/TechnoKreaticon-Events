import { useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, MapPin, Ticket } from 'lucide-react'
import { gsap } from 'gsap'
import { useReveal } from '../../lib/motion'
import { campus, dateLabel, eventDate, eventName, feeLabel, formatLabel, roundDescription } from '../../lib/summit'

export default function HackathonAgenda({ register, reduced }) {
  const section = useReveal()
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('.agenda-photo img', { scale: 1.15, ease: 'none',
        scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'bottom center', scrub: true } })
    }, section)
    return () => ctx.revert()
  }, [section, reduced])

  return <section className="agenda page" id="agenda" data-section tabIndex={-1} aria-labelledby="agenda-title" ref={section}>
    <div className="wrap agenda-layout">
      <div className="agenda-copy">
        <span className="eyebrow">{eventName}</span>
        <h2 className="display" id="agenda-title">Event <span>Agenda</span></h2>
        <h3>{formatLabel}</h3>
        <p>{roundDescription}</p>
        <div className="agenda-info">
          <time dateTime={eventDate}><CalendarDays size={19} />{dateLabel}</time>
          <Link to="/#venue"><MapPin size={19} />{campus.name}, Coimbatore <ArrowUpRight size={16} /></Link>
        </div>
        <div className="agenda-action">
          <button className="btn btn-red" onClick={() => register('campus-ai')}>
            <Ticket size={18} />Register interest
          </button>
          <span><strong>{feeLabel}</strong> per person</span>
        </div>
      </div>
      <figure className="agenda-photo" data-reveal>
        <img src="/media/hackathon.webp" width="624" height="414" loading="lazy" alt="Two teammates working together on a laptop" />
        <figcaption>Single round</figcaption>
      </figure>
    </div>
  </section>
}
