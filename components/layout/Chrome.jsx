import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ArrowUp, Menu, X, Ticket } from 'lucide-react'
import { feeLabel } from '../../lib/summit'
import { Sound } from './Controls'

const links = ['Home', 'About', 'Agenda', 'Venue', 'FAQs', 'Contact']

function Brand() {
  return <Link className="brand" to="/#home" aria-label="CyberZen home">
    <img src="/media/cyberzen.png" alt="" width="484" height="516" />
    <img src="/media/cyberzen-wordmark.png" alt="CyberZen" width="710" height="116" />
  </Link>
}

function Navigation({ active }) {
  return links.map(label => {
    const id = label.toLowerCase()
    return <Link key={id} to={'/#' + id} className={active === id ? 'active' : ''}
      aria-current={active === id ? 'location' : undefined}>{label}</Link>
  })
}

export function Header({ register }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const { pathname } = useLocation()
  useEffect(() => {
    const close = e => { if (e.key === 'Escape') setOpen(false) }
    const sections = Array.from(document.querySelectorAll('[data-section]'))
    const track = () => {
      const current = sections.findLast(section => section.getBoundingClientRect().top <= window.innerHeight * 0.32)
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      setActive((bottom ? sections.at(-1) : current)?.id)
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('keydown', close)
      window.removeEventListener('resize', track)
      window.removeEventListener('scroll', track)
    }
  }, [pathname])
  return <header className="topbar" onClick={event => { if (event.target.closest('a')) setOpen(false) }}>
    <Brand />
    <nav className={open ? 'nav open' : 'nav'} id="navigation" aria-label="Main" data-lenis-prevent="">
      <Navigation active={active} />
    </nav>
    <div className="tools flex items-center">
      <Sound />
      <button className="btn btn-red" onClick={() => { setOpen(false); register('campus-ai') }}>
        <Ticket size={18} /> Register · {feeLabel}
      </button>
      <button aria-label={open ? 'Close menu' : 'Open menu'} className="menu-btn" aria-controls="navigation"
        aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>
}

export function Footer() {
  return <footer className="footer">
    <Brand />
    <div className="footer-links"><Link to="/events">Events</Link><Link to="/#agenda">Agenda</Link>
      <Link to="/#venue">Venue</Link><Link to="/#contact">Contact</Link></div>
    <Link className="back-home" to="/#home">Back to top <ArrowUp size={18} /></Link>
  </footer>
}
