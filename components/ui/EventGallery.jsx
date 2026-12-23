import { useReveal } from '../../lib/motion'
import './EventGallery.css'

const GALLERY_IMAGES = [
  {
    src: '/media/event-panel.jpg',
    alt: 'Jury panel seated on stage during TechnoKreaticon Pitch Deck at PPG Auditorium',
    caption: 'Jury Panel · Pitch Deck',
  },
  {
    src: '/media/event-audience.jpg',
    alt: 'Students seated in the auditorium during TechnoKreaticon',
    caption: 'Full-House Auditorium',
  },
  {
    src: '/media/event-pitch.jpg',
    alt: 'Student team presenting their project block diagram to judges',
    caption: 'Live Project Pitch',
  },
  {
    src: '/media/event-team.jpg',
    alt: 'Organisers, faculty, and student coordinators on stage at PPG Institute of Technology',
    caption: 'CyberZen & Faculty Team',
  },
]

export default function EventGallery() {
  const root = useReveal()
  return (
    <section
      className="wrap page tk-gallery"
      id="highlights"
      data-section
      tabIndex={-1}
      aria-labelledby="gallery-heading"
      ref={root}
    >
      <div className="tk-gallery-header">
        <span className="eyebrow">Past Editions</span>
        <h2 className="display" id="gallery-heading">
          Inside <span>TechnoKreaticon</span>
        </h2>
      </div>
      <div className="tk-gallery-grid">
        {GALLERY_IMAGES.map((item) => (
          <figure className="glass tk-gallery-card" key={item.src} data-reveal>
            <div className="tk-gallery-frame">
              <img src={item.src} alt={item.alt} loading="lazy" />
            </div>
            <figcaption>{item.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
