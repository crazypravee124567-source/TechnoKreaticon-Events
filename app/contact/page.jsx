import { useRef, useState } from 'react'
import { MapPin, Map, Rotate3D, Image, Mail, Phone, ChevronDown } from 'lucide-react'
import { SummitForm } from '../../components/ui/Forms'
import Scene from '../../components/canvas/Scene'
import { tilt, resetTilt } from '../../lib/motion'
import { campus, organisers, coordinators } from '../../lib/summit'

function initialsFor(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0].toUpperCase()).join('')
}

export default function Contact({ reduced }) {
  const [rotation, rotate] = useState(0)
  const drag = useRef(null)
  return <section id="contact" data-section tabIndex={-1} className="wrap page contact">
    <div className="contact-top">
      <div className="page-heading">
        <span className="eyebrow">Contact CyberZen</span>
        <h2 className="display">Get in <span>touch</span></h2>
        <div className="contact-links">
          <a href={'mailto:' + organisers.email}><Mail size={18} />{organisers.email}</a>
          <a href={'tel:' + organisers.phone.replaceAll(' ', '')}><Phone size={18} />{organisers.phone}</a>
        </div>
        <div className="globe-area">
          <Scene route="/contact" chapter={0} reduced={reduced} rotation={rotation} />
        <button className="globe-control" aria-label="Rotate the 3D globe"
          onPointerDown={e => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={e => {
            if (drag.current === null) return
            const delta = e.clientX - drag.current
            drag.current = e.clientX
            rotate(value => value + delta * 0.6)
          }}
          onLostPointerCapture={() => { drag.current = null }}
          onClick={() => rotate(value => value + 45)}><Rotate3D size={17} /> Rotate globe</button>
        </div>
      </div>
      <div className="contact-form glass"><SummitForm /></div>
    </div>
    <details className="coordinators" open>
      <summary>Meet the coordinators <ChevronDown size={23} /></summary>
      <div className="coordinator-grid">
        {coordinators.map(([role, name], i) => (
          <article
            className="glass coordinator-card"
            key={name}
            onPointerMove={tilt}
            onPointerLeave={resetTilt}
          >
            <div className="coordinator-avatar" aria-hidden="true">
              <span>{initialsFor(name)}</span>
            </div>
            <div className="coordinator-info">
              <span className="coordinator-index">0{i + 1} · {role}</span>
              <h3>{name}</h3>
            </div>
          </article>
        ))}
      </div>
    </details>
  </section>
}

export function Venue() {
  const [showMap, setShowMap] = useState(false)
  return <section id="venue" className="wrap page location" data-section tabIndex={-1}>
      <div><span className="eyebrow">Venue · Coimbatore</span><h2>{campus.name}</h2><p>{campus.address}</p>
        <div className="actions">
          <a className="btn" target="_blank" rel="noopener noreferrer" href={campus.directions}><MapPin size={18} />Get directions</a>
          <button className="btn btn-outline" aria-pressed={showMap} onClick={() => setShowMap(!showMap)}>
            {showMap ? <><Image size={18} />Campus photo</> : <><Map size={18} />Show map</>}</button>
        </div>
      </div>
      {showMap ? <iframe title="Map of PPG Institute of Technology" loading="lazy" src={campus.map} referrerPolicy="no-referrer-when-downgrade" /> :
        <img src="/media/campus.webp" alt="PPG Institute of Technology campus entrance" loading="lazy" />}
  </section>
}
